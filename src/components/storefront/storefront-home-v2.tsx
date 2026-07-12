'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Car,
  Star,
  Users,
  Building2,
  Award,
  Search,
  ChevronRight,
  Heart,
  Fuel,
  Gauge,
  Cog,
  Shield,
  Phone,
  Mail,
  Send,
  ArrowRight,
  Clock,
  MapPin,
  Zap,
  Crown,
  Truck,
  FileText,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Calendar,
  Headphones,
  CreditCard,
  ChevronLeft,
  Wrench,
  PaintBucket,
  ShieldCheck,
  BatteryCharging,
  Globe,
  PackageCheck,
  CircleDollarSign,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  RotateCcw,
  CalendarClock,
  Banknote,
} from 'lucide-react';

// ─── Helpers ───────────────────────────────────────────────────────────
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

// ─── Categories Data ──────────────────────────────────────────────────
const categories = [
  { label: 'New Cars', icon: Sparkles, category: 'new', count: 85 },
  { label: 'Used Cars', icon: Car, category: 'used', count: 210 },
  { label: 'Certified', icon: CheckCircle2, category: 'certified', count: 45 },
  { label: 'Luxury', icon: Crown, category: 'luxury', count: 38 },
  { label: 'SUVs', icon: Truck, category: 'suv', count: 62 },
  { label: 'Sedans', icon: Car, category: 'sedan', count: 95 },
  { label: 'Hatchbacks', icon: Car, category: 'hatchback', count: 48 },
  { label: 'Hybrid', icon: Zap, category: 'hybrid', count: 22 },
  { label: 'Electric', icon: BatteryCharging, category: 'electric', count: 15 },
  { label: 'Commercial', icon: Truck, category: 'commercial', count: 30 },
  { label: 'Imported', icon: Globe, category: 'imported', count: 42 },
  { label: 'Export', icon: TrendingUp, category: 'export', count: 18 },
];

// ─── Service Categories ──────────────────────────────────────────────
const serviceCategories = [
  { label: 'Car Wash & Detailing', icon: Sparkles, count: 120 },
  { label: 'Repair & Maintenance', icon: Wrench, count: 95 },
  { label: 'Body & Paint', icon: PaintBucket, count: 48 },
  { label: 'Inspection Services', icon: ShieldCheck, count: 35 },
  { label: 'Towing & Recovery', icon: Truck, count: 22 },
  { label: 'Insurance Services', icon: Shield, count: 18 },
];

// ─── Why Choose Us ───────────────────────────────────────────────────
const whyChooseUs = [
  {
    icon: Building2,
    title: 'Trusted Dealers',
    description: 'Verified and approved dealers with proven track records and transparent business practices.',
  },
  {
    icon: CheckCircle2,
    title: 'Verified Vehicles',
    description: 'Every vehicle undergoes a comprehensive 150-point inspection before listing on our platform.',
  },
  {
    icon: CreditCard,
    title: 'Secure Payments',
    description: 'End-to-end encrypted transactions with escrow protection for your peace of mind.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Round-the-clock customer support team ready to assist you with any queries.',
  },
];

// ─── Sub Components ──────────────────────────────────────────────────

function FeaturedVehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { navigate } = useNavigationStore();
  const images = parseImages(vehicle.images);
  const img = images[0] || '/placeholder-car.png';

  return (
    <div
      className="glass-card rounded-xl overflow-hidden cursor-pointer group flex-shrink-0 w-[280px] sm:w-[320px] hover:-translate-y-1 transition-all duration-300"
      onClick={() => navigate('vehicle-detail', { id: vehicle.id })}
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={img}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {vehicle.isFeatured && (
            <Badge className="gradient-text-gold border border-yellow-500/40 bg-yellow-500/20 backdrop-blur-sm text-[11px] font-semibold">
              ★ Featured
            </Badge>
          )}
          <Badge className="bg-white/15 backdrop-blur-sm border border-white/20 text-white text-[11px] capitalize">
            {vehicle.condition}
          </Badge>
        </div>

        {/* Heart */}
        <button
          className="absolute top-3 right-3 w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            toast.info('Added to wishlist');
          }}
        >
          <Heart className="w-4 h-4 text-white/80 hover:text-red-400 transition-colors" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-sm text-foreground/95 line-clamp-1">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </h3>
        {vehicle.variant && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{vehicle.variant}</p>
        )}
        <p className="text-lg font-bold gradient-text mt-2">{formatPKR(vehicle.price)}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-xs text-muted-foreground">
          {vehicle.mileage && (
            <span className="flex items-center gap-1">
              <Gauge className="w-3 h-3" />
              {vehicle.mileage.toLocaleString()} km
            </span>
          )}
          <span className="flex items-center gap-1">
            <Fuel className="w-3 h-3" />
            {vehicle.fuelType}
          </span>
          <span className="flex items-center gap-1">
            <Cog className="w-3 h-3" />
            {vehicle.transmission}
          </span>
        </div>

        <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3" />
          <span>Lahore, Pakistan</span>
        </div>
      </div>
    </div>
  );
}

function RentalVehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { navigate } = useNavigationStore();
  const images = parseImages(vehicle.images);
  const img = images[0] || '/placeholder-car.png';

  return (
    <div
      className="glass-card rounded-xl overflow-hidden cursor-pointer group hover:-translate-y-1 transition-all duration-300"
      onClick={() => navigate('vehicle-detail', { id: vehicle.id })}
    >
      <div className="relative h-40 overflow-hidden">
        <img
          src={img}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <Badge className="absolute bottom-3 left-3 gradient-blue text-white border-0 text-[11px] font-medium">
          Available for Rent
        </Badge>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm text-foreground/95">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </h3>
        <div className="flex items-center gap-3 mt-2">
          {vehicle.rentalPriceDaily && (
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Daily</p>
              <p className="text-sm font-bold gradient-text">{formatPKR(vehicle.rentalPriceDaily)}</p>
            </div>
          )}
          {vehicle.rentalPriceWeekly && (
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Weekly</p>
              <p className="text-sm font-bold gradient-text">{formatPKR(vehicle.rentalPriceWeekly)}</p>
            </div>
          )}
          {vehicle.rentalPriceMonthly && (
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Monthly</p>
              <p className="text-sm font-bold gradient-text">{formatPKR(vehicle.rentalPriceMonthly)}</p>
            </div>
          )}
        </div>
        <Button
          size="sm"
          className="w-full mt-3 gradient-blue text-white border-0 hover:opacity-90 transition-opacity text-xs"
          onClick={(e) => {
            e.stopPropagation();
            navigate('rentals');
          }}
        >
          Book Now
        </Button>
      </div>
    </div>
  );
}

function ServiceCategoryCard({
  service,
}: {
  service: { label: string; icon: React.ElementType; count: number };
}) {
  const { navigate } = useNavigationStore();
  const Icon = service.icon;
  return (
    <button
      className="glass-card rounded-xl p-4 sm:p-5 text-center hover:-translate-y-1 transition-all duration-300 group w-full"
      onClick={() => navigate('services')}
    >
      <div className="w-12 h-12 mx-auto rounded-full gradient-blue flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <Icon className="w-5 h-5 text-white" />
      </div>
      <h3 className="text-sm font-semibold text-foreground/90">{service.label}</h3>
      <p className="text-xs text-muted-foreground mt-1">{service.count} providers</p>
    </button>
  );
}

