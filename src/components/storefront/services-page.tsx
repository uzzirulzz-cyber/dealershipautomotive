'use client';

import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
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
import { toast } from 'sonner';
import {
  Search,
  Star,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  Wrench,
  Droplets,
  PaintBucket,
  Sparkles,
  Disc3,
  Battery,
  ClipboardCheck,
  Truck,
  Car,
  UserCheck,
  Cog,
  Volume2,
  Navigation,
  Shield,
  CreditCard,
  FileText,
  ChevronRight,
  CalendarDays,
  MessageSquare,
  Filter,
  X,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────
interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  count: number;
  filterKey: string;
}

interface ServiceProvider {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  isFeatured: boolean;
  image: string;
  location: string;
  workingHours: string;
  startingPrice: number;
  priceRange: string;
  description: string;
  gallery?: string[];
}

// ─── Demo Data ───────────────────────────────────────────────────────
const categories: ServiceCategory[] = [
  { id: 'car-repair', name: 'Car Repair', icon: <Wrench className="h-5 w-5" />, count: 156, filterKey: 'Repair' },
  { id: 'mechanics', name: 'Mechanics', icon: <Cog className="h-5 w-5" />, count: 203, filterKey: 'Repair' },
  { id: 'denting-painting', name: 'Denting & Painting', icon: <PaintBucket className="h-5 w-5" />, count: 89, filterKey: 'Repair' },
  { id: 'oil-change', name: 'Oil Change', icon: <Droplets className="h-5 w-5" />, count: 142, filterKey: 'Maintenance' },
  { id: 'car-wash', name: 'Car Wash', icon: <Droplets className="h-5 w-5" />, count: 234, filterKey: 'Detailing' },
  { id: 'detailing', name: 'Detailing', icon: <Sparkles className="h-5 w-5" />, count: 167, filterKey: 'Detailing' },
  { id: 'ceramic-coating', name: 'Ceramic Coating', icon: <Shield className="h-5 w-5" />, count: 78, filterKey: 'Detailing' },
  { id: 'ppf', name: 'PPF Installation', icon: <Shield className="h-5 w-5" />, count: 45, filterKey: 'Detailing' },
  { id: 'tire-shops', name: 'Tire Shops', icon: <Disc3 className="h-5 w-5" />, count: 198, filterKey: 'Tires' },
  { id: 'battery', name: 'Battery Replacement', icon: <Battery className="h-5 w-5" />, count: 112, filterKey: 'Electrical' },
  { id: 'inspection', name: 'Vehicle Inspection', icon: <ClipboardCheck className="h-5 w-5" />, count: 67, filterKey: 'Inspection' },
  { id: 'recovery', name: 'Car Recovery', icon: <Truck className="h-5 w-5" />, count: 53, filterKey: 'Recovery' },
  { id: 'towing', name: 'Towing', icon: <Truck className="h-5 w-5" />, count: 89, filterKey: 'Recovery' },
  { id: 'car-rental', name: 'Car Rental', icon: <Car className="h-5 w-5" />, count: 176, filterKey: 'Rental' },
  { id: 'chauffeur', name: 'Chauffeur Services', icon: <UserCheck className="h-5 w-5" />, count: 62, filterKey: 'Rental' },
  { id: 'spare-parts', name: 'Spare Parts', icon: <Cog className="h-5 w-5" />, count: 321, filterKey: 'Repair' },
  { id: 'accessories', name: 'Auto Accessories', icon: <Sparkles className="h-5 w-5" />, count: 287, filterKey: 'Repair' },
  { id: 'car-audio', name: 'Car Audio', icon: <Volume2 className="h-5 w-5" />, count: 94, filterKey: 'Electrical' },
  { id: 'tracking', name: 'Vehicle Tracking', icon: <Navigation className="h-5 w-5" />, count: 41, filterKey: 'Electrical' },
  { id: 'insurance', name: 'Insurance', icon: <Shield className="h-5 w-5" />, count: 128, filterKey: 'Insurance' },
  { id: 'financing', name: 'Financing', icon: <CreditCard className="h-5 w-5" />, count: 85, filterKey: 'Financing' },
  { id: 'registration', name: 'Registration Assistance', icon: <FileText className="h-5 w-5" />, count: 56, filterKey: 'Inspection' },
];

