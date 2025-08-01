import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Loader2, Store, AlertCircle, Database, ChevronDown, ChevronUp } from 'lucide-react';
import { signInWithEmail } from '../lib/supabase';
import { SupabaseConnectionTest } from './SupabaseConnectionTest';

interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConnectionTest, setShowConnectionTest] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const { data, error } = await signInWithEmail(email, password);
      
      if (error) {
        setError(error.message);
      } else if (data.user) {
        onLogin();
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-sm space-y-4">
        {/* Main Login Card */}
        <Card className="bg-white shadow-lg">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Store className="w-8 h-8 text-gray-600" />
            </div>
            <CardTitle className="text-gray-900">Rice Shop POS</CardTitle>
            <p className="text-gray-500">Login to continue</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="kasir@tokoberas.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-gray-50 border-gray-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-gray-50 border-gray-200"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-gray-900 hover:bg-gray-800 text-white h-12"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Masuk...
                  </>
                ) : (
                  'Masuk'
                )}
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                Hubungi administrator untuk membuat akun baru
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Connection Test Collapsible */}
        <Collapsible open={showConnectionTest} onOpenChange={setShowConnectionTest}>
          <CollapsibleTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              <Database className="w-4 h-4 mr-2" />
              Test Database Connection
              {showConnectionTest ? (
                <ChevronUp className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronDown className="w-4 h-4 ml-auto" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2">
            <div className="p-1">
              <SupabaseConnectionTest />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Project Info */}
        <Card className="bg-gray-100 border-gray-200">
          <CardContent className="p-4">
            <div className="text-center space-y-2">
              <h4 className="text-gray-700 text-sm font-medium">Project Information</h4>
              <div className="text-xs text-gray-500 space-y-1">
                <p><strong>Supabase URL:</strong> https://ischzrefshzeuxyrglyh.supabase.co</p>
                <p><strong>Project ID:</strong> ischzrefshzeuxyrglyh</p>
                <p><strong>Environment:</strong> Production</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}