// ─── Main Component ──────────────────────────────────────────────────
export default function StorefrontHomeV2() {
  const { navigate } = useNavigationStore();
  const { isAuthenticated } = useAuthStore();

  // Data states
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [rentalVehicles, setRentalVehicles] = useState<Vehicle[]>([]);

  // Loading states
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingRentals, setLoadingRentals] = useState(true);

  // Search form
  const [searchMake, setSearchMake] = useState('');
  const [searchModel, setSearchModel] = useState('');
  const [searchPrice, setSearchPrice] = useState('');

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  // Carousel refs
  const featuredRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  // Fetch functions
  const fetchFeatured = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?isFeatured=true&limit=8');
      const json = await res.json();
      if (json.success) setFeaturedVehicles(json.data.vehicles || json.data || []);
    } catch {
      /* silent */
    } finally {
      setLoadingFeatured(false);
    }
  }, []);

  const fetchRentals = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?isRentalAvailable=true&limit=4');
      const json = await res.json();
      if (json.success) setRentalVehicles(json.data.vehicles || json.data || []);
    } catch {
      /* silent */
    } finally {
      setLoadingRentals(false);
    }
  }, []);

  useEffect(() => {
    fetchFeatured();
    fetchRentals();
  }, [fetchFeatured, fetchRentals]);

  const handleSearch = () => {
    const params: Record<string, string> = {};
    if (searchMake) params.make = searchMake;
    if (searchModel) params.model = searchModel;
    if (searchPrice) params.maxPrice = searchPrice;
    navigate('vehicle-listing', params);
  };

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = 340;
      ref.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleNewsletter = async () => {
    if (!newsletterEmail) {
      toast.error('Please enter your email');
      return;
    }
    setNewsletterLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));
    toast.success('Subscribed successfully!');
    setNewsletterEmail('');
    setNewsletterLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ─── HERO SECTION ─── */}
      <section className="relative gradient-dark overflow-hidden">
        {/* Blue glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-12">
          {/* Headline */}
          <div className="text-center mb-10">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Find Your{' '}
              <span className="gradient-text">Perfect Vehicle</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mt-4 max-w-2xl mx-auto">
              Pakistan&apos;s Premier Automotive Marketplace
            </p>
          </div>

          {/* Search Bar */}
          <div className="glass-strong rounded-2xl p-3 sm:p-4 max-w-4xl mx-auto glow-blue">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Make (e.g. Toyota, Honda)"
                  value={searchMake}
                  onChange={(e) => setSearchMake(e.target.value)}
                  className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground/60 h-11 rounded-xl"
                />
              </div>
              <div className="flex-1">
                <Input
                  placeholder="Model (e.g. Corolla, Civic)"
                  value={searchModel}
                  onChange={(e) => setSearchModel(e.target.value)}
                  className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground/60 h-11 rounded-xl"
                />
              </div>
              <div className="sm:w-44">
                <Select value={searchPrice} onValueChange={setSearchPrice}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-foreground h-11 rounded-xl">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2000000">Under 20 Lac</SelectItem>
                    <SelectItem value="5000000">Under 50 Lac</SelectItem>
                    <SelectItem value="10000000">Under 1 Crore</SelectItem>
                    <SelectItem value="20000000">Under 2 Crore</SelectItem>
                    <SelectItem value="50000000">Under 5 Crore</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleSearch}
                className="gradient-blue text-white border-0 h-11 rounded-xl px-6 hover:opacity-90 transition-opacity"
              >
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <Button
              onClick={() => navigate('vehicle-listing')}
              className="gradient-blue text-white border-0 rounded-xl px-8 h-11 hover:opacity-90 transition-opacity font-medium"
            >
              <Car className="w-4 h-4 mr-2" />
              Browse Vehicles
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (!isAuthenticated) {
                  toast.info('Please sign in to sell your car');
                } else {
                  navigate('vehicle-sell');
                }
              }}
              className="rounded-xl px-8 h-11 border-white/20 text-foreground/90 hover:bg-white/5 hover:text-foreground font-medium"
            >
              <CircleDollarSign className="w-4 h-4 mr-2" />
              Sell Your Car
            </Button>
          </div>

          {/* Stats Bar */}
          <div className="mt-10 glass rounded-xl py-4 px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm">
              <span className="text-muted-foreground">
                <span className="text-foreground font-bold gradient-text">15,000+</span> Vehicles
              </span>
              <Separator orientation="vertical" className="h-4 bg-white/10 hidden sm:block" />
              <span className="text-muted-foreground">
                <span className="text-foreground font-bold gradient-text">2,500+</span> Dealers
              </span>
              <Separator orientation="vertical" className="h-4 bg-white/10 hidden sm:block" />
              <span className="text-muted-foreground">
                <span className="text-foreground font-bold gradient-text">50,000+</span> Happy Customers
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES (Horizontal Scroll) ─── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              Browse by <span className="gradient-text">Category</span>
            </h2>
            <button
              onClick={() => scrollCarousel(categoriesRef, 'right')}
              className="hidden sm:flex w-9 h-9 rounded-full glass items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <button
              onClick={() => scrollCarousel(categoriesRef, 'left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full glass-strong items-center justify-center hover:bg-white/10 transition-colors hidden sm:flex"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={categoriesRef}
              className="flex gap-3 overflow-x-auto pb-2 scrollbar-none"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.category}
                    onClick={() =>
                      navigate('vehicle-listing', { category: cat.category })
                    }
                    className="glass-card rounded-xl p-3 sm:p-4 flex flex-col items-center gap-2 min-w-[100px] sm:min-w-[110px] flex-shrink-0 hover:-translate-y-1 transition-all duration-300 group"
                  >
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full gradient-blue-silver flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-foreground/90 text-center leading-tight">
                      {cat.label}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[10px] bg-white/5 text-muted-foreground border-0 h-5"
                    >
                      {cat.count}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURED VEHICLES CAROUSEL ─── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              <span className="gradient-text">Featured</span> Vehicles
            </h2>
            <button
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
              onClick={() => navigate('vehicle-listing', { isFeatured: 'true' })}
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {loadingFeatured ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-[360px] w-[320px] rounded-xl flex-shrink-0 bg-white/5"
                />
              ))}
            </div>
          ) : featuredVehicles.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <Car className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">No featured vehicles at the moment</p>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => scrollCarousel(featuredRef, 'left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full glass-strong items-center justify-center hover:bg-white/10 transition-colors hidden lg:flex"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div
                ref={featuredRef}
                className="flex gap-4 overflow-x-auto pb-2 lg:px-6"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {featuredVehicles.map((v) => (
                  <FeaturedVehicleCard key={v.id} vehicle={v} />
                ))}
              </div>

              <button
                onClick={() => scrollCarousel(featuredRef, 'right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full glass-strong items-center justify-center hover:bg-white/10 transition-colors hidden lg:flex"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ─── RENTAL OFFERS ─── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              Rental <span className="gradient-text">Offers</span>
            </h2>
            <button
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
              onClick={() => navigate('rentals')}
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {loadingRentals ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[320px] rounded-xl bg-white/5" />
              ))}
            </div>
          ) : rentalVehicles.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <CalendarClock className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">No rental vehicles available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {rentalVehicles.slice(0, 4).map((v) => (
                <RentalVehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── SERVICES MARKETPLACE PREVIEW ─── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              Automotive <span className="gradient-text">Services</span>
            </h2>
            <button
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
              onClick={() => navigate('services')}
            >
              Explore All Services <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {serviceCategories.map((service) => (
              <ServiceCategoryCard key={service.label} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY CHOOSE US ─── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Why Choose <span className="gradient-text">Friends Motor</span>
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
              Pakistan&apos;s most trusted automotive platform with thousands of happy customers
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {whyChooseUs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="glass-card rounded-xl p-5 sm:p-6 text-center hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="w-14 h-14 mx-auto rounded-full gradient-blue flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-foreground/95">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FOOTER AREA ─── */}
      <footer className="border-t border-border/50 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Newsletter */}
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="text-lg font-bold gradient-text mb-3">Friends Motor</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Pakistan&apos;s premier automotive marketplace. Buy, sell, and rent vehicles with
                confidence.
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="Your email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground/60 h-10 rounded-lg text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleNewsletter()}
                />
                <Button
                  size="sm"
                  onClick={handleNewsletter}
                  disabled={newsletterLoading}
                  className="gradient-blue text-white border-0 h-10 rounded-lg px-4 hover:opacity-90 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-sm text-foreground/90 mb-3 uppercase tracking-wider">
                Quick Links
              </h4>
              <ul className="space-y-2">
                {[
                  { label: 'Browse Vehicles', view: 'vehicle-listing' },
                  { label: 'Sell Your Car', view: 'vehicle-sell' },
                  { label: 'Rent a Car', view: 'rentals' },
                  { label: 'Auto Services', view: 'services' },
                  { label: 'My Dashboard', view: 'customer-dashboard' },
                ].map((link) => (
                  <li key={link.view}>
                    <button
                      onClick={() => navigate(link.view as any)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Makes */}
            <div>
              <h4 className="font-semibold text-sm text-foreground/90 mb-3 uppercase tracking-wider">
                Popular Makes
              </h4>
              <ul className="space-y-2">
                {['Toyota', 'Honda', 'Suzuki', 'Hyundai', 'Kia', 'Mercedes-Benz'].map((make) => (
                  <li key={make}>
                    <button
                      onClick={() => navigate('vehicle-listing', { make })}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {make}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Links */}
            <div>
              <h4 className="font-semibold text-sm text-foreground/90 mb-3 uppercase tracking-wider">
                Follow Us
              </h4>
              <div className="flex gap-2">
                {[
                  { icon: Facebook, label: 'Facebook' },
                  { icon: Twitter, label: 'Twitter' },
                  { icon: Instagram, label: 'Instagram' },
                  { icon: Youtube, label: 'YouTube' },
                ].map((social) => {
                  const SocialIcon = social.icon;
                  return (
                    <button
                      key={social.label}
                      aria-label={social.label}
                      className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-colors"
                    >
                      <SocialIcon className="w-4 h-4 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>+92 300 1234567</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <span>info@friendsmotor.pk</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>Lahore, Pakistan</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <Separator className="my-8 bg-border/50" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>© 2024 Friends Motor. All rights reserved.</p>
            <div className="flex gap-4">
              <button className="hover:text-foreground transition-colors">Privacy Policy</button>
              <button className="hover:text-foreground transition-colors">Terms of Service</button>
              <button className="hover:text-foreground transition-colors">Cookie Policy</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}