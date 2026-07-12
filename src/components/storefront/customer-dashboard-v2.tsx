'use client';

import { useState } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  LayoutDashboard,
  Car,
  Heart,
  Inbox,
  Bell,
  User,
  Star,
  Wrench,
  Wallet,
  ShoppingBag,
  Crown,
  Zap,
  Eye,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Pencil,
  Trash2,
  RefreshCw,
  Megaphone,
  CheckCircle2,
  BarChart3,
  Clock,
  X,
  Plus,
  Download,
  CreditCard,
  Building2,
  Smartphone,
  ArrowUpRight,
  ArrowDownLeft,
  Shield,
  ScanLine,
  Upload,
  Target,
  Gift,
  ChevronRight,
  Image as ImageIcon,
  Send,
  Search,
  Filter,
  MapPin,
  Phone,
  Mail,
  Camera,
  Check,
  AlertCircle,
  Info,
  CircleDollarSign,
  Sparkles,
  Bot,
  FileText,
  Calendar,
} from 'lucide-react';

/* ── Helpers ── */
function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseImages(images?: string | string[]): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try {
    return JSON.parse(images);
  } catch {
    return [];
  }
}

/* ── Demo Data ── */
const DEMO_STATS = {
  totalListings: 8,
  totalViews: 12450,
  totalInquiries: 156,
  revenue: 2850000,
  walletBalance: 475000,
  rating: 4.8,
};

const DEMO_CHART = [
  { month: 'Jul', value: 35 },
  { month: 'Aug', value: 58 },
  { month: 'Sep', value: 42 },
  { month: 'Oct', value: 71 },
  { month: 'Nov', value: 53 },
  { month: 'Dec', value: 88 },
];

const DEMO_ACTIVITIES = [
  { id: '1', text: 'Your Toyota Corolla 2023 received 12 new views', time: '5 min ago', icon: Eye },
  { id: '2', text: 'New inquiry on Honda Civic 2022 from Ahmed K.', time: '23 min ago', icon: MessageSquare },
  { id: '3', text: 'Payment of PKR 450,000 received in wallet', time: '1 hour ago', icon: DollarSign },
  { id: '4', text: 'Your listing for Suzuki Alto was promoted successfully', time: '3 hours ago', icon: Megaphone },
  { id: '5', text: 'New 5-star review on BMW 3 Series sale', time: '5 hours ago', icon: Star },
  { id: '6', text: 'Vehicle inspection report uploaded for Mercedes C-Class', time: '1 day ago', icon: FileText },
];

const DEMO_MY_LISTINGS = [
  { id: '1', title: 'Toyota Corolla 2023', price: 5200000, views: 3420, favorites: 89, inquiries: 45, status: 'active', image: '/vehicles/1.jpg' },
  { id: '2', title: 'Honda Civic 2022', price: 6800000, views: 2890, favorites: 112, inquiries: 38, status: 'active', image: '/vehicles/2.jpg' },
  { id: '3', title: 'Suzuki Alto VXR 2023', price: 2400000, views: 1560, favorites: 34, inquiries: 22, status: 'active', image: '/vehicles/3.jpg' },
  { id: '4', title: 'BMW 3 Series 2021', price: 18500000, views: 4100, favorites: 156, inquiries: 28, status: 'sold', image: '/vehicles/4.jpg' },
  { id: '5', title: 'Hyundai Tucson 2023', price: 9200000, views: 2340, favorites: 67, inquiries: 19, status: 'pending', image: '/vehicles/5.jpg' },
  { id: '6', title: 'Kia Sportage 2022', price: 8500000, views: 1980, favorites: 54, inquiries: 16, status: 'expired', image: '/vehicles/6.jpg' },
];

const DEMO_SAVED_CARS = [
  { id: '1', title: 'Mercedes-Benz C-Class 2022', price: 22000000, oldPrice: 23500000, available: true, image: '/vehicles/7.jpg' },
  { id: '2', title: 'Audi A4 2023', price: 15000000, available: true, image: '/vehicles/8.jpg' },
  { id: '3', title: 'Toyota Fortuner 2022', price: 12800000, available: false, image: '/vehicles/9.jpg' },
  { id: '4', title: 'Honda HR-V 2023', price: 7800000, oldPrice: 8200000, available: true, image: '/vehicles/10.jpg' },
];

const DEMO_CONVERSATIONS = [
  { id: '1', name: 'Ahmed Khan', lastMsg: 'Is the Corolla still available?', time: '2 min ago', unread: 3, avatar: 'AK' },
  { id: '2', name: 'Sara Ali', lastMsg: 'I can offer PKR 5,000,000 for the Civic', time: '15 min ago', unread: 1, avatar: 'SA' },
  { id: '3', name: 'Bilal Hassan', lastMsg: 'Can we schedule an inspection?', time: '1 hour ago', unread: 0, avatar: 'BH' },
  { id: '4', name: 'Fatima Noor', lastMsg: 'Thank you for the details!', time: '3 hours ago', unread: 0, avatar: 'FN' },
  { id: '5', name: 'Usman Sheikh', lastMsg: 'What is the final price?', time: '1 day ago', unread: 0, avatar: 'US' },
];