const filterChips = [
  'All', 'Repair', 'Maintenance', 'Detailing', 'Tires',
  'Electrical', 'Rental', 'Inspection', 'Recovery', 'Financing', 'Insurance',
];

const serviceProviders: ServiceProvider[] = [
  {
    id: 'sp1',
    name: 'AutoElite Workshop',
    category: 'Car Repair',
    rating: 4.9,
    reviewCount: 324,
    isVerified: true,
    isFeatured: true,
    image: '/vehicles/toyota-corolla-2024-1.webp',
    location: 'DHA Phase 6, Lahore',
    workingHours: 'Mon-Sat: 9:00 AM - 8:00 PM',
    startingPrice: 1500,
    priceRange: 'PKR 1,500 - 25,000',
    description: 'Premium auto repair facility with certified technicians and state-of-the-art diagnostic equipment.',
    gallery: ['/vehicles/toyota-corolla-2024-1.webp', '/vehicles/honda-civic-2023-1.webp'],
  },
  {
    id: 'sp2',
    name: 'GlossPro Detailing Studio',
    category: 'Detailing',
    rating: 4.8,
    reviewCount: 218,
    isVerified: true,
    isFeatured: true,
    image: '/vehicles/mercedes-benz-c300-2023-1.webp',
    location: 'Gulberg III, Lahore',
    workingHours: 'Mon-Sun: 10:00 AM - 7:00 PM',
    startingPrice: 5000,
    priceRange: 'PKR 5,000 - 85,000',
    description: 'Award-winning car detailing studio specializing in ceramic coating, PPF, and paint correction.',
    gallery: ['/vehicles/mercedes-benz-c300-2023-1.webp'],
  },
  {
    id: 'sp3',
    name: 'QuickFix Mechanics',
    category: 'Mechanics',
    rating: 4.7,
    reviewCount: 456,
    isVerified: true,
    isFeatured: true,
    image: '/vehicles/bmw-3-series-2023-1.webp',
    location: 'F-10 Markaz, Islamabad',
    workingHours: 'Mon-Sat: 8:00 AM - 10:00 PM',
    startingPrice: 800,
    priceRange: 'PKR 800 - 15,000',
    description: 'Fast and reliable mechanical services with transparent pricing and same-day completion guarantee.',
    gallery: ['/vehicles/bmw-3-series-2023-1.webp'],
  },
  {
    id: 'sp4',
    name: 'ShieldAuto Paint Protection',
    category: 'PPF Installation',
    rating: 4.9,
    reviewCount: 167,
    isVerified: true,
    isFeatured: true,
    image: '/vehicles/hyundai-tucson-2024-1.webp',
    location: 'Clifton Block 5, Karachi',
    workingHours: 'Mon-Sat: 9:00 AM - 6:00 PM',
    startingPrice: 25000,
    priceRange: 'PKR 25,000 - 150,000',
    description: 'Certified XPEL and SunTek PPF installer. Full body wrap and partial coverage options available.',
    gallery: ['/vehicles/hyundai-tucson-2024-1.webp'],
  },
  {
    id: 'sp5',
    name: 'TireHub Express',
    category: 'Tire Shops',
    rating: 4.6,
    reviewCount: 589,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/suzuki-alto-2023-1.webp',
    location: 'Saddar, Rawalpindi',
    workingHours: 'Mon-Sun: 8:00 AM - 9:00 PM',
    startingPrice: 4500,
    priceRange: 'PKR 4,500 - 45,000',
    description: 'All major tire brands. Wheel alignment, balancing, and nitrogen filling available.',
    gallery: ['/vehicles/suzuki-alto-2023-1.webp'],
  },
  {
    id: 'sp6',
    name: 'ProWash Auto Spa',
    category: 'Car Wash',
    rating: 4.5,
    reviewCount: 723,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/kia-sportage-2024-1.webp',
    location: 'Bahria Town, Lahore',
    workingHours: 'Mon-Sun: 7:00 AM - 10:00 PM',
    startingPrice: 500,
    priceRange: 'PKR 500 - 8,000',
    description: 'Eco-friendly car wash with steam cleaning, interior detailing, and engine bay wash.',
    gallery: ['/vehicles/kia-sportage-2024-1.webp'],
  },
  {
    id: 'sp7',
    name: 'BatteryMax Center',
    category: 'Battery Replacement',
    rating: 4.7,
    reviewCount: 312,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/toyota-yaris-2023-1.webp',
    location: 'Blue Area, Islamabad',
    workingHours: 'Mon-Sat: 9:00 AM - 8:00 PM',
    startingPrice: 8500,
    priceRange: 'PKR 8,500 - 35,000',
    description: 'All battery brands with free installation, testing, and old battery disposal. Warranty included.',
    gallery: ['/vehicles/toyota-yaris-2023-1.webp'],
  },
  {
    id: 'sp8',
    name: 'SoundWave Audio',
    category: 'Car Audio',
    rating: 4.8,
    reviewCount: 198,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/honda-civic-turbo-2024-1.webp',
    location: 'Tariq Road, Karachi',
    workingHours: 'Mon-Sat: 11:00 AM - 9:00 PM',
    startingPrice: 12000,
    priceRange: 'PKR 12,000 - 250,000',
    description: 'Premium car audio installation. Speakers, subwoofers, amplifiers, and head units from top brands.',
    gallery: ['/vehicles/honda-civic-turbo-2024-1.webp'],
  },
  {
    id: 'sp9',
    name: 'TrackSecure GPS',
    category: 'Vehicle Tracking',
    rating: 4.6,
    reviewCount: 145,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/toyota-fortuner-2024-1.webp',
    location: 'Model Town, Lahore',
    workingHours: 'Mon-Sat: 9:00 AM - 6:00 PM',
    startingPrice: 15000,
    priceRange: 'PKR 15,000 - 45,000',
    description: 'Real-time GPS tracking with mobile app, geo-fencing, engine cut-off, and 24/7 monitoring.',
    gallery: ['/vehicles/toyota-fortuner-2024-1.webp'],
  },
  {
    id: 'sp10',
    name: 'InsureRight Auto',
    category: 'Insurance',
    rating: 4.5,
    reviewCount: 267,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/mercedes-benz-e200-2023-1.webp',
    location: 'Jinnah Avenue, Islamabad',
    workingHours: 'Mon-Sat: 9:00 AM - 5:00 PM',
    startingPrice: 15000,
    priceRange: 'PKR 15,000 - 120,000/year',
    description: 'Compare and buy auto insurance from 15+ companies. Comprehensive, third-party, and specialty plans.',
    gallery: ['/vehicles/mercedes-benz-e200-2023-1.webp'],
  },
  {
    id: 'sp11',
    name: 'FinanceDrive Auto Loans',
    category: 'Financing',
    rating: 4.4,
    reviewCount: 189,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/audi-a4-2023-1.webp',
    location: 'MM Alam Road, Lahore',
    workingHours: 'Mon-Sat: 10:00 AM - 6:00 PM',
    startingPrice: 0,
    priceRange: '3.5% - 18% APR',
    description: 'Hassle-free auto financing with instant approval. Bank partnerships for lowest interest rates.',
    gallery: ['/vehicles/audi-a4-2023-1.webp'],
  },
  {
    id: 'sp12',
    name: 'RecoveryPlus 24/7',
    category: 'Car Recovery',
    rating: 4.7,
    reviewCount: 402,
    isVerified: true,
    isFeatured: false,
    image: '/vehicles/suzuki-jimny-2024-1.webp',
    location: 'All Major Cities',
    workingHours: '24/7 Emergency Service',
    startingPrice: 3000,
    priceRange: 'PKR 3,000 - 20,000',
    description: 'Nationwide car recovery and towing service. Flatbed and wheel-lift available. Average ETA 25 mins.',
    gallery: ['/vehicles/suzuki-jimny-2024-1.webp'],
  },
];

