import React, { useState, useEffect } from 'react';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Package, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { getProducts, subscribeToProducts, Product } from '../lib/supabase';

interface ProductListScreenProps {
  onBack: () => void;
}

const categoryColors = {
  literan: 'bg-blue-100 text-blue-800 border-blue-200',
  kiloan: 'bg-green-100 text-green-800 border-green-200',
  karungan: 'bg-orange-100 text-orange-800 border-orange-200'
};

const categoryLabels = {
  literan: 'Literan',
  kiloan: 'Kiloan',
  karungan: 'Karungan'
};

export function ProductListScreen({ onBack }: ProductListScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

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
        setError('Gagal memuat data produk. Periksa koneksi internet.');
      } else if (data) {
        setProducts(data);
        setError('');
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setError('Terjadi kesalahan saat memuat produk.');
    }
    
    setLoading(false);
    setRefreshing(false);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.price.toString().includes(searchTerm) ||
    categoryLabels[product.category].toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedProducts = filteredProducts.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {} as Record<string, Product[]>);

  const getStockStatus = (stock: number) => {
    if (stock <= 0) return { color: 'text-red-600', label: 'Habis', bgColor: 'bg-red-500' };
    if (stock <= 5) return { color: 'text-red-500', label: 'Sangat Rendah', bgColor: 'bg-red-500' };
    if (stock <= 10) return { color: 'text-orange-500', label: 'Rendah', bgColor: 'bg-orange-500' };
    if (stock <= 20) return { color: 'text-yellow-500', label: 'Sedang', bgColor: 'bg-yellow-500' };
    return { color: 'text-green-600', label: 'Aman', bgColor: 'bg-green-500' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">Memuat daftar produk...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Search and Controls */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Cari produk, harga, atau kategori..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-gray-50 border-gray-200"
          />
          {refreshing && (
            <RefreshCw className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 animate-spin" />
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={loadProducts}
            disabled={refreshing}
            className="text-gray-600"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {products.length > 0 && (
            <span className="text-sm text-gray-500">
              {filteredProducts.length} dari {products.length} produk
            </span>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadProducts}
              className="text-red-600 hover:bg-red-100 ml-auto"
            >
              Coba Lagi
            </Button>
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="flex-1 overflow-y-auto p-4">
        {Object.keys(groupedProducts).length === 0 ? (
          <div className="text-center text-gray-400 mt-8">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>
              {products.length === 0 
                ? 'Belum ada produk tersedia' 
                : 'Tidak ada produk yang cocok dengan pencarian'
              }
            </p>
          </div>
        ) : (
          Object.entries(groupedProducts).map(([category, categoryProducts]) => (
            <div key={category} className="mb-6">
              <div className="flex items-center mb-3">
                <Badge variant="secondary" className={categoryColors[category as keyof typeof categoryColors]}>
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </Badge>
                <span className="text-gray-400 text-sm ml-2">({categoryProducts.length} item)</span>
              </div>
              
              <div className="space-y-2">
                {categoryProducts.map(product => {
                  const stockStatus = getStockStatus(product.stock);
                  return (
                    <Card key={product.id} className="bg-white border-gray-200 hover:border-gray-300 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="text-gray-900 mb-1">{product.name}</h4>
                            <div className="flex items-center space-x-4 mb-2">
                              <p className="text-green-600 font-medium">
                                Rp {product.price.toLocaleString()}
                                <span className="text-gray-500 font-normal">/{product.unit}</span>
                              </p>
                              <div className="flex items-center space-x-2">
                                <p className={`text-sm ${stockStatus.color}`}>
                                  Stok: <span className="font-medium">{product.stock}</span>
                                </p>
                                <span className={`text-xs px-2 py-1 rounded ${stockStatus.color}`}>
                                  {stockStatus.label}
                                </span>
                              </div>
                            </div>
                            <Badge 
                              variant="outline" 
                              className={`${categoryColors[product.category]} border-current`}
                            >
                              {categoryLabels[product.category]}
                            </Badge>
                            
                            {/* Additional product info */}
                            <div className="mt-2 text-xs text-gray-500">
                              <p>Dibuat: {new Date(product.created_at || '').toLocaleDateString('id-ID')}</p>
                              {product.updated_at && product.updated_at !== product.created_at && (
                                <p>Diupdate: {new Date(product.updated_at).toLocaleDateString('id-ID')}</p>
                              )}
                            </div>
                          </div>
                          
                          {/* Stock Status Indicator */}
                          <div className="ml-4 text-center">
                            <div className={`w-3 h-3 rounded-full ${stockStatus.bgColor} mb-1`} />
                            <span className="text-xs text-gray-500">{product.stock}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Produk:</span>
            <span className="text-gray-900 font-medium">{filteredProducts.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Stok Rendah:</span>
            <span className="text-red-600 font-medium">
              {filteredProducts.filter(p => p.stock <= 10).length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Stok Habis:</span>
            <span className="text-red-600 font-medium">
              {filteredProducts.filter(p => p.stock <= 0).length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Stok Aman:</span>
            <span className="text-green-600 font-medium">
              {filteredProducts.filter(p => p.stock > 20).length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}