const DEMO_MESSAGES = [
  { id: '1', sender: 'them', content: 'Hi, I am interested in the Toyota Corolla 2023 listing.', time: '10:30 AM' },
  { id: '2', sender: 'me', content: 'Hello Ahmed! Yes, it is still available. Would you like to schedule a visit?', time: '10:32 AM' },
  { id: '3', sender: 'them', content: 'That would be great. Is the price negotiable?', time: '10:35 AM' },
  { id: '4', sender: 'me', content: 'The listed price is slightly negotiable. Let us discuss when you see the car in person.', time: '10:38 AM' },
  { id: '5', sender: 'them', content: 'Is the Corolla still available? I saw the listing on Friends Motor.', time: '11:15 AM' },
];

const DEMO_NOTIFICATIONS = [
  { id: '1', type: 'message', title: 'New Message', message: 'Ahmed Khan sent you a message about Toyota Corolla', time: '5 min ago', read: false },
  { id: '2', type: 'offer', title: 'New Offer', message: 'Sara Ali offered PKR 5,000,000 for Honda Civic', time: '20 min ago', read: false },
  { id: '3', type: 'price_drop', title: 'Price Drop Alert', message: 'Mercedes C-Class price dropped by PKR 1,500,000', time: '2 hours ago', read: false },
  { id: '4', type: 'booking', title: 'Service Booked', message: 'Your oil change service is confirmed for Dec 28', time: '5 hours ago', read: true },
  { id: '5', type: 'payment', title: 'Payment Received', message: 'PKR 450,000 has been credited to your wallet', time: '1 day ago', read: true },
  { id: '6', type: 'message', title: 'New Message', message: 'Bilal Hassan sent you a message about BMW 3 Series', time: '1 day ago', read: true },
  { id: '7', type: 'offer', title: 'Offer Accepted', message: 'Your offer on Audi A4 has been accepted by the seller', time: '2 days ago', read: true },
];

const DEMO_REVIEWS_GIVEN = [
  { id: '1', vehicle: 'Mercedes-Benz C-Class 2022', rating: 5, text: 'Exceptional condition, exactly as described. The seller was honest about every detail. Highly recommended!', date: 'Dec 20, 2024', reviewer: 'You' },
  { id: '2', vehicle: 'Service: Full Car Detailing', rating: 4, text: 'Great service quality. The car looked brand new after the detailing. Slight delay in delivery.', date: 'Dec 15, 2024', reviewer: 'You' },
];

const DEMO_REVIEWS_RECEIVED = [
  { id: '1', vehicle: 'Toyota Corolla 2023', rating: 5, text: 'Fantastic experience! The car was in perfect condition and the transaction was smooth.', author: 'Ahmed Khan', date: 'Dec 22, 2024' },
  { id: '2', vehicle: 'Honda Civic 2022', rating: 4, text: 'Good car, fair price. Minor scratches that were not mentioned but overall satisfied.', author: 'Sara Ali', date: 'Dec 18, 2024', responded: true, response: 'Thank you Sara, we apologize for the oversight. The scratches have been documented.' },
  { id: '3', vehicle: 'Suzuki Alto VXR 2023', rating: 5, text: 'Brand new condition with warranty. Best deal on Friends Motor!', author: 'Bilal Hassan', date: 'Dec 10, 2024' },
];

const DEMO_SERVICES = [
  { id: '1', title: 'Premium Car Wash & Detailing', category: 'Detailing', price: 3500, priceType: 'per_service', bookings: 48, revenue: 168000, rating: 4.9, image: '/vehicles/11.jpg' },
  { id: '2', title: 'Engine Diagnostic Service', category: 'Repair', price: 2500, priceType: 'per_service', bookings: 32, revenue: 80000, rating: 4.7, image: '/vehicles/12.jpg' },
  { id: '3', title: 'AC Repair & Recharge', category: 'Repair', price: 5000, priceType: 'per_service', bookings: 21, revenue: 105000, rating: 4.8, image: '/vehicles/13.jpg' },
  { id: '4', title: 'Ceramic Coating', category: 'Protection', price: 15000, priceType: 'per_service', bookings: 15, revenue: 225000, rating: 4.9, image: '/vehicles/14.jpg' },
];

const DEMO_TRANSACTIONS = [
  { id: '1', type: 'credit' as const, amount: 450000, desc: 'Vehicle Sale - Toyota Corolla', status: 'completed', date: 'Dec 22, 2024' },
  { id: '2', type: 'debit' as const, amount: 5000, desc: 'Promotion Package - Featured Listing', status: 'completed', date: 'Dec 20, 2024' },
  { id: '3', type: 'credit' as const, amount: 6800000, desc: 'Vehicle Sale - Honda Civic', status: 'completed', date: 'Dec 18, 2024' },
  { id: '4', type: 'debit' as const, amount: 2999, desc: 'Premium Subscription - Monthly', status: 'completed', date: 'Dec 15, 2024' },
  { id: '5', type: 'credit' as const, amount: 150000, desc: 'Wallet Top-up - Bank Transfer', status: 'pending', date: 'Dec 24, 2024' },
  { id: '6', type: 'debit' as const, amount: 12000, desc: 'Inspection Service Fee', status: 'completed', date: 'Dec 12, 2024' },
];

