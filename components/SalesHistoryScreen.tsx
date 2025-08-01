import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Calendar, RefreshCw, Download, Loader2, AlertCircle, Eye, EyeOff, Banknote } from 'lucide-react';
import { getGroupedTransactions, subscribeToTransactions } from '../lib/supabase';

interface SalesHistoryScreenProps {
  onBack: () => void;
}

export function SalesHistoryScreen({ onBack }: SalesHistoryScreenProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [expandedTransactions, setExpandedTransactions] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadTransactions();
    
    // Setup real-time subscription for new transactions
    const subscription = subscribeToTransactions((payload) => {
      console.log('New transaction:', payload);
      loadTransactions(); // Refresh transactions when there's a new one
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, [selectedDate]);

  const loadTransactions = async () => {
    if (!loading) setRefreshing(true);
    setError('');
    
    try {
      const { data, error } = await getGroupedTransactions(selectedDate);
      
      if (error) {
        console.error('Error loading transactions:', error);
        setError('Failed to load sales history. Check internet connection.');
      } else if (data) {
        setTransactions(data);
        setError('');
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
      setError('An error occurred while loading sales history.');
    }
    
    setLoading(false);
    setRefreshing(false);
  };

  const toggleTransactionDetails = (transactionId: string) => {
    const newExpanded = new Set(expandedTransactions);
    if (newExpanded.has(transactionId)) {
      newExpanded.delete(transactionId);
    } else {
      newExpanded.add(transactionId);
    }
    setExpandedTransactions(newExpanded);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      }),
      time: date.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  // Format rupiah with proper comma
  const formatRupiah = (amount: number) => {
    return amount.toLocaleString('id-ID');
  };

  const totalSales = transactions.reduce((sum, transaction) => sum + transaction.total_amount, 0);
  const totalTransactions = transactions.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">Loading sales history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Date Filter and Stats */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex-1">
            <label className="text-gray-600 text-sm mb-1 block">Select Date:</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-300 focus:border-gray-500 focus:ring-gray-500"
              />
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadTransactions}
            disabled={refreshing}
            className="mt-6 border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {/* Daily Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Banknote className="w-4 h-4 text-gray-600" />
              <span className="text-gray-600 text-sm">Total Sales</span>
            </div>
            <p className="text-gray-900 text-lg font-medium">
              Rp {formatRupiah(totalSales)}
            </p>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <span className="text-gray-600 text-sm">Transactions</span>
            </div>
            <p className="text-gray-900 text-lg font-medium">
              {totalTransactions}
            </p>
          </div>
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
              onClick={loadTransactions}
              className="text-red-600 hover:bg-red-100 ml-auto"
            >
              Try Again
            </Button>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="flex-1 overflow-y-auto p-4">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-gray-900 mb-2">No Sales Found</h3>
            <p className="text-gray-500 text-sm">
              No transactions found for {new Date(selectedDate).toLocaleDateString('id-ID')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map(transaction => {
              const { date, time } = formatDateTime(transaction.created_at);
              const isExpanded = expandedTransactions.has(transaction.transaction_id);
              
              return (
                <Card key={transaction.transaction_id} className="bg-white border-gray-300 hover:border-gray-400 transition-all duration-200">
                  <CardContent className="p-4">
                    {/* Transaction Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-gray-900 font-mono text-sm">
                            {transaction.transaction_id}
                          </h4>
                          <Badge variant="outline" className="text-xs bg-gray-100 text-gray-700 border-gray-300">
                            {transaction.items.length} item{transaction.items.length > 1 ? 's' : ''}
                          </Badge>
                        </div>
                        <p className="text-gray-500 text-xs">
                          {date} • {time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900 font-medium">
                          Rp {formatRupiah(transaction.total_amount)}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleTransactionDetails(transaction.transaction_id)}
                          className="text-gray-600 hover:bg-gray-100 p-1 h-auto"
                        >
                          {isExpanded ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Transaction Items - Expandable */}
                    {isExpanded && transaction.items.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="space-y-2">
                          {transaction.items.map((item: any, index: number) => (
                            <div key={index} className="flex justify-between items-center text-sm">
                              <div className="flex-1">
                                <p className="text-gray-900">{item.product_name}</p>
                                <p className="text-gray-500">
                                  {item.quantity} × Rp {formatRupiah(item.unit_price)}
                                </p>
                              </div>
                              <p className="text-gray-900 font-medium">
                                Rp {formatRupiah(item.total_price)}
                              </p>
                            </div>
                          ))}
                        </div>
                        
                        {/* Transaction Summary */}
                        <div className="mt-3 pt-2 border-t border-gray-200">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">Payment Method:</span>
                            <span className="text-gray-900 capitalize">
                              {transaction.payment_method}
                            </span>
                          </div>
                          {transaction.notes && (
                            <div className="flex justify-between items-center text-sm mt-1">
                              <span className="text-gray-700">Notes:</span>
                              <span className="text-gray-600 text-xs max-w-32 truncate">
                                {transaction.notes}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center font-medium mt-2">
                            <span className="text-gray-700">Total:</span>
                            <span className="text-gray-900">
                              Rp {formatRupiah(transaction.total_amount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* No Items Message */}
                    {isExpanded && transaction.items.length === 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-gray-500 text-sm text-center">
                          No item details available for this transaction
                        </p>
                        <div className="mt-2 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-700">Payment Method:</span>
                            <span className="text-gray-900 capitalize">
                              {transaction.payment_method}
                            </span>
                          </div>
                          <div className="flex justify-between items-center font-medium mt-2">
                            <span className="text-gray-700">Total:</span>
                            <span className="text-gray-900">
                              Rp {formatRupiah(transaction.total_amount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Export/Print Actions */}
      {transactions.length > 0 && (
        <div className="p-4 bg-white border-t border-gray-200">
          <Button
            variant="outline"
            className="w-full border-gray-300 text-gray-700 hover:bg-gray-100"
            onClick={() => {
              // Enhanced CSV export functionality with proper item details
              const csvData = transactions.flatMap(transaction => {
                if (transaction.items.length > 0) {
                  return transaction.items.map((item: any) => ({
                    'Transaction ID': transaction.transaction_id,
                    'Date': formatDateTime(transaction.created_at).date,
                    'Time': formatDateTime(transaction.created_at).time,
                    'Product': item.product_name,
                    'Quantity': item.quantity,
                    'Unit Price': item.unit_price,
                    'Total Price': item.total_price,
                    'Payment Method': transaction.payment_method,
                    'Transaction Total': transaction.total_amount
                  }));
                } else {
                  // Handle transactions without item details
                  return [{
                    'Transaction ID': transaction.transaction_id,
                    'Date': formatDateTime(transaction.created_at).date,
                    'Time': formatDateTime(transaction.created_at).time,
                    'Product': 'No item details',
                    'Quantity': '',
                    'Unit Price': '',
                    'Total Price': '',
                    'Payment Method': transaction.payment_method,
                    'Transaction Total': transaction.total_amount
                  }];
                }
              });
              
              if (csvData.length > 0) {
                const csvContent = [
                  Object.keys(csvData[0]).join(','),
                  ...csvData.map(row => Object.values(row).join(','))
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sales-${selectedDate}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
              }
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      )}
    </div>
  );
}