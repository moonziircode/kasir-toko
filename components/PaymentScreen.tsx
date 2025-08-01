import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle, X, Eye, EyeOff, CreditCard, QrCode, Banknote } from 'lucide-react';
import { createTransaction, generateTransactionId, Product } from '../lib/supabase';

interface CartItem extends Product {
  quantity: number;
}

interface PaymentScreenProps {
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  onBack: () => void;
  onSwipeBack?: () => void;
  onTransactionComplete: () => void;
}

export function PaymentScreen({ cart, setCart, onBack, onSwipeBack, onTransactionComplete }: PaymentScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'qris'>('cash');
  const [cashReceived, setCashReceived] = useState(0);
  const [cashInput, setCashInput] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [error, setError] = useState('');
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  // Swipe gesture support
  const containerRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number>(0);
  const startY = useRef<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !onSwipeBack) return;

    const handleTouchStart = (e: TouchEvent) => {
      startX.current = e.touches[0].clientX;
      startY.current = e.touches[0].clientY;
      setIsDragging(true);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const deltaX = currentX - startX.current;
      const deltaY = currentY - startY.current;

      // Prevent default scrolling if it's a horizontal swipe
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isDragging) return;
      setIsDragging(false);

      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const deltaX = endX - startX.current;
      const deltaY = endY - startY.current;

      // Swipe right detection (swipe from left edge)
      if (
        deltaX > 100 && // Minimum swipe distance
        Math.abs(deltaY) < 100 && // Not too much vertical movement
        startX.current < 50 // Started from left edge
      ) {
        onSwipeBack();
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, onSwipeBack]);

  // Format rupiah with proper comma
  const formatRupiah = (amount: number) => {
    return amount.toLocaleString('id-ID');
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const change = cashReceived - subtotal;

  // Updated: Add to existing cash received instead of replacing
  const handleQuickCash = (amount: number | 'exact') => {
    if (amount === 'exact') {
      const exactAmount = subtotal;
      setCashReceived(exactAmount);
      setCashInput(formatRupiah(exactAmount));
    } else {
      const newAmount = cashReceived + amount;
      setCashReceived(newAmount);
      setCashInput(formatRupiah(newAmount));
    }
  };

  const clearCashReceived = () => {
    setCashReceived(0);
    setCashInput('');
  };

  // Handle manual cash input
  const handleCashInputChange = (value: string) => {
    setCashInput(value);
    
    if (value === '') {
      setCashReceived(0);
      return;
    }

    // Remove commas and convert to number
    const numericValue = Number(value.replace(/,/g, ''));
    if (!isNaN(numericValue) && numericValue >= 0) {
      setCashReceived(numericValue);
    }
  };

  // Format input on blur
  const handleCashInputBlur = () => {
    if (cashReceived > 0) {
      setCashInput(formatRupiah(cashReceived));
    } else {
      setCashInput('');
    }
  };

  const validateStock = () => {
    const invalidItems = cart.filter(item => item.quantity > item.stock);
    return invalidItems;
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Validate stock
      const invalidItems = validateStock();
      if (invalidItems.length > 0) {
        const itemNames = invalidItems.map(item => item.name).join(', ');
        throw new Error(`Insufficient stock for: ${itemNames}`);
      }

      // Validate cash payment
      if (paymentMethod === 'cash' && cashReceived < subtotal) {
        throw new Error('Cash received is less than total amount');
      }

      // Generate transaction ID
      const txnId = generateTransactionId();
      
      // Build payment notes
      let notes = `Payment: ${paymentMethod}`;
      if (paymentMethod === 'cash') {
        notes += ` | Received: Rp ${formatRupiah(cashReceived)}`;
        if (change > 0) {
          notes += ` | Change: Rp ${formatRupiah(change)}`;
        }
      }
      
      console.log('Processing payment:', {
        id: txnId,
        items: cart.length,
        total: subtotal,
        method: paymentMethod
      });

      // Create transaction
      const result = await createTransaction(
        txnId,
        cart,
        subtotal,
        paymentMethod,
        notes
      );

      console.log('Payment processed successfully:', result);
      
      setTransactionId(txnId);
      setShowSuccess(true);
      
      // Auto-return to home
      setTimeout(() => {
        setShowSuccess(false);
        onTransactionComplete();
      }, 3000);
      
    } catch (error: any) {
      console.error('Payment error:', error);
      setError(error.message || 'Payment failed. Please try again.');
    }
    
    setLoading(false);
  };

  const stockWarnings = validateStock();

  if (showSuccess) {
    return (
      <div className="flex items-center justify-center h-full bg-white p-6">
        <Card className="w-full text-center">
          <CardContent className="pt-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg text-gray-900 mb-2">Payment Successful!</h3>
            <p className="text-sm text-gray-600 mb-4">Transaction ID: {transactionId}</p>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700">Total: Rp {formatRupiah(subtotal)}</p>
              {paymentMethod === 'cash' && change > 0 && (
                <p className="text-sm text-gray-700">Change: Rp {formatRupiah(change)}</p>
              )}
            </div>
            <p className="text-xs text-gray-500">Stock has been automatically updated</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col h-full bg-white">
      {/* Swipe indicator - subtle visual hint */}
      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-16 bg-gray-200 rounded-r opacity-30"></div>

      {/* Stock Warnings */}
      {stockWarnings.length > 0 && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <div>
              <p className="text-red-600 text-sm font-medium">Stock Warning!</p>
              <p className="text-red-600 text-xs">
                {stockWarnings.map(item => `${item.name} (${item.quantity}/${item.stock})`).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Order Summary */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-900">Order Summary</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowOrderDetails(!showOrderDetails)}
            className="p-1 text-gray-600 hover:bg-gray-100"
          >
            {showOrderDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>

        {showOrderDetails && (
          <div className="space-y-3 mb-4">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center">
                <div>
                  <p className="text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">
                    {item.quantity} × Rp {formatRupiah(item.price)}
                  </p>
                </div>
                <p className="text-gray-900">
                  Rp {formatRupiah(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        )}
        
        <div className="bg-[rgba(16,24,40,1)] rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="text-lg text-[rgba(255,255,255,1)]">Total to Pay</span>
            <span className="text-xl text-[rgba(255,255,255,1)]">
              Rp {formatRupiah(subtotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Method - Minimalist Monochrome Design */}
      <div className="px-6 pb-6">
        <h3 className="text-gray-900 mb-4">Payment Method</h3>
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Button
            variant="outline"
            onClick={() => setPaymentMethod('cash')}
            className={`h-16 border-2 transition-all duration-200 ${
              paymentMethod === 'cash' 
                ? 'border-gray-900 bg-gray-900 text-white shadow-lg' 
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <div className="flex flex-col items-center space-y-2">
              <Banknote className="w-6 h-6" />
              <span className="text-sm">Cash</span>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setPaymentMethod('transfer')}
            className={`h-16 border-2 transition-all duration-200 ${
              paymentMethod === 'transfer' 
                ? 'border-gray-900 bg-gray-900 text-white shadow-lg' 
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <div className="flex flex-col items-center space-y-2">
              <CreditCard className="w-6 h-6" />
              <span className="text-sm">Transfer</span>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setPaymentMethod('qris')}
            className={`h-16 border-2 transition-all duration-200 ${
              paymentMethod === 'qris' 
                ? 'border-gray-900 bg-gray-900 text-white shadow-lg' 
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <div className="flex flex-col items-center space-y-2">
              <QrCode className="w-6 h-6" />
              <span className="text-sm">QRIS</span>
            </div>
          </Button>
        </div>

        {/* Cash Payment Details */}
        {paymentMethod === 'cash' && (
          <div className="space-y-4">
            <div>
              <h4 className="text-gray-900 mb-3">Fast Cash Denomination</h4>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash(5000)}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  +5rb
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash(10000)}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  +10rb
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash(20000)}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  +20rb
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash(50000)}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  +50rb
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash(100000)}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  +100rb
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickCash('exact')}
                  className="h-10 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  Exact
                </Button>
              </div>
            </div>

            <div>
              <label className="text-gray-900 text-sm mb-2 block">Cash Received</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  Rp
                </div>
                <Input
                  type="text"
                  placeholder="0"
                  value={cashInput}
                  onChange={(e) => handleCashInputChange(e.target.value)}
                  onBlur={handleCashInputBlur}
                  onFocus={(e) => {
                    if (e.target.value === '0' || e.target.value === '') {
                      setCashInput('');
                    }
                  }}
                  className="h-12 text-lg pl-10 pr-10 border-gray-300"
                />
                {cashReceived > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCashReceived}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {cashReceived > 0 && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Change</span>
                  <span className={`text-lg ${change >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                    Rp {formatRupiah(Math.abs(change))}
                  </span>
                </div>
                {change < 0 && (
                  <p className="text-red-500 text-sm mt-1">
                    Short payment: Rp {formatRupiah(Math.abs(change))}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Non-cash payment info */}
        {paymentMethod !== 'cash' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {paymentMethod === 'transfer' ? (
                <CreditCard className="w-8 h-8 text-gray-600" />
              ) : (
                <QrCode className="w-8 h-8 text-gray-600" />
              )}
            </div>
            <h4 className="text-gray-900 mb-2 capitalize">
              {paymentMethod === 'transfer' ? 'Bank Transfer' : 'QRIS Payment'}
            </h4>
            <p className="text-gray-500 text-sm mb-4">
              Amount: <span className="text-gray-900">Rp {formatRupiah(subtotal)}</span>
            </p>
            <p className="text-gray-400 text-sm">
              {paymentMethod === 'transfer' 
                ? 'Ask customer to transfer to store account'
                : 'Display QRIS code for customer to scan'
              }
            </p>
          </div>
        )}
      </div>

      {/* Accept Payment Button */}
      <div className="mt-auto p-6 border-t border-gray-100">
        <Button
          onClick={handlePayment}
          disabled={
            loading ||
            cart.length === 0 || 
            stockWarnings.length > 0 ||
            (paymentMethod === 'cash' && (cashReceived < subtotal || cashReceived === 0))
          }
          className="w-full h-12 bg-gray-900 hover:bg-black text-white disabled:bg-gray-400"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            `Accept Payment - Rp ${formatRupiah(subtotal)}`
          )}
        </Button>
        
        {/* Validation Messages */}
        {stockWarnings.length > 0 && (
          <p className="text-red-500 text-xs mt-2 text-center">
            ⚠️ Cannot process due to insufficient stock
          </p>
        )}
        {paymentMethod === 'cash' && cashReceived > 0 && cashReceived < subtotal && (
          <p className="text-red-500 text-xs mt-2 text-center">
            ⚠️ Cash received is less than total amount
          </p>
        )}
        
        {/* Swipe hint */}
        <p className="text-gray-400 text-xs mt-2 text-center">
          💡 Swipe right from left edge to go back
        </p>
      </div>
    </div>
  );
}