const DEMO_PURCHASES = [
  { id: '1', item: 'Mercedes-Benz C-Class 2022', type: 'Vehicle', seller: 'Premium Motors', amount: 22000000, date: 'Dec 20, 2024', status: 'completed' },
  { id: '2', item: 'Full Car Detailing', type: 'Service', seller: 'ShineAuto Studio', amount: 3500, date: 'Dec 15, 2024', status: 'completed' },
  { id: '3', item: 'Premium Subscription', type: 'Subscription', seller: 'Friends Motor', amount: 2999, date: 'Dec 1, 2024', status: 'active' },
  { id: '4', item: 'Vehicle Inspection - Honda City', type: 'Service', seller: 'AutoCheck PK', amount: 8000, date: 'Nov 28, 2024', status: 'completed' },
];

const SELLER_FEATURES = [
  { id: '1', icon: Bot, title: 'AI Price Estimator', desc: 'Get AI-powered price suggestions based on market trends, vehicle condition, and demand analysis.', cta: 'Activate' },
  { id: '2', icon: ScanLine, title: 'VIN Decoder', desc: 'Decode any VIN number to reveal full vehicle history, specs, and accident records.', cta: 'Activate' },
  { id: '3', icon: Upload, title: 'Bulk Upload', desc: 'Upload multiple vehicle listings at once using CSV/Excel files with auto-populated fields.', cta: 'Activate' },
  { id: '4', icon: BarChart3, title: 'Analytics Dashboard', desc: 'Deep insights into your listing performance, buyer demographics, and market positioning.', cta: 'Activate' },
  { id: '5', icon: Gift, title: 'Promotion Packages', desc: 'Boost your listings with featured placement, social media campaigns, and priority visibility.', cta: 'Activate' },
];

const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'forever',
    features: ['Up to 3 active listings', 'Basic analytics', 'Standard support', 'Community access'],
    notIncluded: ['Featured listings', 'AI price estimator', 'Bulk upload', 'Priority support', 'VIN decoder', 'Promotion packages'],
    current: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 2999,
    period: '/mo',
    features: ['Up to 25 active listings', 'Advanced analytics', 'Priority support', 'Featured listings (5/mo)', 'AI price estimator', 'VIN decoder'],
    notIncluded: ['Bulk upload', 'Promotion packages', 'Dedicated account manager'],
    current: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 9999,
    period: '/mo',
    features: ['Unlimited active listings', 'Enterprise analytics', 'Dedicated account manager', 'Unlimited featured listings', 'All AI tools', 'Bulk upload', 'Promotion packages', 'API access'],
    notIncluded: [],
    current: false,
  },
];

