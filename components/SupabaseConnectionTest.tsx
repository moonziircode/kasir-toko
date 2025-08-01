import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Loader2, CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { checkSupabaseConnection, inspectTransactionsTable, supabase } from '../lib/supabase';

export function SupabaseConnectionTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [detailedResults, setDetailedResults] = useState<any>(null);

  const runConnectionTest = async () => {
    setTesting(true);
    setResults(null);
    setDetailedResults(null);

    try {
      console.log('Starting comprehensive database test...');
      
      // Test 1: Basic connection
      const connectionResult = await checkSupabaseConnection();
      console.log('Connection test result:', connectionResult);

      // Test 2: Inspect tables structure
      const inspectResult = await inspectTransactionsTable();
      console.log('Transactions inspection:', inspectResult);

      // Test 3: Get auth user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      console.log('Auth test:', { user: user?.email, error: authError });

      // Test 4: Try to describe tables
      let tablesInfo = null;
      try {
        // This might not work depending on RLS policies
        const { data: tablesData, error: tablesError } = await supabase
          .rpc('describe_table', { table_name: 'transactions' });
        tablesInfo = { data: tablesData, error: tablesError };
      } catch (err) {
        tablesInfo = { data: null, error: 'RPC function not available' };
      }

      // Test 5: Try different table operations
      const operations = [];

      // Try to get schema info
      try {
        const { data, error } = await supabase
          .from('information_schema.columns')
          .select('column_name, data_type')
          .eq('table_name', 'transactions');
        operations.push({ name: 'Schema Query', data, error });
      } catch (err) {
        operations.push({ name: 'Schema Query', data: null, error: err });
      }

      // Try simple select on transactions
      try {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .limit(1);
        operations.push({ name: 'Transactions Select', data, error });
      } catch (err) {
        operations.push({ name: 'Transactions Select', data: null, error: err });
      }

      // Try simple select on products
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .limit(1);
        operations.push({ name: 'Products Select', data, error });
      } catch (err) {
        operations.push({ name: 'Products Select', data: null, error: err });
      }

      const testResults = {
        connection: connectionResult,
        tablesInspection: inspectResult,
        auth: { user: user?.email || 'Not authenticated', error: authError },
        tablesInfo,
        operations,
        timestamp: new Date().toISOString()
      };

      setResults(testResults);
      setDetailedResults(JSON.stringify(testResults, null, 2));

    } catch (error) {
      console.error('Test error:', error);
      setResults({ 
        error: 'Test failed', 
        details: error,
        timestamp: new Date().toISOString()
      });
      setDetailedResults(JSON.stringify(error, null, 2));
    }

    setTesting(false);
  };

  const getStatusIcon = (hasError: boolean) => {
    if (hasError) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    return <CheckCircle className="w-5 h-5 text-green-500" />;
  };

  return (
    <Card className="w-full border-gray-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-gray-900 flex items-center space-x-2">
          <span>Database Connection Test</span>
          {testing && <Loader2 className="w-4 h-4 animate-spin text-gray-500" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={runConnectionTest}
          disabled={testing}
          className="w-full bg-gray-900 hover:bg-black text-white"
        >
          {testing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Run Comprehensive Test
            </>
          )}
        </Button>

        {results && (
          <div className="space-y-3">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <h4 className="text-gray-900 mb-2 flex items-center space-x-2">
                <span>Test Results</span>
                <span className="text-xs text-gray-500">
                  {new Date(results.timestamp).toLocaleTimeString()}
                </span>
              </h4>
              
              {/* Connection Status */}
              <div className="flex items-center space-x-2 mb-2">
                {getStatusIcon(!results.connection?.connected)}
                <span className="text-sm">
                  Database Connection: {results.connection?.connected ? 'OK' : 'FAILED'}
                </span>
              </div>

              {/* Auth Status */}
              <div className="flex items-center space-x-2 mb-2">
                {getStatusIcon(!!results.auth?.error)}
                <span className="text-sm">
                  Authentication: {results.auth?.user || 'Not authenticated'}
                </span>
              </div>

              {/* Operations Status */}
              {results.operations?.map((op: any, index: number) => (
                <div key={index} className="flex items-center space-x-2 mb-2">
                  {getStatusIcon(!!op.error)}
                  <span className="text-sm">
                    {op.name}: {op.error ? 'FAILED' : 'OK'}
                  </span>
                </div>
              ))}

              {/* Error Details */}
              {results.error && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span className="text-red-600 text-sm">Test Error: {results.error}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Detailed Results */}
            {detailedResults && (
              <details className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <summary className="text-gray-900 cursor-pointer text-sm">
                  View Detailed Results
                </summary>
                <pre className="text-xs text-gray-600 mt-2 whitespace-pre-wrap overflow-auto max-h-64">
                  {detailedResults}
                </pre>
              </details>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p>• This test checks database connectivity and table access</p>
          <p>• If tests fail, check your Supabase configuration and RLS policies</p>
          <p>• Green checkmark = OK, Red X = Error</p>
        </div>
      </CardContent>
    </Card>
  );
}