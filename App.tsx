import React, { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { PaymentScreen } from './components/PaymentScreen';
import { ProductListScreen } from './components/ProductListScreen';
import { SalesHistoryScreen } from './components/SalesHistoryScreen';
import { LogoutModal } from './components/LogoutModal';
import { Button } from './components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from './components/ui/sheet';
import { LogOut, Package, History, Menu, ArrowLeft, Home, User } from 'lucide-react';
import { supabase } from './lib/supabase';

type Screen = 'login' | 'home' | 'payment' | 'products' | 'history';

interface Product {
  id: string;
  name: string;
  category: 'literan' | 'kiloan' | 'karungan';
  price: number;
  unit: string;
  stock: number;
}

interface CartItem extends Product {
  quantity: number;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [previousScreen, setPreviousScreen] = useState<Screen>('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setIsAuthenticated(true);
        setUser(session.user);
        setCurrentScreen('home');
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setIsAuthenticated(true);
        setUser(session.user);
        setCurrentScreen('home');
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setUser(null);
        setCurrentScreen('login');
        setCart([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentScreen('home');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setCurrentScreen('login');
    setShowLogoutModal(false);
    setCart([]);
  };

  const handleMenuItemClick = (screen: Screen) => {
    setPreviousScreen(currentScreen);
    setCurrentScreen(screen);
    setIsMenuOpen(false);
  };

  const handleBackNavigation = () => {
    if (currentScreen === 'payment') {
      // From payment, always go back to home (not previous screen)
      setCurrentScreen('home');
    } else {
      setCurrentScreen(previousScreen);
    }
  };

  const handleGoToPayment = () => {
    setPreviousScreen(currentScreen);
    setCurrentScreen('payment');
  };

  const handleTransactionComplete = () => {
    setCart([]);
    setCurrentScreen('home');
  };

  // Add swipe gesture support for payment screen
  const handleSwipeBack = () => {
    if (currentScreen === 'payment') {
      setCurrentScreen('home');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <LoginScreen onLogin={handleLogin} />
      </div>
    );
  }

  const showBackButton = currentScreen !== 'home' && currentScreen !== 'login';
  const showHomeButton = currentScreen !== 'home' && currentScreen !== 'payment';

  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'home': return 'Rice Shop POS';
      case 'payment': return 'Payment';
      case 'products': return 'Products';
      case 'history': return 'Sales History';
      default: return '';
    }
  };

  const getUserInitials = () => {
    if (!user?.email) return 'U';
    return user.email.substring(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-sm mx-auto relative">
      {/* Neumorphic Header Navigation */}
      <header className="relative">
        {/* Header Background with Neumorphic Effect */}
        <div className="bg-background shadow-neumorphic border-b border-neumorphic">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Left Section */}
              <div className="flex items-center space-x-4">
                {showBackButton && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleBackNavigation}
                    className="p-2.5 rounded-neumorphic hover:shadow-neumorphic-inset transition-neumorphic active-press border-0 shadow-none hover:bg-transparent"
                  >
                    <ArrowLeft className="w-5 h-5 text-foreground" />
                  </Button>
                )}
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold text-foreground tracking-tight leading-none">
                    {getScreenTitle()}
                  </h1>
                  <p className="text-caption text-muted-foreground mt-0.5">
                    Welcome back!
                  </p>
                </div>
              </div>
              
              {/* Right Section */}
              <div className="flex items-center space-x-3">
                {showHomeButton && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setCurrentScreen('home')}
                    className="p-2.5 rounded-neumorphic hover:shadow-neumorphic-inset transition-neumorphic active-press border-0 shadow-none hover:bg-transparent"
                  >
                    <Home className="w-5 h-5 text-foreground" />
                  </Button>
                )}
                
                {/* User Avatar */}
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-neumorphic text-xs font-semibold">
                  {getUserInitials()}
                </div>
                
                <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                  <SheetTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="p-2.5 rounded-neumorphic hover:shadow-neumorphic-inset transition-neumorphic active-press border-0 shadow-none hover:bg-transparent"
                    >
                      <Menu className="w-5 h-5 text-foreground" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent 
                    side="right" 
                    className="w-80 bg-background border-l border-neumorphic shadow-overlay"
                  >
                    {/* Accessible title and description */}
                    <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    <SheetDescription className="sr-only">
                      Access products, sales history, and logout options
                    </SheetDescription>
                    
                    {/* Menu Header */}
                    <div className="pb-6 border-b border-neumorphic">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 rounded-neumorphic bg-primary text-primary-foreground flex items-center justify-center shadow-neumorphic font-semibold">
                          {getUserInitials()}
                        </div>
                        <div>
                          <h2 className="text-lg font-semibold text-foreground">Menu</h2>
                          <p className="text-caption text-muted-foreground">
                            {user?.email || 'Navigate sections'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Menu Items */}
                    <nav className="mt-6 space-y-3">
                      <div className="bg-card rounded-neumorphic shadow-neumorphic p-1">
                        <Button
                          variant="ghost"
                          onClick={() => handleMenuItemClick('products')}
                          className={`w-full justify-start px-4 py-4 h-auto rounded-neumorphic-sm transition-neumorphic hover:bg-transparent border-0 shadow-none ${
                            currentScreen === 'products' 
                              ? 'shadow-neumorphic-inset text-primary' 
                              : 'hover:shadow-neumorphic-inset text-foreground'
                          }`}
                        >
                          <div className="flex items-center space-x-3 w-full">
                            <div className={`p-2 rounded-lg ${
                              currentScreen === 'products' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-secondary text-secondary-foreground'
                            }`}>
                              <Package className="w-4 h-4" />
                            </div>
                            <div className="text-left flex-1">
                              <div className="font-medium">Products</div>
                              <div className="text-caption text-muted-foreground">Manage inventory</div>
                            </div>
                          </div>
                        </Button>
                      </div>
                      
                      <div className="bg-card rounded-neumorphic shadow-neumorphic p-1">
                        <Button
                          variant="ghost"
                          onClick={() => handleMenuItemClick('history')}
                          className={`w-full justify-start px-4 py-4 h-auto rounded-neumorphic-sm transition-neumorphic hover:bg-transparent border-0 shadow-none ${
                            currentScreen === 'history' 
                              ? 'shadow-neumorphic-inset text-primary' 
                              : 'hover:shadow-neumorphic-inset text-foreground'
                          }`}
                        >
                          <div className="flex items-center space-x-3 w-full">
                            <div className={`p-2 rounded-lg ${
                              currentScreen === 'history' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-secondary text-secondary-foreground'
                            }`}>
                              <History className="w-4 h-4" />
                            </div>
                            <div className="text-left flex-1">
                              <div className="font-medium">Sales History</div>
                              <div className="text-caption text-muted-foreground">View transactions</div>
                            </div>
                          </div>
                        </Button>
                      </div>
                      
                      <div className="pt-4 mt-6 border-t border-neumorphic">
                        <div className="bg-red-50 rounded-neumorphic shadow-neumorphic p-1">
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setIsMenuOpen(false);
                              setShowLogoutModal(true);
                            }}
                            className="w-full justify-start px-4 py-4 h-auto text-destructive hover:text-destructive hover:bg-transparent rounded-neumorphic-sm transition-neumorphic border-0 shadow-none hover:shadow-neumorphic-inset"
                          >
                            <div className="flex items-center space-x-3 w-full">
                              <div className="p-2 rounded-lg bg-destructive/10 text-destructive">
                                <LogOut className="w-4 h-4" />
                              </div>
                              <div className="text-left flex-1">
                                <div className="font-medium">Logout</div>
                                <div className="text-caption text-destructive/70">Sign out of account</div>
                              </div>
                            </div>
                          </Button>
                        </div>
                      </div>
                    </nav>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden bg-background scrollbar-neumorphic">
        {currentScreen === 'home' && (
          <HomeScreen 
            cart={cart} 
            setCart={setCart} 
            onGoToPayment={handleGoToPayment}
          />
        )}
        {currentScreen === 'payment' && (
          <PaymentScreen 
            cart={cart}
            setCart={setCart}
            onBack={handleBackNavigation}
            onSwipeBack={handleSwipeBack}
            onTransactionComplete={handleTransactionComplete}
          />
        )}
        {currentScreen === 'products' && (
          <ProductListScreen onBack={handleBackNavigation} />
        )}
        {currentScreen === 'history' && (
          <SalesHistoryScreen onBack={handleBackNavigation} />
        )}
      </main>

      {/* Logout Modal */}
      {showLogoutModal && (
        <LogoutModal
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </div>
  );
}