/* ── Status helpers ── */
function getStatusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    active: { label: 'Active', cls: 'bg-primary/20 text-primary border-primary/30' },
    sold: { label: 'Sold', cls: 'bg-accent/20 text-accent border-accent/30' },
    pending: { label: 'Pending', cls: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
    expired: { label: 'Expired', cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
    completed: { label: 'Completed', cls: 'bg-primary/20 text-primary border-primary/30' },
    pending: { label: 'Pending', cls: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  };
  const s = map[status] || { label: status, cls: 'bg-muted text-muted-foreground' };
  return <Badge variant="outline" className={cn('text-xs font-medium', s.cls)}>{s.label}</Badge>;
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'message': return <MessageSquare className="h-4 w-4 text-primary" />;
    case 'offer': return <CircleDollarSign className="h-4 w-4 text-accent" />;
    case 'price_drop': return <TrendingUp className="h-4 w-4 text-primary" />;
    case 'booking': return <Calendar className="h-4 w-4 text-primary" />;
    case 'payment': return <Wallet className="h-4 w-4 text-accent" />;
    default: return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(s, i <= Math.round(rating) ? 'fill-accent text-accent' : 'text-muted-foreground/30')} />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function CustomerDashboardV2() {
  const { user, isAuthenticated } = useAuthStore();
  const { navigate, currentView } = useNavigationStore();

  // Map current view to tab
  const viewToTab: Record<string, string> = {
    'customer-dashboard': 'dashboard',
    'customer-listings': 'listings',
    'customer-saved': 'saved',
    'customer-inbox': 'inbox',
    'customer-notifications': 'notifications',
    'customer-profile': 'profile',
    'customer-reviews': 'reviews',
    'customer-services': 'services',
    'customer-wallet': 'wallet',
    'customer-purchases': 'purchases',
    'customer-analytics': 'analytics',
    'customer-seller': 'seller',
  };

  const [activeTab, setActiveTab] = useState(viewToTab[currentView] || 'dashboard');
  const [selectedConversation, setSelectedConversation] = useState<string | null>('1');
  const [notifFilter, setNotifFilter] = useState('all');
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Ahmed Raza',
    email: user?.email || 'ahmed@example.com',
    phone: '+92 321 4567890',
    cnic: '35202-1234567-1',
    address: '12-A, Gulberg III, Lahore',
    city: 'Lahore',
    occupation: 'Business Owner',
  });
  const [messageInput, setMessageInput] = useState('');
  const [inboxSearch, setInboxSearch] = useState('');

  /* ── Auth gate ── */
  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Card className="glass-card p-8 text-center max-w-md w-full mx-4 glow-blue">
          <CardHeader className="pb-4">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full gradient-blue flex items-center justify-center">
              <User className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="gradient-text text-2xl font-bold">Welcome to Friends Motor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">Sign in to access your personal dashboard, manage listings, track inquiries, and more.</p>
            <Button onClick={() => navigate('storefront')} className="w-full gradient-blue text-white border-0 hover:opacity-90 transition-opacity">
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const TABS = [
    { value: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { value: 'listings', label: 'My Listings', icon: Car },
    { value: 'saved', label: 'Saved Cars', icon: Heart },
    { value: 'inbox', label: 'Inbox', icon: Inbox },
    { value: 'notifications', label: 'Notifications', icon: Bell },
    { value: 'profile', label: 'Profile', icon: User },
    { value: 'reviews', label: 'Reviews', icon: Star },
    { value: 'services', label: 'My Services', icon: Wrench },
    { value: 'wallet', label: 'Wallet', icon: Wallet },
    { value: 'purchases', label: 'Purchases', icon: ShoppingBag },
    { value: 'subscriptions', label: 'Subscriptions', icon: Crown },
    { value: 'seller', label: 'Seller Tools', icon: Zap },
  ];

  const unreadCount = DEMO_NOTIFICATIONS.filter((n) => !n.read).length;
  const inboxUnread = DEMO_CONVERSATIONS.filter((c) => c.unread > 0).length;

  const filteredNotifications = notifFilter === 'all'
    ? DEMO_NOTIFICATIONS
    : DEMO_NOTIFICATIONS.filter((n) => n.type === notifFilter);

  return (
    <TooltipProvider>
      <div className="min-h-screen py-6 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold gradient-text mb-1">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground text-sm">Manage your automotive journey from one place</p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="glass-card rounded-xl p-1.5 mb-6 overflow-x-auto">
            <TabsList className="bg-transparent h-auto p-0 gap-0.5 w-max min-w-full">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs md:text-sm font-medium transition-all data-[state=active]:gradient-blue data-[state=active]:text-white data-[state=active]:shadow-lg',
                      'text-muted-foreground hover:text-foreground hover:bg-muted/50',
                      'relative whitespace-nowrap',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {tab.value === 'notifications' && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-accent-foreground text-[10px] flex items-center justify-center font-bold">
                        {unreadCount}
                      </span>
                    )}
                    {tab.value === 'inbox' && inboxUnread > 0 && (
                      <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                        {inboxUnread}
                      </span>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {/* ──────────────────────────────────────────
              TAB 1: DASHBOARD
          ────────────────────────────────────────── */}
          <TabsContent value="dashboard" className="space-y-6 mt-0">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
              {[
                { label: 'Total Listings', value: DEMO_STATS.totalListings.toString(), icon: Car, color: 'text-primary' },
                { label: 'Total Views', value: DEMO_STATS.totalViews.toLocaleString(), icon: Eye, color: 'text-primary' },
                { label: 'Inquiries', value: DEMO_STATS.totalInquiries.toString(), icon: MessageSquare, color: 'text-accent' },
                { label: 'Revenue', value: formatPKR(DEMO_STATS.revenue), icon: DollarSign, color: 'text-accent' },
                { label: 'Wallet', value: formatPKR(DEMO_STATS.walletBalance), icon: Wallet, color: 'text-primary' },
                { label: 'Rating', value: DEMO_STATS.rating.toString(), icon: Star, color: 'text-accent' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="glass-card vehicle-card-hover p-4">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-2">
                        <Icon className={cn('h-4 w-4', stat.color)} />
                        <TrendingUp className="h-3 w-3 text-primary/60" />
                      </div>
                      <p className={cn('text-lg md:text-xl font-bold truncate', stat.label === 'Rating' ? 'gradient-text-gold' : 'gradient-text')}>{stat.value}</p>
                      <p className="text-[11px] md:text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
              {/* Mini Bar Chart */}
              <Card className="glass-card lg:col-span-1">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold gradient-text">Views Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-2 h-36">
                    {DEMO_CHART.map((d) => {
                      const maxVal = Math.max(...DEMO_CHART.map((c) => c.value));
                      const height = (d.value / maxVal) * 100;
                      return (
                        <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-muted-foreground">{d.value}</span>
                          <div className="w-full rounded-t-md gradient-blue transition-all duration-500 hover:opacity-80" style={{ height: `${height}%` }} />
                          <span className="text-[10px] text-muted-foreground">{d.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="glass-card lg:col-span-2">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-semibold gradient-text">Recent Activity</CardTitle>
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground">
                    View All <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 max-h-64 overflow-y-auto">
                  {DEMO_ACTIVITIES.map((a) => {
                    const Icon = a.icon;
                    return (
                      <div key={a.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="h-8 w-8 rounded-full gradient-blue flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icon className="h-3.5 w-3.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground/90 leading-tight">{a.text}</p>
                          <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {a.time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold gradient-text">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {[
                    { label: 'Add Listing', icon: Plus, view: 'vehicle-sell' as const },
                    { label: 'Browse Cars', icon: Car, view: 'vehicle-listing' as const },
                    { label: 'Rentals', icon: Car, view: 'rentals' as const },
                    { label: 'Services', icon: Wrench, view: 'services' as const },
                    { label: 'Inbox', icon: Inbox, view: 'customer-inbox' as const },
                    { label: 'Wallet', icon: Wallet, view: 'customer-wallet' as const },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.label}
                        variant="ghost"
                        className="glass-card h-auto py-4 flex flex-col items-center gap-2 hover:glow-blue transition-all"
                        onClick={() => setActiveTab(action.view === 'vehicle-listing' ? 'dashboard' : activeTab)}
                      >
                        <Icon className="h-5 w-5 text-primary" />
                        <span className="text-xs font-medium">{action.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 2: MY LISTINGS
          ────────────────────────────────────────── */}
          <TabsContent value="listings" className="space-y-4 mt-0">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold gradient-text">My Vehicle Listings</h2>
              <Button className="gradient-blue text-white border-0 hover:opacity-90 transition-opacity" size="sm">
                <Plus className="h-4 w-4 mr-2" /> Add Listing
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_MY_LISTINGS.map((listing) => (
                <Card key={listing.id} className="glass-card vehicle-card-hover overflow-hidden">
                  <div className="relative h-40 bg-muted/30">
                    <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2">{getStatusBadge(listing.status)}</div>
                    {listing.status === 'sold' && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <Badge className="bg-accent text-accent-foreground text-sm px-3 py-1">SOLD</Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-foreground/90">{listing.title}</h3>
                      <p className="text-accent font-bold mt-1">{formatPKR(listing.price)}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {listing.views}</span>
                      <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> {listing.favorites}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> {listing.inquiries}</span>
                    </div>
                    <Separator />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { icon: Pencil, label: 'Edit' },
                        { icon: Trash2, label: 'Delete' },
                        { icon: RefreshCw, label: 'Renew' },
                        { icon: Megaphone, label: 'Promote' },
                        { icon: CheckCircle2, label: 'Mark Sold' },
                        { icon: BarChart3, label: 'Analytics' },
                      ].map((action) => {
                        const Icon = action.icon;
                        return (
                          <Tooltip key={action.label}>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50">
                                <Icon className="h-3 w-3 mr-1" /> {action.label}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>{action.label}</p></TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 3: SAVED CARS
          ────────────────────────────────────────── */}
          <TabsContent value="saved" className="space-y-4 mt-0">
            <h2 className="text-lg font-bold gradient-text">Saved Cars</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {DEMO_SAVED_CARS.map((car) => (
                <Card key={car.id} className="glass-card vehicle-card-hover overflow-hidden group">
                  <div className="relative h-40 bg-muted/30">
                    <img src={car.image} alt={car.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8 rounded-full glass-strong hover:bg-destructive/20 transition-colors"
                    >
                      <X className="h-4 w-4 text-foreground/80" />
                    </Button>
                    {!car.available && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <Badge className="bg-red-500/80 text-white text-xs">Sold</Badge>
                      </div>
                    )}
                    {car.oldPrice && (
                      <Badge className="absolute bottom-2 left-2 bg-accent/90 text-accent-foreground text-[10px]">
                        <ArrowDownLeft className="h-3 w-3 mr-0.5" /> Price Dropped
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold text-sm text-foreground/90">{car.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-accent font-bold text-sm">{formatPKR(car.price)}</span>
                      {car.oldPrice && (
                        <span className="text-xs text-muted-foreground line-through">{formatPKR(car.oldPrice)}</span>
                      )}
                    </div>
                    <Badge variant="outline" className={cn('text-[10px]', car.available ? 'border-primary/40 text-primary' : 'border-red-500/40 text-red-400')}>
                      {car.available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 4: INBOX
          ────────────────────────────────────────── */}
          <TabsContent value="inbox" className="mt-0">
            <h2 className="text-lg font-bold gradient-text mb-4">Messages</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[500px]">
              {/* Conversation List */}
              <Card className="glass-card md:col-span-1 flex flex-col overflow-hidden">
                <div className="p-3 border-b border-border/50">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      className="pl-9 h-9 bg-muted/30 border-border/50 text-sm"
                      value={inboxSearch}
                      onChange={(e) => setInboxSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {DEMO_CONVERSATIONS.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 text-left transition-colors border-b border-border/30',
                        selectedConversation === conv.id ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-muted/30',
                      )}
                    >
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarFallback className="gradient-blue text-white text-xs font-semibold">{conv.avatar}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-foreground/90 truncate">{conv.name}</p>
                          <span className="text-[10px] text-muted-foreground flex-shrink-0">{conv.time}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMsg}</p>
                      </div>
                      {conv.unread > 0 && (
                        <span className="h-5 w-5 rounded-full gradient-blue text-white text-[10px] flex items-center justify-center font-bold flex-shrink-0">
                          {conv.unread}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Message Thread */}
              <Card className="glass-card md:col-span-2 flex flex-col overflow-hidden">
                {selectedConversation ? (
                  <>
                    <div className="p-3 border-b border-border/50 flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="gradient-blue text-white text-xs font-semibold">
                          {DEMO_CONVERSATIONS.find((c) => c.id === selectedConversation)?.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{DEMO_CONVERSATIONS.find((c) => c.id === selectedConversation)?.name}</p>
                        <p className="text-[10px] text-primary">Online</p>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {DEMO_MESSAGES.map((msg) => (
                        <div key={msg.id} className={cn('flex', msg.sender === 'me' ? 'justify-end' : 'justify-start')}>
                          <div className={cn(
                            'max-w-[75%] rounded-2xl px-4 py-2.5',
                            msg.sender === 'me'
                              ? 'gradient-blue text-white rounded-br-sm'
                              : 'glass-card text-foreground/90 rounded-bl-sm',
                          )}>
                            <p className="text-sm">{msg.content}</p>
                            <p className={cn('text-[10px] mt-1', msg.sender === 'me' ? 'text-white/60' : 'text-muted-foreground')}>{msg.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-border/50 flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        className="flex-1 bg-muted/30 border-border/50 text-sm"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') setMessageInput(''); }}
                      />
                      <Button className="gradient-blue text-white border-0 hover:opacity-90 transition-opacity px-4">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                    Select a conversation to start messaging
                  </div>
                )}
              </Card>
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 5: NOTIFICATIONS
          ────────────────────────────────────────── */}
          <TabsContent value="notifications" className="space-y-4 mt-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold gradient-text">Notifications</h2>
              <div className="flex items-center gap-2">
                <Select value={notifFilter} onValueChange={setNotifFilter}>
                  <SelectTrigger className="w-40 h-8 bg-muted/30 border-border/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="message">Messages</SelectItem>
                    <SelectItem value="offer">Offers</SelectItem>
                    <SelectItem value="price_drop">Price Drops</SelectItem>
                    <SelectItem value="booking">Bookings</SelectItem>
                    <SelectItem value="payment">Payments</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground">
                  <Check className="h-3.5 w-3.5 mr-1" /> Mark All Read
                </Button>
              </div>
            </div>
            <Card className="glass-card">
              <CardContent className="p-0">
                <div className="max-h-[500px] overflow-y-auto">
                  {filteredNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        'flex items-start gap-3 p-4 border-b border-border/30 transition-colors hover:bg-muted/20',
                        !notif.read && 'bg-primary/5',
                      )}
                    >
                      <div className="h-9 w-9 rounded-full glass-strong flex items-center justify-center flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className={cn('text-sm font-semibold', !notif.read ? 'text-foreground' : 'text-foreground/70')}>{notif.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">{notif.time}</span>
                            {!notif.read && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive flex-shrink-0">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 6: PROFILE
          ────────────────────────────────────────── */}
          <TabsContent value="profile" className="space-y-4 mt-0">
            <h2 className="text-lg font-bold gradient-text">My Profile</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Avatar & KYC */}
              <Card className="glass-card">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarFallback className="gradient-blue-silver text-2xl font-bold text-foreground">
                        {profileForm.name.split(' ').map((n) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full gradient-blue flex items-center justify-center border-2 border-background hover:opacity-90 transition-opacity">
                      <Camera className="h-4 w-4 text-white" />
                    </button>
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground/90">{profileForm.name}</h3>
                    <p className="text-sm text-muted-foreground">{profileForm.email}</p>
                  </div>
                  <Badge className="bg-primary/20 text-primary border border-primary/30 px-3 py-1">
                    <Shield className="h-3.5 w-3.5 mr-1" /> KYC Verified
                  </Badge>
                  <Separator />
                  <div className="w-full space-y-3 text-left">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Member Since</span>
                      <span className="font-medium">Oct 2024</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Plan</span>
                      <Badge className="gradient-gold text-accent-foreground border-0 text-xs">Premium</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Listings</span>
                      <span className="font-medium">8 / 25</span>
                    </div>
                    <Progress value={32} className="h-1.5 mt-2" />
                  </div>
                </CardContent>
              </Card>

              {/* Profile Form */}
              <Card className="glass-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold gradient-text">Edit Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Full Name</Label>
                      <Input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Email Address</Label>
                      <Input value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Phone Number</Label>
                      <Input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">CNIC Number</Label>
                      <Input value={profileForm.cnic} onChange={(e) => setProfileForm({ ...profileForm, cnic: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs text-muted-foreground">Address</Label>
                      <Input value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">City</Label>
                      <Input value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Occupation</Label>
                      <Input value={profileForm.occupation} onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })} className="bg-muted/30 border-border/50 h-9 text-sm" />
                    </div>
                  </div>
                  <Separator />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Switch defaultChecked />
                      <Label className="text-sm">Email notifications for new inquiries</Label>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch />
                      <Label className="text-sm">Show phone number on listings</Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" className="text-sm text-muted-foreground">Cancel</Button>
                    <Button className="gradient-blue text-white border-0 hover:opacity-90 transition-opacity text-sm">Save Changes</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 7: REVIEWS
          ────────────────────────────────────────── */}
          <TabsContent value="reviews" className="space-y-4 mt-0">
            <h2 className="text-lg font-bold gradient-text">Reviews</h2>
            <Tabs defaultValue="received" className="w-full">
              <div className="glass-card rounded-xl p-1 mb-4 inline-flex">
                <TabsList className="bg-transparent h-auto p-0">
                  <TabsTrigger value="received" className="px-4 py-1.5 rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white transition-all">
                    Received ({DEMO_REVIEWS_RECEIVED.length})
                  </TabsTrigger>
                  <TabsTrigger value="given" className="px-4 py-1.5 rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white transition-all">
                    Given ({DEMO_REVIEWS_GIVEN.length})
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="received" className="space-y-3 mt-0">
                {DEMO_REVIEWS_RECEIVED.map((review) => (
                  <Card key={review.id} className="glass-card">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="gradient-blue text-white text-sm font-semibold">
                              {review.author.split(' ').map((n) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-semibold">{review.author}</p>
                            <p className="text-[11px] text-muted-foreground">{review.date}</p>
                          </div>
                        </div>
                        <StarRating rating={review.rating} />
                      </div>
                      <p className="text-xs text-muted-foreground font-medium">{review.vehicle}</p>
                      <p className="text-sm text-foreground/85 leading-relaxed">{review.text}</p>
                      {review.responded && review.response && (
                        <div className="ml-4 pl-4 border-l-2 border-primary/30 bg-primary/5 rounded-r-lg p-3">
                          <p className="text-xs font-semibold text-primary mb-1">Your Response</p>
                          <p className="text-xs text-foreground/70">{review.response}</p>
                        </div>
                      )}
                      <div className="flex gap-2">
                        {!review.responded && (
                          <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary/80">
                            <MessageSquare className="h-3 w-3 mr-1" /> Respond
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground">
                          <ImageIcon className="h-3 w-3 mr-1" /> Add Photos
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="given" className="space-y-3 mt-0">
                {DEMO_REVIEWS_GIVEN.map((review) => (
                  <Card key={review.id} className="glass-card">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground/90">{review.vehicle}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{review.date}</p>
                        </div>
                        <StarRating rating={review.rating} />
                      </div>
                      <p className="text-sm text-foreground/85 leading-relaxed">{review.text}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 8: MY SERVICES
          ────────────────────────────────────────── */}
          <TabsContent value="services" className="space-y-4 mt-0">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold gradient-text">My Service Listings</h2>
              <Button className="gradient-blue text-white border-0 hover:opacity-90 transition-opacity" size="sm">
                <Plus className="h-4 w-4 mr-2" /> Add Service
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_SERVICES.map((svc) => (
                <Card key={svc.id} className="glass-card vehicle-card-hover overflow-hidden">
                  <div className="h-36 bg-muted/30 relative">
                    <img src={svc.image} alt={svc.title} className="w-full h-full object-cover" />
                    <Badge className="absolute top-2 left-2 bg-primary/90 text-white text-[10px]">{svc.category}</Badge>
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-sm text-foreground/90">{svc.title}</h3>
                      <p className="text-accent font-bold text-sm mt-1">{formatPKR(svc.price)}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><ShoppingBag className="h-3.5 w-3.5" /> {svc.bookings} bookings</span>
                      <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {formatPKR(svc.revenue)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <StarRating rating={svc.rating} />
                        <span className="text-xs text-muted-foreground ml-1">{svc.rating}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 9: WALLET
          ────────────────────────────────────────── */}
          <TabsContent value="wallet" className="space-y-4 mt-0">
            <h2 className="text-lg font-bold gradient-text">Wallet</h2>

            {/* Balance Card */}
            <Card className="gradient-blue-silver glow-blue overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-sm text-foreground/70 mb-1">Available Balance</p>
                    <p className="text-3xl md:text-4xl font-bold text-foreground">{formatPKR(DEMO_STATS.walletBalance)}</p>
                    <Badge className="mt-2 bg-accent/20 text-accent border border-accent/30 text-xs">
                      <Crown className="h-3 w-3 mr-1" /> Premium Member
                    </Badge>
                  </div>
                  <div className="flex gap-3">
                    <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6">
                      <Plus className="h-4 w-4 mr-2" /> Deposit
                    </Button>
                    <Button variant="outline" className="border-foreground/20 text-foreground hover:bg-foreground/10 px-6">
                      <ArrowUpRight className="h-4 w-4 mr-2" /> Withdraw
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods */}
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold gradient-text">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { name: 'Credit Card', icon: CreditCard, active: true },
                    { name: 'Bank Transfer', icon: Building2, active: true },
                    { name: 'JazzCash', icon: Smartphone, active: false },
                    { name: 'Easypaisa', icon: Smartphone, active: false },
                  ].map((method) => {
                    const Icon = method.icon;
                    return (
                      <Button
                        key={method.name}
                        variant="ghost"
                        className={cn(
                          'h-auto py-4 flex flex-col items-center gap-2 border transition-all',
                          method.active
                            ? 'border-primary/40 bg-primary/5 text-primary glow-blue'
                            : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-border',
                        )}
                      >
                        <Icon className="h-6 w-6" />
                        <span className="text-xs font-medium">{method.name}</span>
                        {method.active && <Check className="h-3.5 w-3.5 text-primary" />}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Transaction History */}
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold gradient-text">Transaction History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/30 hover:bg-transparent">
                      <TableHead className="text-[11px] text-muted-foreground font-medium">Type</TableHead>
                      <TableHead className="text-[11px] text-muted-foreground font-medium">Description</TableHead>
                      <TableHead className="text-[11px] text-muted-foreground font-medium text-right">Amount</TableHead>
                      <TableHead className="text-[11px] text-muted-foreground font-medium">Status</TableHead>
                      <TableHead className="text-[11px] text-muted-foreground font-medium text-right">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DEMO_TRANSACTIONS.map((tx) => (
                      <TableRow key={tx.id} className="border-border/20 hover:bg-muted/20">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={cn('h-7 w-7 rounded-full flex items-center justify-center', tx.type === 'credit' ? 'bg-primary/15' : 'bg-destructive/15')}>
                              {tx.type === 'credit' ? <ArrowDownLeft className="h-3.5 w-3.5 text-primary" /> : <ArrowUpRight className="h-3.5 w-3.5 text-destructive" />}
                            </div>
                            <span className={cn('text-xs font-medium capitalize', tx.type === 'credit' ? 'text-primary' : 'text-destructive')}>{tx.type}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-foreground/80">{tx.desc}</TableCell>
                        <TableCell className={cn('text-sm font-semibold text-right', tx.type === 'credit' ? 'text-primary' : 'text-destructive')}>
                          {tx.type === 'credit' ? '+' : '-'}{formatPKR(tx.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn('text-[10px]', tx.status === 'completed' ? 'border-primary/30 text-primary' : 'border-yellow-500/30 text-yellow-400')}>
                            {tx.status === 'completed' ? 'Completed' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground text-right">{tx.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 10: PURCHASE HISTORY
          ────────────────────────────────────────── */}
          <TabsContent value="purchases" className="space-y-4 mt-0">
            <h2 className="text-lg font-bold gradient-text">Purchase History</h2>
            <Card className="glass-card">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/30 hover:bg-transparent">
                        <TableHead className="text-[11px] text-muted-foreground font-medium">Item</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium">Type</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium">Seller</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium text-right">Amount</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium">Status</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium text-right">Date</TableHead>
                        <TableHead className="text-[11px] text-muted-foreground font-medium text-right">Receipt</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DEMO_PURCHASES.map((p) => (
                        <TableRow key={p.id} className="border-border/20 hover:bg-muted/20">
                          <TableCell className="text-sm font-medium text-foreground/90 max-w-[200px] truncate">{p.item}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">{p.type}</Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{p.seller}</TableCell>
                          <TableCell className="text-sm font-semibold text-accent text-right">{formatPKR(p.amount)}</TableCell>
                          <TableCell>
                            {p.status === 'completed' ? (
                              <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">Completed</Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">Active</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground text-right">{p.date}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary">
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 11: SUBSCRIPTIONS
          ────────────────────────────────────────── */}
          <TabsContent value="subscriptions" className="space-y-6 mt-0">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold gradient-text mb-2">Choose Your Plan</h2>
              <p className="text-sm text-muted-foreground">Unlock premium features to supercharge your automotive business</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <Card key={plan.id} className={cn(
                  'glass-card vehicle-card-hover overflow-hidden relative',
                  plan.current && 'glow-blue ring-1 ring-primary/40',
                )}>
                  {plan.current && (
                    <div className="absolute top-0 left-0 right-0 gradient-blue text-center text-[10px] text-white font-semibold py-1">
                      CURRENT PLAN
                    </div>
                  )}
                  {plan.id === 'premium' && !plan.current && (
                    <div className="absolute top-0 left-0 right-0 gradient-gold text-center text-[10px] text-accent-foreground font-semibold py-1">
                      MOST POPULAR
                    </div>
                  )}
                  <CardContent className={cn('p-6 space-y-5', (plan.current || plan.id === 'premium') && 'pt-10')}>
                    <div>
                      <h3 className={cn('text-lg font-bold', plan.current ? 'gradient-text' : 'text-foreground/90')}>{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className={cn('text-3xl font-bold', plan.price === 0 ? 'text-foreground/70' : 'gradient-text-gold')}>
                          {plan.price === 0 ? 'Free' : formatPKR(plan.price)}
                        </span>
                        {plan.period !== 'forever' && <span className="text-sm text-muted-foreground">{plan.period}</span>}
                      </div>
                    </div>
                    <Separator />
                    <ul className="space-y-2.5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-foreground/80">
                          <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                      {plan.notIncluded.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground/50">
                          <X className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={cn(
                        'w-full font-semibold transition-all',
                        plan.current
                          ? 'bg-muted/30 text-muted-foreground cursor-default'
                          : plan.id === 'enterprise'
                            ? 'gradient-gold text-accent-foreground hover:opacity-90 glow-gold'
                            : 'gradient-blue text-white hover:opacity-90 glow-blue',
                      )}
                      disabled={plan.current}
                    >
                      {plan.current ? 'Current Plan' : 'Upgrade Now'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ──────────────────────────────────────────
              TAB 12: SELLER FEATURES
          ────────────────────────────────────────── */}
          <TabsContent value="seller" className="space-y-4 mt-0">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold gradient-text mb-2">Seller Power Tools</h2>
              <p className="text-sm text-muted-foreground">Advanced tools to boost your sales and streamline operations</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SELLER_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.id} className="glass-card vehicle-card-hover group">
                    <CardContent className="p-6 space-y-4">
                      <div className="h-12 w-12 rounded-xl gradient-blue flex items-center justify-center group-hover:glow-blue transition-all">
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground/90">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{feature.desc}</p>
                      </div>
                      <Button variant="outline" className="w-full border-primary/30 text-primary hover:bg-primary/10 hover:text-primary text-sm font-semibold group-hover:glow-blue transition-all">
                        <Sparkles className="h-4 w-4 mr-2" /> {feature.cta}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
}