import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Search, ShoppingCart, Loader2, AlertCircle, RefreshCw, Plus, Minus, Eye, EyeOff } from 'lucide-react';
import { getProducts, subscribeToProducts, Product } from '../lib/supabase';

interface CartItem extends Product {
  quantity: number;
}

interface HomeScreenProps {
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  onGoToPayment: () => void;
}

export function HomeScreen({ cart, setCart, onGoToPayment }: HomeScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [showCartDetails, setShowCartDetails] = useState(false);

  useEffect(() => {
    loadProducts();
    
    // Setup real-time subscription for product updates
    const subscription = subscribeToProducts((payload) => {
      console.log('Product updated:', payload);
      loadProducts(); // Refresh products when there's a change
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadProducts = async () => {
    if (!loading) setRefreshing(true);
    setError('');
    
    try {
      const { data, error } = await getProducts();
      
      if (error) {
        console.error('Error loading products:', error);
        setError('Failed to load products. Check internet connection.');
      } else if (data) {
        setProducts(data);
        setError('');
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setError('An error occurred while loading products.');
    }
    
    setLoading(false);
    setRefreshing(false);
  };

  // Quick search: first letter of name or first number of price
  const filteredProducts = products.filter(product => {
    if (searchTerm === '') return false; // Don't show products if no search term
    
    const searchLower = searchTerm.toLowerCase();
    const matchesName = product.name.toLowerCase().startsWith(searchLower);
    const matchesPrice = product.price.toString().startsWith(searchTerm);
    const matchesCategory = product.category.toLowerCase().includes(searchLower);
    
    return matchesName || matchesPrice || matchesCategory;
  });

  const addToCart = (product: Product, customQuantity?: number) => {
    if (product.stock <= 0) {
      alert('Out of stock!');
      return;
    }
    
    const quantityToAdd = customQuantity || 0.5;
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantityToAdd;
      
      // Check if new quantity would exceed available stock
      if (newQuantity > product.stock) {
        alert(`Insufficient stock! Available: ${product.stock}`);
        return;
      }
      
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      // Add new item to cart - starts empty, only add when user clicks +/-
      setCart([...cart, { ...product, quantity: 0 }]);
    }

    // Clear search bar after adding item to cart
    setSearchTerm('');
  };

  const incrementCartItem = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (!existingItem) return;
    
    const newQuantity = existingItem.quantity + 0.5;
    
    if (newQuantity > product.stock) {
      alert(`Maximum stock available: ${product.stock}`);
      return;
    }
    
    setCart(cart.map(item => 
      item.id === productId 
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const decrementCartItem = (productId: string) => {
    const existingItem = cart.find(item => item.id === productId);
    if (!existingItem) return;
    
    const newQuantity = existingItem.quantity - 0.5;
    
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.id !== productId));
    } else {
      setCart(cart.map(item => 
        item.id === productId 
          ? { ...item, quantity: newQuantity }
          : item
      ));
    }
  };

  const updateCartItemQuantity = (productId: string, newQuantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.id !== productId));
      return;
    }
    
    if (newQuantity > product.stock) {
      alert(`Maximum stock available: ${product.stock}`);
      return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === productId 
          ? { ...item, quantity: newQuantity }
          : item
      ));
    }
  };

  const getCartItemQuantity = (productId: string) => {
    const item = cart.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  // Format rupiah with proper comma
  const formatRupiah = (amount: number) => {
    return amount.toLocaleString('id-ID');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  // Count unique items instead of total quantity, but exclude items with 0 quantity
  const cartItemCount = cart.filter(item => item.quantity > 0).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-6 text-center border-b border-gray-100">
        <h1 className="text-xl text-gray-900 mb-1">Cashier POS</h1>
        <p className="text-sm text-gray-500">Quick Search & Add to Cart</p>
      </div>

      {/* Search Bar */}
      <div className="p-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search products by name or price..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 bg-gray-50 border-gray-200 rounded-lg text-base"
          />
          {refreshing && (
            <RefreshCw className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 animate-spin" />
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadProducts}
              className="text-red-600 hover:bg-red-100 ml-auto"
            >
              Try Again
            </Button>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchTerm && (
        <div className="px-6">
          <h3 className="text-gray-900 mb-3">Search Results</h3>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-gray-900 mb-2">No Products Found</h3>
              <p className="text-gray-500 text-sm">Try different search keywords</p>
            </div>
          ) : (
            <div className="space-y-3 mb-6">
              {filteredProducts.map(product => {
                const cartQuantity = getCartItemQuantity(product.id);
                return (
                  <Card key={product.id} className="border border-gray-200 hover:border-gray-300 transition-all duration-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="text-gray-900 mb-1">{product.name}</h4>
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200">
                              {product.category}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              Stock: {product.stock}
                            </span>
                          </div>
                          <p className="text-base text-gray-900">
                            Rp {formatRupiah(product.price)}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            onClick={() => addToCart(product)}
                            disabled={product.stock <= 0}
                            className="w-10 h-8 p-0 bg-gray-900 hover:bg-black text-white disabled:bg-gray-300"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Cart Section */}
      {cart.length > 0 && (
        <div className="px-6">
          <div className="bg-gray-50 rounded-lg border border-gray-200">
            {/* Cart Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-900">Cart ({cartItemCount} items)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg text-gray-900">
                    Rp {formatRupiah(cartTotal)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCartDetails(!showCartDetails)}
                    className="p-1 text-gray-600 hover:bg-gray-200"
                  >
                    {showCartDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </div>

            {/* Cart Items */}
            <div className="p-4 space-y-3">
              {cart.map(item => (
                <div key={item.id} className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="text-gray-900 text-sm">{item.name}</h4>
                      {showCartDetails && (
                        <p className="text-xs text-gray-500">
                          Rp {formatRupiah(item.price)} per {item.unit}
                        </p>
                      )}
                    </div>
                    <p className="text-gray-900 text-sm">
                      Rp {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => decrementCartItem(item.id)}
                        className="w-8 h-8 p-0 border-gray-300 text-gray-600 hover:bg-gray-50"
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        max={item.stock}
                        value={item.quantity === 0 ? '' : item.quantity}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '') {
                            updateCartItemQuantity(item.id, 0);
                          } else {
                            updateCartItemQuantity(item.id, Number(value));
                          }
                        }}
                        onFocus={(e) => {
                          if (e.target.value === '0') {
                            e.target.value = '';
                          }
                        }}
                        className="w-16 h-8 text-center text-sm border-gray-300 caret-transparent"
                        placeholder=""
                        style={{ caretColor: 'transparent' }}
                      />
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => incrementCartItem(item.id)}
                        disabled={item.quantity >= item.stock}
                        className="w-8 h-8 p-0 border-gray-300 text-gray-600 hover:bg-gray-50 disabled:bg-gray-100"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    
                    <span className="text-xs text-gray-500">
                      {item.quantity > 0 ? `${item.quantity} ${item.unit}` : 'Empty'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Proceed to Payment Button */}
            {cartItemCount > 0 && (
              <div className="p-4 border-t border-gray-200">
                <Button
                  onClick={onGoToPayment}
                  className="w-full h-12 bg-gray-900 hover:bg-black text-white"
                >
                  Proceed to Payment - Rp {formatRupiah(cartTotal)}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instructions when no cart items */}
      {cart.length === 0 && !searchTerm && (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-gray-900 mb-2">Start Searching</h3>
            <p className="text-gray-500 text-sm max-w-xs">
              Use the search bar above to find products by name or price, then add them to your cart
            </p>
          </div>
        </div>
      )}
    </div>
  );
}