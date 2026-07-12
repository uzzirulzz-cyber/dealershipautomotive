'use client';

import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Car, Phone, User, LogOut, LayoutDashboard, Heart, Bell, ChevronDown, MessageSquare, Wrench, PlusCircle, Wallet } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import NotificationsPanel from '@/components/storefront/notifications-panel';

export default function AppHeader({
  onLoginClick,
  onRegisterClick,
}: {
  onLoginClick: () => void;
  onRegisterClick: () => void;
}) {
  const { navigate } = useNavigationStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isDealer = user?.role === 'dealer';
  const isEmployee = user?.role === 'employee';

  const handleLogout = () => {
    logout();
    navigate('storefront');
    setUserMenuOpen(false);
  };

  const getDashboardView = () => {
    if (isAdmin) return 'admin-dashboard';
    if (isDealer) return 'dealer-dashboard';
    if (isEmployee) return 'employee-dashboard';
    return 'customer-dashboard';
  };

  const navItems = [
    { label: 'Home', view: 'storefront' },
    { label: 'Vehicles', view: 'vehicle-listing' },
    { label: 'Services', view: 'services' },
    { label: 'Rentals', view: 'rentals' },
  ];

  const moreItems = [
    { label: 'Luxury Cars', view: 'vehicle-listing', params: { category: 'luxury' } },
    { label: 'Imported Cars', view: 'vehicle-listing', params: { category: 'imported' } },
    { label: 'New Cars', view: 'vehicle-listing', params: { category: 'new' } },
    { label: 'Used Cars', view: 'vehicle-listing', params: { category: 'used' } },
    { label: 'Hybrid & EV', view: 'vehicle-listing', params: { fuelType: 'hybrid' } },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'glass-strong shadow-lg shadow-primary/5'
          : 'bg-background/80 backdrop-blur-sm border-b border-border/50'
      )}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => navigate('storefront')}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div className="h-9 w-9 rounded-lg gradient-blue flex items-center justify-center glow-blue">
              <Car className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold leading-tight">
                <span className="gradient-text">Friends Motor</span>
              </h1>
              <p className="text-[10px] text-muted-foreground leading-tight -mt-0.5 tracking-wider uppercase">Private Limited</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => navigate(item.view as any)}
                className="px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-white/5"
              >
                {item.label}
              </button>
            ))}
            <div className="relative group">
              <button className="px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-white/5 flex items-center gap-1">
                More <ChevronDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-1 w-52 glass-strong rounded-xl shadow-xl shadow-black/20 py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                {moreItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => navigate(item.view as any, item.params)}
                    className="w-full text-left px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1.5">
            {!isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onLoginClick}
                  className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"
                >
                  Sign In
                </Button>
                <Button
                  size="sm"
                  onClick={onRegisterClick}
                  className="gradient-blue border-0 text-white hover:opacity-90"
                >
                  Register
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-1">
                {/* Sell Car */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex gap-1.5 text-muted-foreground hover:text-foreground"
                  onClick={() => navigate('vehicle-sell')}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Sell</span>
                </Button>

                {/* Chat */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-foreground"
                  onClick={() => navigate('chat')}
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>

                {/* Notifications */}
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                    onClick={() => setNotifsOpen(true)}
                  >
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-accent rounded-full" />
                  </Button>
                </div>

                {/* User Menu */}
                <div className="relative" ref={userMenuRef}>
                  <Button
                    variant="ghost"
                    className="gap-2 h-9"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                  >
                    <div className="h-7 w-7 rounded-full gradient-blue flex items-center justify-center text-white text-xs font-bold">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <span className="hidden md:inline text-sm">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </Button>
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-60 glass-strong rounded-xl shadow-xl shadow-black/20 py-1.5 z-50">
                      <div className="px-4 py-3 border-b border-border/50">
                        <p className="text-sm font-semibold">{user?.name}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </div>
                      <button onClick={() => { navigate(getDashboardView() as any); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <LayoutDashboard className="h-4 w-4" /> Dashboard
                      </button>
                      <button onClick={() => { navigate('vehicle-sell'); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <PlusCircle className="h-4 w-4" /> Sell a Vehicle
                      </button>
                      <button onClick={() => { navigate('customer-wallet'); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <Wallet className="h-4 w-4" /> Wallet
                      </button>
                      <button onClick={() => { navigate('chat'); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <MessageSquare className="h-4 w-4" /> Messages
                      </button>
                      <button onClick={() => { navigate('customer-saved'); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <Heart className="h-4 w-4" /> Saved Cars
                      </button>
                      <button onClick={() => { navigate('customer-purchases'); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                        <Wrench className="h-4 w-4" /> My Services
                      </button>
                      <div className="border-t border-border/50 my-1" />
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 bg-background border-border/50">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col gap-1 mt-8">
                  {navItems.map((item) => (
                    <button
                      key={item.view}
                      onClick={() => { navigate(item.view as any); setMobileOpen(false); }}
                      className="px-4 py-3 text-sm font-medium hover:bg-white/5 rounded-lg text-left transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                  {moreItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => { navigate(item.view as any, item.params); setMobileOpen(false); }}
                      className="px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg text-left transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                  {isAuthenticated && (
                    <>
                      <div className="border-t border-border/50 mt-2 pt-2">
                        <button onClick={() => { navigate(getDashboardView() as any); setMobileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-white/5 rounded-lg text-left">
                          <LayoutDashboard className="h-4 w-4" /> Dashboard
                        </button>
                        <button onClick={() => { navigate('vehicle-sell'); setMobileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-white/5 rounded-lg text-left">
                          <PlusCircle className="h-4 w-4" /> Sell a Vehicle
                        </button>
                        <button onClick={() => { navigate('chat'); setMobileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-white/5 rounded-lg text-left">
                          <MessageSquare className="h-4 w-4" /> Messages
                        </button>
                      </div>
                    </>
                  )}
                  {!isAuthenticated && (
                    <div className="border-t border-border/50 mt-2 pt-2 flex flex-col gap-2">
                      <Button variant="outline" onClick={() => { onLoginClick(); setMobileOpen(false); }}>Sign In</Button>
                      <Button onClick={() => { onRegisterClick(); setMobileOpen(false); }} className="gradient-blue border-0 text-white">Register</Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Notifications Panel */}
      <NotificationsPanel open={notifsOpen} onOpenChange={setNotifsOpen} />
    </header>
  );
}