'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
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
  DollarSign,
  TrendingUp,
  Trophy,
  CheckCircle2,
  Sparkles,
  Calendar,
  Truck,
  FileText,
  MessageSquare,
  ChevronLeft,
} from 'lucide-react';

// ─── Helpers ───────────────────────────────────────────────────────────
function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseImages(images?: string | string[]): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch { return []; }
}

function VehicleCard({ vehicle, compact = false }: { vehicle: Vehicle; compact?: boolean }) {
  const { navigate } = useNavigationStore();
  const images = parseImages(vehicle.images);
  const img = images[0] || '/placeholder-car.png';

  return (
    <Card
      className="vehicle-card-hover cursor-pointer overflow-hidden border border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
      onClick={() => navigate('vehicle-detail', { id: vehicle.id })}
    >
      <div className={cn('relative overflow-hidden bg-muted', compact ? 'h-40' : 'h-48')}>
        <img src={img} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {vehicle.isFeatured && (
          <Badge className="absolute top-2 left-2 bg-amber-500 text-white text-xs">Featured</Badge>
        )}
        <button
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
          onClick={(e) => { e.stopPropagation(); toast.info('Added to wishlist'); }}
        >
          <Heart className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <CardContent className={cn('p-3', compact && 'p-2')}>
        <h3 className="font-semibold text-sm line-clamp-1">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
        {vehicle.variant && <p className="text-xs text-muted-foreground truncate">{vehicle.variant}</p>}
        <p className="text-primary font-bold text-sm mt-1">{formatPKR(vehicle.price)}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {vehicle.mileage && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Gauge className="w-3 h-3" />{vehicle.mileage.toLocaleString()} km</span>
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Fuel className="w-3 h-3" />{vehicle.fuelType}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Cog className="w-3 h-3" />{vehicle.transmission}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionHeader({ title, onViewAll, view }: { title: string; onViewAll?: string; view?: string }) {
  const { navigate } = useNavigationStore();
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xl sm:text-2xl font-bold">{title}</h2>
      {onViewAll && (
        <button
          className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
          onClick={() => view && navigate(view as any)}
        >
          View All <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

// ─── Categories data ──────────────────────────────────────────────────
const categories = [
  { label: 'New Cars', icon: Sparkles, category: 'new', count: 85 },
  { label: 'Used Cars', icon: Car, category: 'used', count: 210 },
  { label: 'Certified Pre-Owned', icon: CheckCircle2, category: 'certified', count: 45 },
  { label: 'Luxury Cars', icon: Crown, category: 'luxury', count: 38 },
  { label: 'SUVs', icon: Truck, category: 'suv', count: 62 },
  { label: 'Sedans', icon: Car, category: 'sedan', count: 95 },
  { label: 'Hatchbacks', icon: Car, category: 'hatchback', count: 48 },
  { label: 'Hybrid', icon: Zap, category: 'hybrid', count: 22 },
  { label: 'Electric', icon: Zap, category: 'electric', count: 15 },
  { label: 'Commercial', icon: Truck, category: 'commercial', count: 30 },
  { label: 'Imported', icon: FileText, category: 'imported', count: 42 },
  { label: 'Export', icon: TrendingUp, category: 'export', count: 18 },
];

// ─── Main Component ───────────────────────────────────────────────────
export default function StorefrontHome() {
  const { navigate } = useNavigationStore();

  // Data states
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [latestVehicles, setLatestVehicles] = useState<Vehicle[]>([]);
  const [rentalVehicles, setRentalVehicles] = useState<Vehicle[]>([]);
  const [luxuryVehicles, setLuxuryVehicles] = useState<Vehicle[]>([]);
  const [budgetVehicles, setBudgetVehicles] = useState<Vehicle[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [newsArticles, setNewsArticles] = useState<any[]>([]);

  // Loading states
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [loadingRentals, setLoadingRentals] = useState(true);
  const [loadingLuxury, setLoadingLuxury] = useState(true);
  const [loadingBudget, setLoadingBudget] = useState(true);

  // Search form
  const [searchMake, setSearchMake] = useState('');
  const [searchModel, setSearchModel] = useState('');
  const [searchPrice, setSearchPrice] = useState('');

  // Finance calculator
  const [loanAmount, setLoanAmount] = useState(3000000);
  const [interestRate, setInterestRate] = useState(15);
  const [tenure, setTenure] = useState(5);

  // Contact form
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactLoading, setContactLoading] = useState(false);

  // Carousel scroll ref
  const carouselRef = { current: null as HTMLDivElement | null };

  // Calculate EMI
  const monthlyRate = interestRate / 12 / 100;
  const emi = monthlyRate > 0
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure * 12)) / (Math.pow(1 + monthlyRate, tenure * 12) - 1)
    : loanAmount / (tenure * 12);

  // Fetch functions
  const fetchFeatured = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?isFeatured=true&limit=6');
      const json = await res.json();
      if (json.success) setFeaturedVehicles(json.data.vehicles || json.data || []);
    } catch { /* silent */ } finally { setLoadingFeatured(false); }
  }, []);

  const fetchLatest = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?limit=6&sort=latest');
      const json = await res.json();
      if (json.success) setLatestVehicles(json.data.vehicles || json.data || []);
    } catch { /* silent */ } finally { setLoadingLatest(false); }
  }, []);

  const fetchRentals = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?isRentalAvailable=true&limit=4');
      const json = await res.json();
      if (json.success) setRentalVehicles(json.data.vehicles || json.data || []);
    } catch { /* silent */ } finally { setLoadingRentals(false); }
  }, []);

  const fetchLuxury = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?category=luxury&limit=4');
      const json = await res.json();
      if (json.success) setLuxuryVehicles(json.data.vehicles || json.data || []);
    } catch { /* silent */ } finally { setLoadingLuxury(false); }
  }, []);

  const fetchBudget = useCallback(async () => {
    try {
      const res = await fetch('/api/vehicles?maxPrice=3000000&limit=4');
      const json = await res.json();
      if (json.success) setBudgetVehicles(json.data.vehicles || json.data || []);
    } catch { /* silent */ } finally { setLoadingBudget(false); }
  }, []);

  const fetchTestimonials = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/testimonials');
      const json = await res.json();
      if (json.success) setTestimonials(json.data || []);
    } catch { setTestimonials([]); }
  }, []);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/testimonials');
      const json = await res.json();
      if (json.success && json.data) setNewsArticles([]);
    } catch { setNewsArticles([]); }
  }, []);

  useEffect(() => {
    fetchFeatured();
    fetchLatest();
    fetchRentals();
    fetchLuxury();
    fetchBudget();
    fetchTestimonials();
    fetchNews();
  }, [fetchFeatured, fetchLatest, fetchRentals, fetchLuxury, fetchBudget, fetchTestimonials, fetchNews]);

  const handleSearch = () => {
    const params: Record<string, string> = {};
    if (searchMake) params.make = searchMake;
    if (searchModel) params.model = searchModel;
    if (searchPrice) params.maxPrice = searchPrice;
    navigate('vehicle-listing', params);
  };

  const handleSubmitContact = async () => {
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setContactLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactForm.name,
          email: contactForm.email,
          phone: contactForm.phone,
          subject: 'General Inquiry from Website',
          message: contactForm.message,
          type: 'general',
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Inquiry submitted successfully!');
        setContactForm({ name: '', email: '', phone: '', message: '' });
      } else {
        toast.error(json.error || 'Failed to submit inquiry');
      }
    } catch { toast.error('Network error'); } finally { setContactLoading(false); }
  };

  // Fallback testimonials
  const displayTestimonials = testimonials.length > 0 ? testimonials : [
    { name: 'Ahmed Khan', role: 'Business Owner', content: 'Excellent service! Found my dream Toyota Corolla at a great price. The team was very professional and helped with all the paperwork.', rating: 5, avatar: null },
    { name: 'Sara Malik', role: 'Doctor', content: 'Best car buying experience in Lahore. The certified pre-owned Honda Civic was in pristine condition. Highly recommended!', rating: 5, avatar: null },
    { name: 'Usman Ali', role: 'IT Professional', content: 'Their rental service is top-notch. I rented a car for a week and the process was seamless. Will definitely use again.', rating: 4, avatar: null },
  ];

  // Fallback news
  const displayNews = newsArticles.length > 0 ? newsArticles : [
    { title: 'Pakistan Auto Industry Sees 15% Growth in Q4 2024', excerpt: 'The automotive sector in Pakistan has shown remarkable recovery with significant growth in vehicle sales and production numbers.', date: '2024-12-15', image: null },
    { title: 'Electric Vehicles: The Future of Pakistani Roads', excerpt: 'With new government policies and increasing charging infrastructure, EVs are becoming more accessible to Pakistani consumers.', date: '2024-12-10', image: null },
    { title: 'Tips for Buying Your First Car in Pakistan', excerpt: 'Essential guide for first-time car buyers covering budget planning, documentation, and choosing the right vehicle.', date: '2024-12-05', image: null },
  ];

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmt = 320;
      carouselRef.current.scrollBy({ left: direction === 'left' ? -scrollAmt : scrollAmt, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ─── (a) Hero Banner ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-96 h-96 bg-emerald-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-72 h-72 bg-amber-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 mb-4 px-4 py-1">Pakistan&apos;s Trusted Auto Marketplace</Badge>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
              Find Your <span className="text-amber-400">Perfect</span> Vehicle
            </h1>
            <p className="text-emerald-100 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
              Explore 500+ vehicles from trusted dealers. Buy, rent, or sell with confidence at Friends Motor Private Limited.
            </p>

            {/* Search Bar */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 max-w-4xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <Input
                  placeholder="Make (e.g. Toyota)"
                  value={searchMake}
                  onChange={(e) => setSearchMake(e.target.value)}
                  className="bg-white/90 text-foreground border-0"
                />
                <Input
                  placeholder="Model (e.g. Corolla)"
                  value={searchModel}
                  onChange={(e) => setSearchModel(e.target.value)}
                  className="bg-white/90 text-foreground border-0"
                />
                <Select value={searchPrice} onValueChange={setSearchPrice}>
                  <SelectTrigger className="bg-white/90 text-foreground border-0">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1000000">Under 10 Lac</SelectItem>
                    <SelectItem value="2000000">Under 20 Lac</SelectItem>
                    <SelectItem value="5000000">Under 50 Lac</SelectItem>
                    <SelectItem value="10000000">Under 1 Crore</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleSearch} className="bg-amber-500 hover:bg-amber-600 text-white font-semibold">
                  <Search className="w-4 h-4 mr-2" /> Search
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <Button size="lg" variant="secondary" className="bg-white text-emerald-900 hover:bg-white/90 font-semibold" onClick={() => navigate('vehicle-listing')}>
                Browse Vehicles <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" onClick={() => navigate('rentals')}>
                Rent a Car <Car className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── (b) Stats Bar ──────────────────────────────────────────── */}
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {[
              { icon: Car, label: 'Vehicles', value: '500+' },
              { icon: Users, label: 'Happy Customers', value: '200+' },
              { icon: Building2, label: 'Dealers', value: '50+' },
              { icon: Award, label: 'Years Experience', value: '10+' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 justify-center">
                <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-primary-foreground/70">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12 py-8 sm:py-12">

        {/* ─── (c) Vehicle Categories Grid ───────────────────────────── */}
        <section>
          <SectionHeader title="Browse by Category" view="vehicle-listing" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Card
                key={cat.category}
                className="cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all duration-200 group border-border/50 text-center"
                onClick={() => navigate('vehicle-listing', { category: cat.category })}
              >
                <CardContent className="p-4 flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <cat.icon className="w-6 h-6" />
                  </div>
                  <span className="font-medium text-sm">{cat.label}</span>
                  <span className="text-xs text-muted-foreground">{cat.count} vehicles</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── (d) Featured Vehicles Carousel ─────────────────────────── */}
        <section>
          <SectionHeader title="Featured Vehicles" view="vehicle-listing" />
          <div className="relative">
            <button
              onClick={() => scrollCarousel('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background shadow-lg border flex items-center justify-center hover:bg-muted transition-colors hidden sm:flex"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div ref={carouselRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none' }}>
              {loadingFeatured ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="min-w-[280px] sm:min-w-[300px]">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </div>
                ))
              ) : featuredVehicles.length === 0 ? (
                <p className="text-muted-foreground py-8 px-4">No featured vehicles available</p>
              ) : (
                featuredVehicles.map((v) => (
                  <div key={v.id} className="min-w-[280px] sm:min-w-[300px] snap-start">
                    <VehicleCard vehicle={v} />
                  </div>
                ))
              )}
            </div>
            <button
              onClick={() => scrollCarousel('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background shadow-lg border flex items-center justify-center hover:bg-muted transition-colors hidden sm:flex"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* ─── (e) Latest Arrivals ───────────────────────────────────── */}
        <section>
          <SectionHeader title="Latest Arrivals" view="vehicle-listing" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {loadingLatest ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)
            ) : latestVehicles.length === 0 ? (
              <p className="text-muted-foreground col-span-full py-8">No vehicles found</p>
            ) : (
              latestVehicles.map((v) => <VehicleCard key={v.id} vehicle={v} compact />)
            )}
          </div>
        </section>

        {/* ─── (f) Rental Offers Section ──────────────────────────────── */}
        <section>
          <SectionHeader title="Rental Offers" view="rentals" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loadingRentals ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 w-full rounded-lg" />)
            ) : rentalVehicles.length === 0 ? (
              <p className="text-muted-foreground col-span-full py-8">No rental vehicles available</p>
            ) : (
              rentalVehicles.map((v) => {
                const images = parseImages(v.images);
                return (
                  <Card key={v.id} className="overflow-hidden border border-border/50 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('vehicle-detail', { id: v.id })}>
                    <div className="relative h-40 bg-muted">
                      <img src={images[0] || '/placeholder-car.png'} alt="" className="w-full h-full object-cover" />
                      <Badge className="absolute top-2 left-2 bg-emerald-600 text-white">Available for Rent</Badge>
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-semibold text-sm">{v.year} {v.make} {v.model}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">Daily:</span>
                        <span className="text-primary font-bold text-sm">{formatPKR(v.rentalPriceDaily || 0)}</span>
                      </div>
                      <Button size="sm" className="w-full mt-3 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={(e) => { e.stopPropagation(); navigate('rentals'); }}>
                        Book Now
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </section>

        {/* ─── (g) Luxury Collection ──────────────────────────────────── */}
        <section className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/20 dark:to-amber-900/10 rounded-2xl p-4 sm:p-6 border border-amber-200/50">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-6 h-6 text-amber-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-amber-900 dark:text-amber-200">Luxury Collection</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loadingLuxury ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)
            ) : luxuryVehicles.length === 0 ? (
              <p className="text-muted-foreground col-span-full py-8">No luxury vehicles available</p>
            ) : (
              luxuryVehicles.map((v) => (
                <Card key={v.id} className="overflow-hidden border-amber-200/50 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('vehicle-detail', { id: v.id })}>
                  <div className="relative h-40 bg-muted">
                    <img src={parseImages(v.images)[0] || '/placeholder-car.png'} alt="" className="w-full h-full object-cover" />
                    <Badge className="absolute top-2 left-2 bg-amber-600 text-white"><Crown className="w-3 h-3 mr-1" />Luxury</Badge>
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-semibold text-sm">{v.year} {v.make} {v.model}</h3>
                    <p className="text-amber-700 font-bold text-sm mt-1">{formatPKR(v.price)}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* ─── (h) Budget-Friendly Section ────────────────────────────── */}
        <section>
          <SectionHeader title="Budget-Friendly Vehicles" view="vehicle-listing" />
          <p className="text-muted-foreground text-sm mb-4">All vehicles under PKR 30,00,000</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loadingBudget ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)
            ) : budgetVehicles.length === 0 ? (
              <p className="text-muted-foreground col-span-full py-8">No budget vehicles available</p>
            ) : (
              budgetVehicles.map((v) => <VehicleCard key={v.id} vehicle={v} compact />)
            )}
          </div>
        </section>

        {/* ─── (i) Finance Calculator ─────────────────────────────────── */}
        <section>
          <SectionHeader title="Finance Calculator" />
          <Card className="border-border/50">
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Loan Amount: <span className="text-primary font-bold">{formatPKR(loanAmount)}</span></label>
                    <Slider
                      value={[loanAmount]}
                      onValueChange={(v) => setLoanAmount(v[0])}
                      min={500000}
                      max={20000000}
                      step={100000}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>5 Lac</span><span>2 Crore</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Interest Rate: <span className="text-primary font-bold">{interestRate}%</span></label>
                    <Slider
                      value={[interestRate]}
                      onValueChange={(v) => setInterestRate(v[0])}
                      min={5}
                      max={30}
                      step={0.5}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>5%</span><span>30%</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tenure: <span className="text-primary font-bold">{tenure} years</span></label>
                    <Slider
                      value={[tenure]}
                      onValueChange={(v) => setTenure(v[0])}
                      min={1}
                      max={7}
                      step={1}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>1 year</span><span>7 years</span>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                  <p className="text-sm text-muted-foreground mb-1">Estimated Monthly EMI</p>
                  <p className="text-3xl sm:text-4xl font-extrabold text-primary">{formatPKR(Math.round(emi))}</p>
                  <Separator className="my-4" />
                  <div className="grid grid-cols-2 gap-4 text-sm w-full">
                    <div>
                      <p className="text-muted-foreground">Total Amount</p>
                      <p className="font-semibold">{formatPKR(Math.round(emi * tenure * 12))}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Interest</p>
                      <p className="font-semibold text-red-500">{formatPKR(Math.round(emi * tenure * 12 - loanAmount))}</p>
                    </div>
                  </div>
                  <Button className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('vehicle-listing')}>
                    Apply for Financing
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ─── (j) Testimonials ──────────────────────────────────────── */}
        <section>
          <SectionHeader title="What Our Customers Say" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {displayTestimonials.map((t, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star key={si} className={cn('w-4 h-4', si < t.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">&ldquo;{t.content}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <span className="text-emerald-700 font-semibold text-sm">{t.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role || 'Customer'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── (k) Insurance Partners ─────────────────────────────────── */}
        <section>
          <SectionHeader title="Insurance Partners" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {['Jubilee Insurance', 'EFU Life', 'Adamjee Insurance', 'State Life', 'Pak Qatar'].map((name) => (
              <Card key={name} className="border-border/50 hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-emerald-700" />
                  </div>
                  <span className="text-xs font-medium text-center">{name}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── (l) Company Achievements ───────────────────────────────── */}
        <section>
          <SectionHeader title="Our Achievements" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Trophy, title: 'Best Auto Dealer 2024', desc: 'Awarded by Pakistan Auto Association' },
              { icon: Users, title: '10,000+ Vehicles Sold', desc: 'Trusted by thousands of customers' },
              { icon: Star, title: '4.8/5 Customer Rating', desc: 'Consistently rated excellent' },
              { icon: TrendingUp, title: '200% Growth in 3 Years', desc: 'Fastest growing auto marketplace' },
            ].map((a) => (
              <Card key={a.title} className="border-border/50 hover:shadow-md transition-shadow">
                <CardContent className="p-5 text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-100 mx-auto flex items-center justify-center mb-3">
                    <a.icon className="w-6 h-6 text-amber-700" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{a.title}</h3>
                  <p className="text-xs text-muted-foreground">{a.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── (m) Automotive News ───────────────────────────────────── */}
        <section>
          <SectionHeader title="Automotive News" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {displayNews.map((n, i) => (
              <Card key={i} className="overflow-hidden border-border/50 hover:shadow-md transition-shadow cursor-pointer">
                <div className="h-40 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/30 dark:to-emerald-800/30 flex items-center justify-center">
                  <FileText className="w-12 h-12 text-emerald-600/50" />
                </div>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" />{n.date}</p>
                  <h3 className="font-semibold text-sm line-clamp-2 mb-1">{n.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{n.excerpt}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── (n) Contact/Inquiry Section ────────────────────────────── */}
        <section>
          <SectionHeader title="Contact Us" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/50 bg-emerald-50 dark:bg-emerald-950/20">
              <CardContent className="p-6 space-y-6">
                <h3 className="font-bold text-lg">Get in Touch</h3>
                <p className="text-sm text-muted-foreground">Have questions? Send us an inquiry and our team will get back to you within 24 hours.</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">+92 300 1234567</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">info@friendsmotor.pk</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Address</p>
                      <p className="text-sm text-muted-foreground">Main Boulevard, Gulberg III, Lahore</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Send an Inquiry</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Name *</label>
                    <Input
                      placeholder="Your full name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Email *</label>
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Phone</label>
                      <Input
                        placeholder="+92 3XX XXXXXXX"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Message *</label>
                    <Textarea
                      placeholder="How can we help you?"
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    />
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSubmitContact} disabled={contactLoading}>
                    {contactLoading ? 'Sending...' : <><Send className="w-4 h-4 mr-2" />Send Inquiry</>}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}