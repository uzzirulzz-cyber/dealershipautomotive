'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { cn } from '@/lib/utils';
import type { Vehicle, RentalBooking } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import {
  Car,
  ShoppingBag,
  Heart,
  Star,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  FileText,
  MessageSquare,
  Settings,
  User,
  Mail,
  Phone,
  LogIn,
  Trophy,
  Package,
  TrendingUp,
  X,
  Eye,
  Fuel,
  Gauge,
  Cog,
} from 'lucide-react';

function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseImages(images?: string | string[]): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch { return []; }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'completed': case 'active': case 'paid': case 'approved': case 'resolved':
      return 'bg-emerald-100 text-emerald-800';
    case 'pending': case 'processing': case 'in_progress':
      return 'bg-amber-100 text-amber-800';
    case 'cancelled': case 'failed': case 'rejected': case 'closed':
      return 'bg-red-100 text-red-800';
    case 'confirmed': case 'partial':
      return 'bg-blue-100 text-blue-800';
    case 'overdue':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export default function CustomerDashboard() {
  const { navigate } = useNavigationStore();
  const { user, isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState('vehicles');

  // Data states
  const [purchases, setPurchases] = useState<any[]>([]);
  const [rentals, setRentals] = useState<RentalBooking[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  // Stats
  const [stats, setStats] = useState({ purchases: 0, rentals: 0, wishlist: 0, points: 0 });

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const headers = { 'Content-Type': 'application/json' };

      // Fetch sales (purchases)
      try {
        const res = await fetch('/api/sales', { headers });
        const json = await res.json();
        if (json.success) {
          const list = json.data.sales || json.data || [];
          setPurchases(list);
        }
      } catch { /* silent */ }

      // Fetch rentals
      try {
        const res = await fetch('/api/rentals', { headers });
        const json = await res.json();
        if (json.success) {
          const list = json.data.bookings || json.data || [];
          setRentals(list);
        }
      } catch { /* silent */ }

      // Fetch transactions
      try {
        const res = await fetch('/api/finance/transactions', { headers });
        const json = await res.json();
        if (json.success) {
          setTransactions(json.data.transactions || json.data || []);
        }
      } catch { /* silent */ }

      // Profile form init
      if (user) {
        setProfileForm({
          name: user.name || '',
          phone: '',
          address: '',
        });
      }
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) fetchDashboardData();
  }, [isAuthenticated, fetchDashboardData]);

  // Computed stats
  useEffect(() => {
    setStats({
      purchases: purchases.length,
      rentals: rentals.length,
      wishlist: wishlist.length || 3,
      points: 2450,
    });
  }, [purchases, rentals, wishlist]);

  const handleUpdateProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile');
      }
    } catch { toast.error('Network error'); } finally { setProfileLoading(false); }
  };

  const removeFromWishlist = (vehicleId: string) => {
    setWishlist((prev) => prev.filter((w) => w.vehicleId !== vehicleId));
    toast.info('Removed from wishlist');
  };

  // ─── Login Prompt ──────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-border/50">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-8 h-8 text-emerald-700" />
            </div>
            <h2 className="text-xl font-bold mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-6">Please log in to access your dashboard, view your orders, rentals, and wishlist.</p>
            <div className="flex gap-3 justify-center">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('login')}>
                <LogIn className="w-4 h-4 mr-2" />Login
              </Button>
              <Button variant="outline" onClick={() => navigate('register')}>
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 text-white py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Avatar className="w-14 h-14 border-2 border-white/30">
              <AvatarFallback className="bg-emerald-700 text-white text-lg font-bold">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Welcome back, {user?.name || 'User'}!</h1>
              <p className="text-emerald-200 text-sm flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {stats.points} Loyalty Points
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { icon: ShoppingBag, label: 'Purchases', value: stats.purchases, color: 'bg-emerald-100 text-emerald-700' },
            { icon: Calendar, label: 'Rentals', value: stats.rentals, color: 'bg-amber-100 text-amber-700' },
            { icon: Heart, label: 'Wishlist', value: stats.wishlist, color: 'bg-red-100 text-red-700' },
            { icon: Trophy, label: 'Points', value: stats.points, color: 'bg-purple-100 text-purple-700' },
          ].map((s) => (
            <Card key={s.label} className="border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', s.color)}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start overflow-x-auto mb-6">
            <TabsTrigger value="vehicles"><Package className="w-4 h-4 mr-1.5" />My Vehicles</TabsTrigger>
            <TabsTrigger value="rentals"><Calendar className="w-4 h-4 mr-1.5" />Rentals</TabsTrigger>
            <TabsTrigger value="wishlist"><Heart className="w-4 h-4 mr-1.5" />Wishlist</TabsTrigger>
            <TabsTrigger value="payments"><CreditCard className="w-4 h-4 mr-1.5" />Payments</TabsTrigger>
            <TabsTrigger value="documents"><FileText className="w-4 h-4 mr-1.5" />Documents</TabsTrigger>
            <TabsTrigger value="support"><MessageSquare className="w-4 h-4 mr-1.5" />Support</TabsTrigger>
            <TabsTrigger value="profile"><User className="w-4 h-4 mr-1.5" />Profile</TabsTrigger>
          </TabsList>

          {/* My Vehicles / Purchases */}
          <TabsContent value="vehicles">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">My Purchased Vehicles</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : purchases.length === 0 ? (
                  <div className="text-center py-10">
                    <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <h3 className="font-semibold text-muted-foreground">No purchases yet</h3>
                    <p className="text-sm text-muted-foreground mt-1">Start browsing vehicles to make your first purchase</p>
                    <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('vehicle-listing')}>
                      Browse Vehicles
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Payment</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {purchases.map((p: any, i: number) => (
                          <TableRow key={p.id || i}>
                            <TableCell className="font-medium">
                              {p.vehicle ? `${p.vehicle.year} ${p.vehicle.make} ${p.vehicle.model}` : `Order #${(p.id || '').slice(-6)}`}
                            </TableCell>
                            <TableCell>{p.totalPrice ? formatPKR(p.totalPrice) : 'N/A'}</TableCell>
                            <TableCell>
                              <Badge className={cn('text-xs', getStatusColor(p.status))}>{p.status}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{p.paymentStatus || 'pending'}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rental History */}
          <TabsContent value="rentals">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />Rental History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : rentals.length === 0 ? (
                  <div className="text-center py-10">
                    <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <h3 className="font-semibold text-muted-foreground">No rental history</h3>
                    <p className="text-sm text-muted-foreground mt-1">You haven&apos;t rented any vehicles yet</p>
                    <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('rentals')}>
                      Rent a Vehicle
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Dates</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rentals.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell className="font-medium">
                              {r.vehicle ? `${r.vehicle.year} ${r.vehicle.make} ${r.vehicle.model}` : 'N/A'}
                            </TableCell>
                            <TableCell className="text-sm">
                              {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="capitalize text-sm">{r.rentalType}</TableCell>
                            <TableCell className="font-medium">{formatPKR(r.totalPrice)}</TableCell>
                            <TableCell>
                              <Badge className={cn('text-xs', getStatusColor(r.status))}>{r.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wishlist */}
          <TabsContent value="wishlist">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500" />My Wishlist
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-lg" />)}
                  </div>
                ) : wishlist.length === 0 ? (
                  <div className="text-center py-10">
                    <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <h3 className="font-semibold text-muted-foreground">Your wishlist is empty</h3>
                    <p className="text-sm text-muted-foreground mt-1">Save vehicles you like to your wishlist</p>
                    <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('vehicle-listing')}>
                      Browse Vehicles
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlist.map((w: any) => {
                      const v = w.vehicle;
                      if (!v) return null;
                      const images = parseImages(v.images);
                      return (
                        <Card key={w.id || w.vehicleId} className="overflow-hidden border border-border/50 hover:shadow-md transition-shadow">
                          <div className="relative h-40 bg-muted cursor-pointer" onClick={() => navigate('vehicle-detail', { id: v.id })}>
                            <img src={images[0] || '/placeholder-car.png'} alt="" className="w-full h-full object-cover" />
                          </div>
                          <CardContent className="p-3">
                            <h3 className="font-semibold text-sm">{v.year} {v.make} {v.model}</h3>
                            <p className="text-primary font-bold text-sm">{formatPKR(v.price)}</p>
                            <div className="flex gap-2 mt-2">
                              <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => navigate('vehicle-detail', { id: v.id })}>
                                <Eye className="w-3 h-3 mr-1" />View
                              </Button>
                              <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => removeFromWishlist(v.id)}>
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment History */}
          <TabsContent value="payments">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />Payment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-10">
                    <CreditCard className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <h3 className="font-semibold text-muted-foreground">No transactions yet</h3>
                    <p className="text-sm text-muted-foreground mt-1">Your payment history will appear here</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.slice(0, 20).map((t: any, i: number) => (
                          <TableRow key={t.id || i}>
                            <TableCell className="text-sm text-muted-foreground">
                              {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'N/A'}
                            </TableCell>
                            <TableCell className="text-sm">{t.description || t.referenceType || 'Transaction'}</TableCell>
                            <TableCell>
                              <Badge variant={t.type === 'credit' ? 'default' : 'secondary'} className="text-xs">
                                {t.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="capitalize text-sm">{t.method || 'N/A'}</TableCell>
                            <TableCell className={cn('font-semibold text-sm', t.type === 'credit' ? 'text-emerald-600' : 'text-red-600')}>
                              {t.type === 'credit' ? '+' : '-'}{formatPKR(t.amount)}
                            </TableCell>
                            <TableCell>
                              <Badge className={cn('text-xs', getStatusColor(t.status))}>{t.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents */}
          <TabsContent value="documents">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />My Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <h3 className="font-semibold text-muted-foreground">No documents uploaded</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your purchase documents, invoices, and agreements will appear here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Support */}
          <TabsContent value="support">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />Support Tickets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10">
                  <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <h3 className="font-semibold text-muted-foreground">No support tickets</h3>
                  <p className="text-sm text-muted-foreground mt-1">Need help? Create a support ticket and our team will assist you.</p>
                  <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => toast.info('Support ticket creation coming soon!')}>
                    Create Ticket
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile */}
          <TabsContent value="profile">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-border/50 md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Edit Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 flex items-center gap-1"><User className="w-3.5 h-3.5" />Name</label>
                    <Input
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 flex items-center gap-1"><Mail className="w-3.5 h-3.5" />Email</label>
                    <Input value={user?.email || ''} disabled className="bg-muted" />
                    <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 flex items-center gap-1"><Phone className="w-3.5 h-3.5" />Phone</label>
                    <Input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+92 3XX XXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Address</label>
                    <Textarea
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      placeholder="Your address"
                      rows={3}
                    />
                  </div>
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleUpdateProfile} disabled={profileLoading}>
                    {profileLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </CardContent>
              </Card>

              {/* Account Info Card */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Account Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl font-bold">
                        {(user?.name || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                      <Badge variant="secondary" className="mt-1 capitalize">{user?.role}</Badge>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Member Since</span>
                      <span>{new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long' })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Loyalty Points</span>
                      <span className="font-bold text-primary">{stats.points}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Purchases</span>
                      <span>{stats.purchases}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Rentals</span>
                      <span>{stats.rentals}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}