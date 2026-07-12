'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  Fuel,
  Gauge,
  Cog,
  Calendar,
  Palette,
  Share2,
  Heart,
  Star,
  Shield,
  MapPin,
  Car,
  Phone,
  Mail,
  Check,
  CheckCircle2,
  FileText,
  Clock,
  MessageSquare,
  ArrowLeft,
  Maximize2,
  RotateCcw,
  User,
  CircleDollarSign,
  BadgeCheck,
  Send,
  ShieldCheck,
  Zap,
  Eye,
  ThumbsUp,
  Award,
  Lock,
  Gem,
  Wallet,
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

function parseJSON<T>(data?: string | T, fallback: T = [] as T): T {
  if (!data) return fallback;
  if (Array.isArray(data)) return data as T;
  if (typeof data === 'object') return data;
  try {
    return JSON.parse(data as string);
  } catch {
    return fallback;
  }
}

// ─── Main Component ──────────────────────────────────────────────────
export default function VehicleDetailV2() {
  const { viewParams, navigate, goBack } = useNavigationStore();
  const { user, isAuthenticated } = useAuthStore();
  const vehicleId = viewParams.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Similar vehicles
  const [similarVehicles, setSimilarVehicles] = useState<Vehicle[]>([]);

  // Reviews
  const [reviews, setReviews] = useState<any[]>([]);

  // EMI Calculator
  const [emiLoan, setEmiLoan] = useState(0);
  const [emiRate, setEmiRate] = useState(15);
  const [emiYears, setEmiYears] = useState(5);

  // Insurance
  const [selectedInsurance, setSelectedInsurance] = useState('comprehensive');

  // ─── Fetch Vehicle ───
  const fetchVehicle = useCallback(async () => {
    if (!vehicleId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}`);
      const json = await res.json();
      if (json.success && json.data) {
        const v = json.data.vehicle || json.data;
        setVehicle(v);
        setEmiLoan(v.price * 0.8);
        if (json.data.reviews) setReviews(json.data.reviews);
      }
    } catch {
      toast.error('Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  // ─── Fetch Similar ───
  const fetchSimilar = useCallback(async () => {
    if (!vehicle) return;
    try {
      const params = new URLSearchParams();
      if (vehicle.category) params.set('category', vehicle.category);
      else if (vehicle.bodyType) params.set('bodyType', vehicle.bodyType);
      params.set('limit', '4');
      const res = await fetch(`/api/vehicles?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        const list = json.data.vehicles || json.data || [];
        setSimilarVehicles(list.filter((v: Vehicle) => v.id !== vehicle.id).slice(0, 4));
      }
    } catch {
      /* silent */
    }
  }, [vehicle]);

  useEffect(() => {
    fetchVehicle();
  }, [fetchVehicle]);
  useEffect(() => {
    if (vehicle) fetchSimilar();
  }, [fetchSimilar]);

  const images = vehicle ? parseImages(vehicle.images) : [];
  const features = vehicle ? parseJSON<string[]>(vehicle.features) : [];
  const specifications = vehicle
    ? parseJSON<Record<string, string>>(vehicle.specifications, {})
    : {};

  // EMI calculation
  const monthlyRate = emiRate / 12 / 100;
  const emi =
    monthlyRate > 0
      ? (emiLoan *
          monthlyRate *
          Math.pow(1 + monthlyRate, emiYears * 12)) /
        (Math.pow(1 + monthlyRate, emiYears * 12) - 1)
      : emiLoan / (emiYears * 12);

  // Insurance estimates
  const insurancePlans = vehicle
    ? [
        {
          id: 'basic',
          name: 'Basic',
          icon: Shield,
          premium: Math.round(vehicle.price * 0.025),
          coverage: 'Third Party Only',
          color: 'text-muted-foreground',
        },
        {
          id: 'comprehensive',
          name: 'Comprehensive',
          icon: ShieldCheck,
          premium: Math.round(vehicle.price * 0.04),
          coverage: 'Full Coverage',
          color: 'gradient-text',
        },
        {
          id: 'premium',
          name: 'Premium',
          icon: Gem,
          premium: Math.round(vehicle.price * 0.055),
          coverage: 'Full + Zero Depreciation',
          color: 'gradient-text-gold',
        },
      ]
    : [];

  // Navigation
  const prevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };
  const nextImage = () => {
    setSelectedImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  // Contact handlers
  const handleContact = (type: string) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to contact the seller');
      return;
    }
    if (type === 'chat') toast.info('Chat feature coming soon');
    else if (type === 'call') toast.info('Call feature coming soon');
    else if (type === 'whatsapp') toast.info('WhatsApp feature coming soon');
    else if (type === 'offer') toast.info('Make offer feature coming soon');
  };

  // ─── Loading State ───
  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 bg-white/5" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full rounded-xl bg-white/5" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4 bg-white/5" />
            <Skeleton className="h-8 w-1/2 bg-white/5" />
            <Skeleton className="h-20 w-full bg-white/5" />
            <Skeleton className="h-32 w-full bg-white/5" />
          </div>
        </div>
      </div>
    );
  }

  // ─── Not Found State ───
  if (!vehicle) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Car className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold">Vehicle not found</h2>
        <p className="text-muted-foreground mt-1">
          The vehicle you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button className="mt-4" onClick={goBack}>
          Go Back
        </Button>
      </div>
    );
  }

  // ─── Key specs for grid ───
  const keySpecs = [
    {
      label: 'Engine',
      value: vehicle.engine || vehicle.engineCapacity || 'N/A',
      icon: Zap,
    },
    {
      label: 'Mileage',
      value: vehicle.mileage ? `${vehicle.mileage.toLocaleString()} km` : 'N/A',
      icon: Gauge,
    },
    {
      label: 'Fuel Type',
      value: vehicle.fuelType,
      icon: Fuel,
    },
    {
      label: 'Transmission',
      value: vehicle.transmission,
      icon: Cog,
    },
  ];

  // Safety features (derived)
  const safetyFeatures = features.filter(
    (f) =>
      f.toLowerCase().includes('airbag') ||
      f.toLowerCase().includes('abs') ||
      f.toLowerCase().includes('brake') ||
      f.toLowerCase().includes('safety') ||
      f.toLowerCase().includes('parking sensor') ||
      f.toLowerCase().includes('camera') ||
      f.toLowerCase().includes('lane') ||
      f.toLowerCase().includes('cruise')
  );

  const otherFeatures = features.filter(
    (f) => !safetyFeatures.includes(f)
  );

  // ─── Render ───
  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ─── Back Button ─── */}
        <Button
          variant="ghost"
          size="sm"
          onClick={goBack}
          className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* ─── LEFT COLUMN ─── */}
          <div className="lg:col-span-3 space-y-6">
            {/* ─── IMAGE GALLERY ─── */}
            <div className="glass-card rounded-2xl overflow-hidden">
              {/* Main Image */}
              <div className="relative h-64 sm:h-80 lg:h-[420px] bg-muted group">
                <img
                  src={images[selectedImage] || '/placeholder-car.png'}
                  alt={`${vehicle.make} ${vehicle.model}`}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                {/* Nav arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
                    >
                      <ChevronLeft className="w-5 h-5 text-white" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
                    >
                      <ChevronRight className="w-5 h-5 text-white" />
                    </button>
                  </>
                )}

                {/* Image counter */}
                <div className="absolute bottom-3 right-3 glass rounded-full px-3 py-1 text-xs text-white font-medium">
                  {selectedImage + 1} / {images.length}
                </div>

                {/* Top actions */}
                <div className="absolute top-3 right-3 flex gap-2">
                  <button
                    className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
                    onClick={() => toast.info('Fullscreen view coming soon')}
                    aria-label="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4 text-white" />
                  </button>
                  <button
                    className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
                    onClick={() => toast.info('360° view coming soon')}
                    aria-label="360° view"
                  >
                    <RotateCcw className="w-4 h-4 text-white" />
                  </button>
                  <button
                    className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href);
                      toast.success('Link copied!');
                    }}
                    aria-label="Share"
                  >
                    <Share2 className="w-4 h-4 text-white" />
                  </button>
                  <button
                    className={cn(
                      'w-9 h-9 rounded-full glass flex items-center justify-center transition-colors',
                      isWishlisted ? 'bg-red-500/30' : 'hover:bg-white/20'
                    )}
                    onClick={() => {
                      setIsWishlisted(!isWishlisted);
                      toast.info(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
                    }}
                    aria-label="Wishlist"
                  >
                    <Heart
                      className={cn(
                        'w-4 h-4',
                        isWishlisted ? 'text-red-400 fill-red-400' : 'text-white'
                      )}
                    />
                  </button>
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={cn(
                        'w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all duration-200',
                        selectedImage === idx
                          ? 'border-primary ring-1 ring-primary/30'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img
                        src={img}
                        alt={`View ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─── VEHICLE INFO ─── */}
            <div className="space-y-4">
              {/* Title */}
              <div>
                <div className="flex items-start gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground/95">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                    {vehicle.variant && (
                      <span className="font-medium text-muted-foreground">
                        {' '}
                        {vehicle.variant}
                      </span>
                    )}
                  </h1>
                  <BadgeCheck className="w-6 h-6 text-primary shrink-0 mt-1" />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold gradient-text mt-2">
                  {formatPKR(vehicle.price)}
                </p>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant="secondary"
                  className="glass text-xs capitalize border-0"
                >
                  {vehicle.condition}
                </Badge>
                <Badge
                  variant="secondary"
                  className="glass text-xs capitalize border-0"
                >
                  {vehicle.category}
                </Badge>
                <Badge variant="secondary" className="glass text-xs border-0">
                  <Fuel className="w-3 h-3 mr-1" />
                  {vehicle.fuelType}
                </Badge>
                <Badge variant="secondary" className="glass text-xs border-0">
                  <Cog className="w-3 h-3 mr-1" />
                  {vehicle.transmission}
                </Badge>
              </div>

              {/* Location */}
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary/70" />
                <span>Lahore, Punjab, Pakistan</span>
              </div>

              {/* Views */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {vehicle.viewsCount || 0} views
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {vehicle.inquiriesCount || 0} inquiries
                </span>
              </div>
            </div>

            {/* ─── KEY SPECS GRID ─── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {keySpecs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div key={spec.label} className="glass-card rounded-xl p-4 text-center">
                    <Icon className="w-5 h-5 mx-auto text-primary/70 mb-2" />
                    <p className="text-xs text-muted-foreground">{spec.label}</p>
                    <p className="text-sm font-semibold text-foreground/90 mt-0.5">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* ─── TABS SECTION ─── */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start glass rounded-xl h-auto p-1">
                <TabsTrigger
                  value="overview"
                  className="rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white data-[state=active]:border-0"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="specifications"
                  className="rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white data-[state=active]:border-0"
                >
                  Specifications
                </TabsTrigger>
                <TabsTrigger
                  value="features"
                  className="rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white data-[state=active]:border-0"
                >
                  Features
                </TabsTrigger>
                <TabsTrigger
                  value="reviews"
                  className="rounded-lg text-sm data-[state=active]:gradient-blue data-[state=active]:text-white data-[state=active]:border-0"
                >
                  Reviews ({reviews.length})
                </TabsTrigger>
              </TabsList>

              {/* ── Overview Tab ── */}
              <TabsContent value="overview" className="mt-4 space-y-6">
                <div className="glass-card rounded-xl p-5 space-y-4">
                  <h3 className="font-semibold text-foreground/95">Description</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {vehicle.description ||
                      `This ${vehicle.year} ${vehicle.make} ${vehicle.model} ${
                        vehicle.variant || ''
                      } is in ${vehicle.condition} condition. ${
                        vehicle.category === 'certified'
                          ? 'It has been thoroughly inspected and certified by our expert team. '
                          : ''
                      }Contact us for more details or to schedule a test drive.`}
                  </p>
                </div>

                {/* Features with icons */}
                {otherFeatures.length > 0 && (
                  <div className="glass-card rounded-xl p-5">
                    <h3 className="font-semibold text-foreground/95 mb-4">Features</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {otherFeatures.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-sm text-foreground/80"
                        >
                          <Check className="w-4 h-4 text-primary shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Features */}
                {safetyFeatures.length > 0 && (
                  <div className="glass-card rounded-xl p-5">
                    <h3 className="font-semibold text-foreground/95 mb-4 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      Safety Features
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {safetyFeatures.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-sm text-foreground/80"
                        >
                          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Info */}
                <div className="glass-card rounded-xl p-5">
                  <h3 className="font-semibold text-foreground/95 mb-4">Additional Information</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-6 text-sm">
                    <div>
                      <p className="text-muted-foreground">VIN</p>
                      <p className="font-mono text-xs text-foreground/80 mt-0.5">
                        {vehicle.vin}
                      </p>
                    </div>
                    {vehicle.registrationNo && (
                      <div>
                        <p className="text-muted-foreground">Registration</p>
                        <p className="text-foreground/80 mt-0.5">
                          {vehicle.registrationNo}
                        </p>
                      </div>
                    )}
                    {vehicle.registrationCity && (
                      <div>
                        <p className="text-muted-foreground">Registered In</p>
                        <p className="text-foreground/80 mt-0.5">
                          {vehicle.registrationCity}
                        </p>
                      </div>
                    )}
                    {vehicle.color && (
                      <div>
                        <p className="text-muted-foreground">Exterior Color</p>
                        <p className="text-foreground/80 mt-0.5">{vehicle.color}</p>
                      </div>
                    )}
                    {vehicle.interiorColor && (
                      <div>
                        <p className="text-muted-foreground">Interior Color</p>
                        <p className="text-foreground/80 mt-0.5">
                          {vehicle.interiorColor}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-muted-foreground">Body Type</p>
                      <p className="text-foreground/80 mt-0.5 capitalize">
                        {vehicle.bodyType}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Listed On</p>
                      <p className="text-foreground/80 mt-0.5">
                        {new Date(vehicle.createdAt).toLocaleDateString('en-PK', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ── Specifications Tab ── */}
              <TabsContent value="specifications" className="mt-4">
                <div className="glass-card rounded-xl overflow-hidden">
                  <div className="p-5 border-b border-border/30">
                    <h3 className="font-semibold text-foreground/95">
                      Technical Specifications
                    </h3>
                  </div>
                  <div className="divide-y divide-border/20">
                    {Object.keys(specifications).length > 0 ? (
                      Object.entries(specifications).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between px-5 py-3 text-sm"
                        >
                          <span className="text-muted-foreground capitalize">
                            {key.replace(/_/g, ' ')}
                          </span>
                          <span className="text-foreground/90 font-medium">{value}</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-muted-foreground text-sm">
                        No detailed specifications available
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* ── Features Tab ── */}
              <TabsContent value="features" className="mt-4">
                <div className="glass-card rounded-xl p-5">
                  <h3 className="font-semibold text-foreground/95 mb-4">
                    All Features & Equipment
                  </h3>
                  {features.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-sm text-foreground/80 py-1"
                        >
                          <Check className="w-4 h-4 text-primary shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No features listed for this vehicle
                    </p>
                  )}
                </div>
              </TabsContent>

              {/* ── Reviews Tab ── */}
              <TabsContent value="reviews" className="mt-4 space-y-4">
                {/* Rating Summary */}
                <div className="glass-card rounded-xl p-5">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-4xl font-bold gradient-text">
                        {vehicle.dealer?.rating?.toFixed(1) || '4.5'}
                      </p>
                      <div className="flex items-center gap-0.5 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'w-4 h-4',
                              i < Math.round(vehicle.dealer?.rating || 4.5)
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-muted-foreground/30'
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <Separator orientation="vertical" className="h-16 bg-border/30" />
                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviews.filter(
                          (r) => Math.round(r.rating) === stars
                        ).length;
                        const pct =
                          reviews.length > 0
                            ? Math.round((count / reviews.length) * 100)
                            : 0;
                        return (
                          <div
                            key={stars}
                            className="flex items-center gap-2 text-xs mb-1"
                          >
                            <span className="w-3 text-muted-foreground">{stars}</span>
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <div
                                className="h-full gradient-blue rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-right text-muted-foreground">
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Individual Reviews */}
                {reviews.length > 0 ? (
                  <div className="space-y-3">
                    {reviews.map((review: any, idx: number) => (
                      <div key={idx} className="glass-card rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full gradient-blue-silver flex items-center justify-center text-xs font-bold text-white">
                              {(review.user?.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground/90">
                                {review.user?.name || 'Anonymous'}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {review.createdAt
                                  ? new Date(review.createdAt).toLocaleDateString(
                                      'en-PK',
                                      { month: 'short', day: 'numeric', year: 'numeric' }
                                    )
                                  : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  'w-3.5 h-3.5',
                                  i < (review.rating || 5)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-muted-foreground/30'
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="glass-card rounded-xl p-8 text-center">
                    <MessageSquare className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No reviews yet. Be the first to review!
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* ─── RIGHT COLUMN (Sidebar) ─── */}
          <div className="lg:col-span-2 space-y-6">
            {/* ─── SELLER INFORMATION ─── */}
            <div className="glass-card rounded-xl p-5 space-y-4 sticky top-4">
              <h3 className="font-semibold text-foreground/95 text-sm uppercase tracking-wider">
                Seller Information
              </h3>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full gradient-blue-silver flex items-center justify-center text-lg font-bold text-white">
                  {(vehicle.dealer?.companyName || 'D').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-sm text-foreground/95 truncate">
                      {vehicle.dealer?.companyName || 'Friends Motor Dealer'}
                    </p>
                    <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground">Member since 2020</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'w-3.5 h-3.5',
                        i < Math.round(vehicle.dealer?.rating || 4.5)
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-muted-foreground/30'
                      )}
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">
                    {vehicle.dealer?.rating?.toFixed(1) || '4.5'}
                  </span>
                </div>
              </div>

              <Separator className="bg-border/20" />

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center glass rounded-lg py-2">
                  <p className="text-xs text-muted-foreground">Response Rate</p>
                  <p className="text-sm font-semibold text-foreground/90">98%</p>
                </div>
                <div className="text-center glass rounded-lg py-2">
                  <p className="text-xs text-muted-foreground">Response Time</p>
                  <p className="text-sm font-semibold text-foreground/90">&lt; 1 hour</p>
                </div>
              </div>

              <Separator className="bg-border/20" />

              {/* Contact Buttons */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Contact Seller
                </p>
                <Button
                  className="w-full gradient-blue text-white border-0 hover:opacity-90 transition-opacity"
                  onClick={() => handleContact('chat')}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Chat
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    className="border-white/10 text-foreground/80 hover:bg-white/5 text-xs h-10"
                    onClick={() => handleContact('call')}
                  >
                    <Phone className="w-4 h-4 sm:mr-1" />
                    <span className="hidden sm:inline">Call</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-white/10 text-foreground/80 hover:bg-white/5 text-xs h-10"
                    onClick={() => handleContact('whatsapp')}
                  >
                    <Send className="w-4 h-4 sm:mr-1" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-white/10 text-foreground/80 hover:bg-white/5 text-xs h-10"
                    onClick={() => handleContact('email')}
                  >
                    <Mail className="w-4 h-4 sm:mr-1" />
                    <span className="hidden sm:inline">Email</span>
                  </Button>
                </div>
              </div>

              <Separator className="bg-border/20" />

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full border-primary/30 text-primary hover:bg-primary/10 text-sm"
                  onClick={() => toast.info('Book inspection feature coming soon')}
                >
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Book Inspection
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-white/10 text-foreground/80 hover:bg-white/5 text-sm"
                  onClick={() => toast.info('Schedule test drive coming soon')}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Test Drive
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-accent/30 text-accent-foreground hover:bg-accent/10 text-sm font-medium"
                  onClick={() => handleContact('offer')}
                >
                  <CircleDollarSign className="w-4 h-4 mr-2" />
                  Make Offer
                </Button>
              </div>
            </div>

            {/* ─── FINANCING CALCULATOR ─── */}
            <div className="glass-card rounded-xl p-5 space-y-4">
              <h3 className="font-semibold text-foreground/95 text-sm uppercase tracking-wider flex items-center gap-2">
                <Wallet className="w-4 h-4 text-primary/70" />
                Financing Calculator
              </h3>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-muted-foreground">Loan Amount</label>
                  <span className="text-xs font-medium gradient-text">
                    {formatPKR(emiLoan)}
                  </span>
                </div>
                <Slider
                  value={[emiLoan]}
                  onValueChange={([v]) => setEmiLoan(v)}
                  min={0}
                  max={vehicle.price}
                  step={50000}
                  className="py-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-muted-foreground">Interest Rate</label>
                  <span className="text-xs font-medium text-foreground/90">
                    {emiRate}%
                  </span>
                </div>
                <Slider
                  value={[emiRate]}
                  onValueChange={([v]) => setEmiRate(v)}
                  min={5}
                  max={25}
                  step={0.5}
                  className="py-1"
                />
              </div>

              <div>
                <label className="text-xs text-muted-foreground">Tenure</label>
                <Select value={String(emiYears)} onValueChange={(v) => setEmiYears(Number(v))}>
                  <SelectTrigger className="mt-1 bg-white/5 border-white/10 text-foreground h-10 rounded-lg text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Year</SelectItem>
                    <SelectItem value="2">2 Years</SelectItem>
                    <SelectItem value="3">3 Years</SelectItem>
                    <SelectItem value="5">5 Years</SelectItem>
                    <SelectItem value="7">7 Years</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="glass rounded-xl p-4 text-center">
                <p className="text-xs text-muted-foreground">Monthly EMI</p>
                <p className="text-2xl font-bold gradient-text mt-1">
                  {formatPKR(Math.round(emi))}
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Total payable: {formatPKR(Math.round(emi * emiYears * 12))}
                </p>
              </div>

              <Button
                className="w-full gradient-blue text-white border-0 hover:opacity-90 transition-opacity text-sm"
                onClick={() => toast.info('Financing application coming soon')}
              >
                <Lock className="w-4 h-4 mr-2" />
                Apply for Financing
              </Button>
            </div>

            {/* ─── INSURANCE ESTIMATE ─── */}
            <div className="glass-card rounded-xl p-5 space-y-4">
              <h3 className="font-semibold text-foreground/95 text-sm uppercase tracking-wider flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary/70" />
                Insurance Estimate
              </h3>

              <div className="space-y-2">
                {insurancePlans.map((plan) => {
                  const Icon = plan.icon;
                  return (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedInsurance(plan.id)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                        selectedInsurance === plan.id
                          ? 'border-primary/50 bg-primary/10'
                          : 'border-border/30 bg-white/[0.02] hover:bg-white/[0.04]'
                      )}
                    >
                      <div
                        className={cn(
                          'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                          selectedInsurance === plan.id
                            ? 'gradient-blue'
                            : 'bg-white/5'
                        )}
                      >
                        <Icon
                          className={cn(
                            'w-5 h-5',
                            selectedInsurance === plan.id
                              ? 'text-white'
                              : 'text-muted-foreground'
                          )}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p
                            className={cn(
                              'text-sm font-semibold',
                              selectedInsurance === plan.id
                                ? 'text-foreground/95'
                                : 'text-foreground/80'
                            )}
                          >
                            {plan.name}
                          </p>
                          {plan.id === 'comprehensive' && (
                            <Badge className="text-[9px] gradient-blue text-white border-0 px-1.5 py-0">
                              Popular
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">{plan.coverage}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={cn(
                            'text-sm font-bold',
                            selectedInsurance === plan.id
                              ? 'gradient-text'
                              : 'text-foreground/80'
                          )}
                        >
                          {formatPKR(plan.premium)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">/ year</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button
                className="w-full gradient-blue text-white border-0 hover:opacity-90 transition-opacity text-sm"
                onClick={() => toast.info('Insurance application coming soon')}
              >
                <Shield className="w-4 h-4 mr-2" />
                Get Insurance
              </Button>
            </div>
          </div>
        </div>

        {/* ─── SIMILAR VEHICLES ─── */}
        {similarVehicles.length > 0 && (
          <section className="mt-12 mb-6">
            <h2 className="text-xl font-bold mb-5">
              Similar <span className="gradient-text">Vehicles</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {similarVehicles.map((v) => {
                const imgs = parseImages(v.images);
                const img = imgs[0] || '/placeholder-car.png';
                return (
                  <div
                    key={v.id}
                    className="glass-card rounded-xl overflow-hidden cursor-pointer group hover:-translate-y-1 transition-all duration-300"
                    onClick={() => {
                      setSelectedImage(0);
                      setVehicle(v);
                      setEmiLoan(v.price * 0.8);
                      navigate('vehicle-detail', { id: v.id });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={img}
                        alt={`${v.make} ${v.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      {v.isFeatured && (
                        <Badge className="absolute top-2 left-2 gradient-text-gold border border-yellow-500/40 bg-yellow-500/20 backdrop-blur-sm text-[10px] font-semibold">
                          ★ Featured
                        </Badge>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-xs text-foreground/95 line-clamp-1">
                        {v.year} {v.make} {v.model}
                      </h3>
                      <p className="text-sm font-bold gradient-text mt-1">
                        {formatPKR(v.price)}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-[11px] text-muted-foreground">
                        {v.mileage && (
                          <span className="flex items-center gap-0.5">
                            <Gauge className="w-3 h-3" />
                            {v.mileage.toLocaleString()} km
                          </span>
                        )}
                        <span className="flex items-center gap-0.5">
                          <Fuel className="w-3 h-3" />
                          {v.fuelType}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* ─── STICKY BOTTOM BAR (Mobile) ─── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden glass-strong border-t border-border/30">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold gradient-text truncate">
              {formatPKR(vehicle.price)}
            </p>
          </div>
          <Button
            size="sm"
            className="gradient-blue text-white border-0 hover:opacity-90 transition-opacity text-xs px-3 h-9"
            onClick={() => handleContact('chat')}
          >
            <MessageSquare className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Chat</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-white/10 text-foreground/80 hover:bg-white/5 text-xs px-3 h-9"
            onClick={() => handleContact('call')}
          >
            <Phone className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Call</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-green-500/30 text-green-400 hover:bg-green-500/10 text-xs px-3 h-9"
            onClick={() => handleContact('whatsapp')}
          >
            <Send className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">WA</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-accent/30 text-accent-foreground hover:bg-accent/10 text-xs px-3 h-9 font-medium"
            onClick={() => handleContact('offer')}
          >
            <CircleDollarSign className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Offer</span>
          </Button>
        </div>
      </div>
    </div>
  );
}