const demoVehicles = [
  'Toyota Corolla 2024 - ABC-1234',
  'Honda Civic 2023 - XYZ-5678',
  'Suzuki Alto 2024 - LHR-9012',
  'BMW 3 Series 2023 - ISB-3456',
];

const timeSlots = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM',
];

function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

// ─── Star Rating Component ───────────────────────────────────────────
function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
            i < Math.floor(rating)
              ? 'fill-accent text-accent'
              : 'fill-muted text-muted'
          )}
        />
      ))}
    </div>
  );
}

// ─── Booking Dialog Component ────────────────────────────────────────
function BookingDialog({
  provider,
  open,
  onOpenChange,
}: {
  provider: ServiceProvider;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [notes, setNotes] = useState('');

  const handleConfirm = () => {
    if (!date || !time || !vehicle) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success(`Booking confirmed at ${provider.name}!`);
    onOpenChange(false);
    setDate(undefined);
    setTime('');
    setVehicle('');
    setNotes('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong sm:max-w-lg border-border/30">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Book Service
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="glass-card rounded-lg p-3 flex items-center gap-3">
            <div className="h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
              <img src={provider.image} alt={provider.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{provider.name}</p>
              <p className="text-xs text-muted-foreground">{provider.category}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Select Date <span className="text-destructive">*</span>
            </Label>
            <div className="glass-card rounded-lg p-2">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date()}
                className="mx-auto"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Select Time Slot <span className="text-destructive">*</span>
            </Label>
            <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setTime(slot)}
                  className={cn(
                    'text-xs py-2 px-2 rounded-md border transition-all duration-200',
                    time === slot
                      ? 'gradient-blue border-transparent text-white glow-blue'
                      : 'glass-card border-border/30 hover:border-primary/50 text-muted-foreground hover:text-foreground'
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Select Vehicle <span className="text-destructive">*</span>
            </Label>
            <Select value={vehicle} onValueChange={setVehicle}>
              <SelectTrigger className="glass-card border-border/30">
                <SelectValue placeholder="Choose your vehicle" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {demoVehicles.map((v) => (
                  <SelectItem key={v} value={v}>
                    <div className="flex items-center gap-2">
                      <Car className="h-3.5 w-3.5 text-primary" />
                      {v}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Additional Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe the issue or service needed..."
              className="glass-card border-border/30 min-h-[80px] resize-none text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-xs text-muted-foreground">Starting from</p>
              <p className="text-lg font-bold gradient-text">{formatPKR(provider.startingPrice)}</p>
            </div>
            <Button onClick={handleConfirm} className="gradient-blue text-white hover:opacity-90 px-6">
              Confirm Booking
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ─────────────────────────────────────────────────
export default function ServicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [bookingProvider, setBookingProvider] = useState<ServiceProvider | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const featuredProviders = useMemo(
    () => serviceProviders.filter((p) => p.isFeatured),
    []
  );

  const filteredProviders = useMemo(() => {
    return serviceProviders.filter((provider) => {
      const matchesSearch =
        !searchQuery ||
        provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.location.toLowerCase().includes(searchQuery.toLowerCase());

      const filterMatch =
        activeFilter === 'All' ||
        categories
          .filter((c) => c.filterKey === activeFilter)
          .some((c) => provider.category === c.name) ||
        (activeFilter === 'Repair' && ['Car Repair', 'Mechanics', 'Denting & Painting', 'Spare Parts', 'Auto Accessories'].includes(provider.category)) ||
        (activeFilter === 'Maintenance' && ['Oil Change'].includes(provider.category)) ||
        (activeFilter === 'Detailing' && ['Detailing', 'Car Wash', 'Ceramic Coating', 'PPF Installation'].includes(provider.category)) ||
        (activeFilter === 'Tires' && ['Tire Shops'].includes(provider.category)) ||
        (activeFilter === 'Electrical' && ['Battery Replacement', 'Car Audio', 'Vehicle Tracking'].includes(provider.category)) ||
        (activeFilter === 'Rental' && ['Car Rental', 'Chauffeur Services'].includes(provider.category)) ||
        (activeFilter === 'Inspection' && ['Vehicle Inspection', 'Registration Assistance'].includes(provider.category)) ||
        (activeFilter === 'Recovery' && ['Car Recovery', 'Towing'].includes(provider.category)) ||
        (activeFilter === 'Insurance' && ['Insurance'].includes(provider.category)) ||
        (activeFilter === 'Financing' && ['Financing'].includes(provider.category));

      return matchesSearch && filterMatch && !provider.isFeatured;
    });
  }, [searchQuery, activeFilter]);

  const filteredCategories = useMemo(() => {
    if (activeFilter === 'All') return categories;
    return categories.filter((c) => c.filterKey === activeFilter);
  }, [activeFilter]);

  const handleBookService = (provider: ServiceProvider) => {
    setBookingProvider(provider);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen">
      {/* ── Hero / Header ── */}
      <section className="relative pt-8 pb-6 px-4">
        <div className="absolute inset-0 gradient-dark opacity-80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_oklch(0.40_0.15_250_/_0.15),transparent_60%)]" />
        <div className="relative container mx-auto max-w-6xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
              <span className="gradient-text">Automotive Services</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
              Find trusted service providers for repair, maintenance, detailing, and everything your vehicle needs.
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services, businesses, or locations..."
                className="pl-12 pr-4 h-12 glass-card border-border/30 text-base bg-transparent placeholder:text-muted-foreground/60 focus:ring-primary/30"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-2 justify-center flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-muted-foreground"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-1" />
              Filters
            </Button>
            <div className={cn(
              'flex gap-2 flex-wrap justify-center transition-all duration-300',
              showFilters ? 'flex' : 'max-lg:hidden'
            )}>
              {filterChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => setActiveFilter(chip)}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border',
                    activeFilter === chip
                      ? 'gradient-blue text-white border-transparent shadow-lg glow-blue'
                      : 'glass-card text-muted-foreground border-border/20 hover:text-foreground hover:border-primary/30'
                  )}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Service Categories Grid ── */}
      <section className="py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold text-foreground">
              Service Categories
            </h2>
            <span className="text-xs text-muted-foreground">
              {categories.reduce((s, c) => s + c.count, 0).toLocaleString()} providers
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveFilter(activeFilter === cat.filterKey ? 'All' : cat.filterKey)}
                className={cn(
                  'glass-card rounded-xl p-4 flex flex-col items-center gap-2.5 transition-all duration-300 hover:scale-[1.03] group text-center',
                  activeFilter === cat.filterKey && 'ring-1 ring-primary/50 glow-blue'
                )}
              >
                <div className={cn(
                  'h-11 w-11 rounded-lg flex items-center justify-center transition-all duration-200',
                  activeFilter === cat.filterKey
                    ? 'gradient-blue text-white'
                    : 'bg-primary/10 text-primary group-hover:bg-primary/20'
                )}>
                  {cat.icon}
                </div>
                <span className="text-xs font-medium text-foreground leading-tight">{cat.name}</span>
                <Badge
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary/80 hover:bg-primary/15"
                >
                  {cat.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Services ── */}
      <section className="py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-foreground">Featured Services</h2>
              <Badge className="gradient-gold text-accent-foreground text-xs border-0">
                <Sparkles className="h-3 w-3 mr-1" />
                Top Rated
              </Badge>
            </div>
            <button
              onClick={() => setActiveFilter('All')}
              className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
            >
              View All <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProviders.map((provider) => (
              <div
                key={provider.id}
                className="glass-card rounded-xl overflow-hidden vehicle-card-hover group"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={provider.image}
                    alt={provider.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {provider.isVerified && (
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1 glass rounded-full px-2 py-0.5">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      <span className="text-[10px] font-medium text-white">Verified</span>
                    </div>
                  )}
                  <div className="absolute bottom-2.5 left-2.5">
                    <Badge className="gradient-gold text-accent-foreground text-[10px] border-0">
                      Featured
                    </Badge>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-sm text-foreground truncate">{provider.name}</h3>
                    <p className="text-xs text-muted-foreground">{provider.category}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <StarRating rating={provider.rating} />
                    <span className="text-xs font-medium text-accent">{provider.rating}</span>
                    <span className="text-xs text-muted-foreground">({provider.reviewCount})</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{provider.location}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{provider.workingHours}</span>
                  </div>

                  <div className="pt-1 border-t border-border/20">
                    <p className="text-xs text-muted-foreground mb-0.5">Starting from</p>
                    <p className="text-base font-bold gradient-text">{formatPKR(provider.startingPrice)}</p>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      className="flex-1 gradient-blue text-white hover:opacity-90 h-8 text-xs"
                      onClick={() => handleBookService(provider)}
                    >
                      Book Now
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-border/30 h-8 text-xs text-muted-foreground hover:text-foreground"
                    >
                      View Profile
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── All Service Providers ── */}
      <section className="py-8 px-4 pb-16">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold text-foreground">
              All Service Providers
              {activeFilter !== 'All' && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  in {activeFilter}
                </span>
              )}
            </h2>
            <span className="text-xs text-muted-foreground">
              {filteredProviders.length} providers found
            </span>
          </div>

          {filteredProviders.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No services found</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Try adjusting your search or filter criteria
              </p>
              <Button
                variant="outline"
                className="mt-4 border-border/30"
                onClick={() => { setSearchQuery(''); setActiveFilter('All'); }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProviders.map((provider) => (
                <div
                  key={provider.id}
                  className="glass-card rounded-xl overflow-hidden vehicle-card-hover group"
                >
                  <div className="flex gap-4 p-4">
                    <div className="h-24 w-28 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      <img
                        src={provider.image}
                        alt={provider.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start gap-1.5">
                        <h3 className="font-semibold text-sm text-foreground truncate flex-1">{provider.name}</h3>
                        {provider.isVerified && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-accent flex-shrink-0 mt-0.5" />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StarRating rating={provider.rating} />
                        <span className="text-xs font-medium text-accent">{provider.rating}</span>
                        <span className="text-xs text-muted-foreground">({provider.reviewCount})</span>
                      </div>
                      <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary/80 hover:bg-primary/15">
                        {provider.category}
                      </Badge>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{provider.workingHours}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{provider.location}</span>
                    </div>

                    <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed">
                      {provider.description}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-border/20">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Starting from</p>
                        <p className="text-sm font-bold gradient-text">{formatPKR(provider.startingPrice)}</p>
                      </div>
                      <Button
                        size="sm"
                        className="gradient-blue text-white hover:opacity-90 h-8 text-xs px-4"
                        onClick={() => handleBookService(provider)}
                      >
                        Book Service
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Booking Dialog ── */}
      {bookingProvider && (
        <BookingDialog
          provider={bookingProvider}
          open={bookingOpen}
          onOpenChange={setBookingOpen}
        />
      )}
    </div>
  );
}