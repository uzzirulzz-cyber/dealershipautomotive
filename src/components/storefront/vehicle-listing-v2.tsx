'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
  SlidersHorizontal,
  X,
  Heart,
  Fuel,
  Gauge,
  Cog,
  MapPin,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Car,
  RotateCcw,
  Phone,
  Eye,
  ShieldCheck,
  ChevronDown,
  Star,
  Loader2,
  Sparkles,
} from 'lucide-react';

/* ────────────────────────────── helpers ────────────────────────────── */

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

function isNewListing(createdAt: string): boolean {
  const created = new Date(createdAt);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return created > thirtyDaysAgo;
}

/* ────────────────────────────── constants ──────────────────────────── */

const SORT_OPTIONS = [
  { label: 'Latest', value: 'newest' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Nearest', value: 'nearest' },
  { label: 'Most Viewed', value: 'popular' },
  { label: 'Featured', value: 'featured' },
  { label: 'Best Deals', value: 'best_deals' },
];

const MAKES = [
  { label: 'All Makes', value: '' },
  { label: 'Toyota', value: 'Toyota' },
  { label: 'Honda', value: 'Honda' },
  { label: 'Suzuki', value: 'Suzuki' },
  { label: 'Mercedes-Benz', value: 'Mercedes-Benz' },
  { label: 'BMW', value: 'BMW' },
  { label: 'Audi', value: 'Audi' },
  { label: 'Hyundai', value: 'Hyundai' },
  { label: 'Kia', value: 'Kia' },
  { label: 'Daihatsu', value: 'Daihatsu' },
  { label: 'Prince', value: 'Prince' },
  { label: 'BYD', value: 'BYD' },
];

const BODY_TYPES = [
  { label: 'All Body Types', value: '' },
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'suv' },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Coupe', value: 'coupe' },
  { label: 'Van', value: 'van' },
  { label: 'Pickup', value: 'pickup' },
  { label: 'MPV', value: 'mpv' },
];

const FUEL_TYPES = [
  { label: 'All Fuel Types', value: '' },
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'Electric', value: 'electric' },
  { label: 'CNG', value: 'cng' },
];

const TRANSMISSIONS = [
  { label: 'All', value: '' },
  { label: 'Automatic', value: 'automatic' },
  { label: 'Manual', value: 'manual' },
  { label: 'CVT', value: 'cvt' },
];

const CONDITIONS = [
  { label: 'All Conditions', value: '' },
  { label: 'Excellent', value: 'excellent' },
  { label: 'Good', value: 'good' },
  { label: 'Fair', value: 'fair' },
  { label: 'Poor', value: 'poor' },
];

const SELLER_TYPES = [
  { label: 'All Sellers', value: '' },
  { label: 'Individual', value: 'individual' },
  { label: 'Dealer', value: 'dealer' },
];

const COLORS = [
  { label: 'All Colors', value: '' },
  { label: 'White', value: 'White' },
  { label: 'Black', value: 'Black' },
  { label: 'Silver', value: 'Silver' },
  { label: 'Gray', value: 'Gray' },
  { label: 'Red', value: 'Red' },
  { label: 'Blue', value: 'Blue' },
  { label: 'Green', value: 'Green' },
  { label: 'Gold', value: 'Gold' },
];

const ENGINE_SIZES = [
  { label: 'All Engines', value: '' },
  { label: '660cc', value: '660cc' },
  { label: '1000cc', value: '1000cc' },
  { label: '1300cc', value: '1300cc' },
  { label: '1500cc', value: '1500cc' },
  { label: '1800cc', value: '1800cc' },
  { label: '2000cc', value: '2000cc' },
  { label: '2500cc', value: '2500cc' },
  { label: '3000cc+', value: '3000cc' },
];

const YEARS = Array.from({ length: 30 }, (_, i) => 2025 - i);
const MILEAGE_OPTIONS = [
  { label: 'Any Mileage', value: '' },
  { label: 'Under 10,000 km', value: '10000' },
  { label: 'Under 30,000 km', value: '30000' },
  { label: 'Under 50,000 km', value: '50000' },
  { label: 'Under 80,000 km', value: '80000' },
  { label: 'Under 100,000 km', value: '100000' },
  { label: 'Under 150,000 km', value: '150000' },
  { label: 'Under 200,000 km', value: '200000' },
];

const LOCATIONS = [
  { label: 'All Locations', value: '' },
  { label: 'Lahore', value: 'Lahore' },
  { label: 'Karachi', value: 'Karachi' },
  { label: 'Islamabad', value: 'Islamabad' },
  { label: 'Rawalpindi', value: 'Rawalpindi' },
  { label: 'Faisalabad', value: 'Faisalabad' },
  { label: 'Peshawar', value: 'Peshawar' },
  { label: 'Multan', value: 'Multan' },
  { label: 'Quetta', value: 'Quetta' },
];

/* ────────────────────────── filter label ───────────────────────────── */

const filterLabels: Record<string, string> = {
  make: 'Make',
  model: 'Model',
  fuelType: 'Fuel',
  transmission: 'Transmission',
  bodyType: 'Body',
  condition: 'Condition',
  sellerType: 'Seller',
  color: 'Color',
  engineSize: 'Engine',
  location: 'Location',
  category: 'Category',
};

/* ════════════════════════════ COMPONENT ══════════════════════════════ */

export default function VehicleListingV2() {
  const { viewParams, navigate } = useNavigationStore();

  /* ── view mode ── */
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  /* ── filters ── */
  const [search, setSearch] = useState(viewParams.make || '');
  const [make, setMake] = useState(viewParams.make || '');
  const [model, setModel] = useState('');
  const [yearMin, setYearMin] = useState('');
  const [yearMax, setYearMax] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState(viewParams.maxPrice || '');
  const [fuelType, setFuelType] = useState(viewParams.fuelType || '');
  const [transmission, setTransmission] = useState('');
  const [mileageMax, setMileageMax] = useState('');
  const [condition, setCondition] = useState('');
  const [bodyType, setBodyType] = useState(viewParams.category === 'luxury' ? 'suv' : '');
  const [category, setCategory] = useState(viewParams.category || '');
  const [location, setLocation] = useState('');
  const [sellerType, setSellerType] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [color, setColor] = useState('');
  const [engineSize, setEngineSize] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  /* ── UI state ── */
  const [showFilters, setShowFilters] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const ITEMS_PER_PAGE = 12;

  /* ── derived models list based on make ── */
  const modelOptions = useMemo(() => {
    if (!make) return [{ label: 'All Models', value: '' }];
    const modelsByMake: Record<string, string[]> = {
      Toyota: ['Corolla', 'Yaris', 'Camry', 'Land Cruiser', 'Hilux', 'Fortuner', 'Aqua', 'Prius', 'C-HR', 'RAV4'],
      Honda: ['Civic', 'City', 'BR-V', 'HR-V', 'CR-V', 'Accord', 'Fit'],
      Suzuki: ['Alto', 'WagonR', 'Swift', 'Cultus', 'Bolan', 'Ravi', 'Jimny', 'Every', 'Eeco'],
      'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'GLC', 'GLE', 'GLS', 'A-Class', 'CLA'],
      BMW: ['3 Series', '5 Series', '7 Series', 'X3', 'X5', 'X7', '1 Series', '2 Series'],
      Audi: ['A4', 'A6', 'A8', 'Q5', 'Q7', 'Q8', 'A3', 'e-tron'],
      Hyundai: ['Tucson', 'Elantra', 'Sonata', 'Santa Fe', 'Kona', 'Staria', 'Ioniq'],
      Kia: ['Sportage', 'Sorento', 'Picanto', 'Ceed', 'Stinger', 'EV6', 'Carnival'],
      Daihatsu: ['Mira', 'Mira e:S', 'Move', 'Hijet', 'Boon', 'Copen'],
      Prince: ['Pearl', 'Fox', 'Dawn', 'Clerk'],
      BYD: ['Atto 3', 'Seal', 'Dolphin', 'Han', 'Tang', 'Song Plus'],
    };
    const models = modelsByMake[make] || [];
    return [
      { label: 'All Models', value: '' },
      ...models.map((m) => ({ label: m, value: m })),
    ];
  }, [make]);

  /* ── fetch ── */
  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(ITEMS_PER_PAGE));

      // Map sort values to API sort values
      let sortParam = sortBy;
      if (sortBy === 'featured') sortParam = 'newest'; // API doesn't have featured sort, we'll filter
      if (sortBy === 'best_deals') sortParam = 'price_asc';
      if (sortBy === 'nearest') sortParam = 'newest';
      params.set('sort', sortParam);

      if (search) params.set('search', search);
      if (make) params.set('make', make);
      if (model) params.set('model', model);
      if (category) params.set('category', category);
      if (bodyType) params.set('bodyType', bodyType);
      if (fuelType) params.set('fuelType', fuelType);
      if (transmission) params.set('transmission', transmission);
      if (condition) params.set('condition', condition);
      if (yearMin) params.set('yearMin', yearMin);
      if (yearMax) params.set('yearMax', yearMax);
      if (priceMin) params.set('minPrice', priceMin);
      if (priceMax) params.set('maxPrice', priceMax);
      if (sortBy === 'featured') params.set('isFeatured', 'true');

      const res = await fetch(`/api/vehicles?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        let result: Vehicle[] = json.data || [];
        // Client-side filtering for fields not supported by API
        if (mileageMax) {
          result = result.filter((v) => !v.mileage || v.mileage <= Number(mileageMax));
        }
        if (location) {
          result = result.filter(
            (v) =>
              v.registrationCity?.toLowerCase().includes(location.toLowerCase())
          );
        }
        if (sellerType === 'dealer') {
          result = result.filter((v) => v.dealerId);
        } else if (sellerType === 'individual') {
          result = result.filter((v) => !v.dealerId);
        }
        if (verifiedOnly) {
          result = result.filter((v) => v.dealer);
        }
        if (color) {
          result = result.filter(
            (v) => v.color?.toLowerCase() === color.toLowerCase()
          );
        }
        if (engineSize) {
          result = result.filter(
            (v) =>
              v.engineCapacity?.toLowerCase().includes(engineSize.toLowerCase()) ||
              v.engine?.toLowerCase().includes(engineSize.toLowerCase())
          );
        }
        if (sortBy === 'featured') {
          // Already filtered by isFeatured=true
        }
        setVehicles(result);
        setTotal(json.pagination?.total || result.length);
      }
    } catch {
      toast.error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [
    search, make, model, yearMin, yearMax, priceMin, priceMax,
    fuelType, transmission, mileageMax, condition, bodyType,
    category, location, sellerType, verifiedOnly, color, engineSize,
    sortBy, page,
  ]);

  /* ── effects ── */
  useEffect(() => {
    if (viewParams.category) setCategory(viewParams.category);
    if (viewParams.make) { setMake(viewParams.make); setSearch(viewParams.make); }
    if (viewParams.maxPrice) { setPriceMin('0'); setPriceMax(viewParams.maxPrice); }
    if (viewParams.fuelType) setFuelType(viewParams.fuelType);
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  /* ── computed ── */
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string; clear: () => void }[] = [];
    if (category) filters.push({ key: 'category', label: `Category: ${category}`, clear: () => setCategory('') });
    if (make) filters.push({ key: 'make', label: `Make: ${make}`, clear: () => { setMake(''); setModel(''); } });
    if (model) filters.push({ key: 'model', label: `Model: ${model}`, clear: () => setModel('') });
    if (yearMin) filters.push({ key: 'yearMin', label: `From: ${yearMin}`, clear: () => setYearMin('') });
    if (yearMax) filters.push({ key: 'yearMax', label: `To: ${yearMax}`, clear: () => setYearMax('') });
    if (priceMin) filters.push({ key: 'priceMin', label: `Min: ${formatPKR(Number(priceMin))}`, clear: () => setPriceMin('') });
    if (priceMax) filters.push({ key: 'priceMax', label: `Max: ${formatPKR(Number(priceMax))}`, clear: () => setPriceMax('') });
    if (fuelType) filters.push({ key: 'fuelType', label: `Fuel: ${fuelType}`, clear: () => setFuelType('') });
    if (transmission) filters.push({ key: 'transmission', label: `Trans: ${transmission}`, clear: () => setTransmission('') });
    if (mileageMax) filters.push({ key: 'mileageMax', label: `Max Mileage: ${Number(mileageMax).toLocaleString()} km`, clear: () => setMileageMax('') });
    if (condition) filters.push({ key: 'condition', label: `Condition: ${condition}`, clear: () => setCondition('') });
    if (bodyType) filters.push({ key: 'bodyType', label: `Body: ${bodyType}`, clear: () => setBodyType('') });
    if (location) filters.push({ key: 'location', label: `Location: ${location}`, clear: () => setLocation('') });
    if (sellerType) filters.push({ key: 'sellerType', label: `Seller: ${sellerType}`, clear: () => setSellerType('') });
    if (verifiedOnly) filters.push({ key: 'verified', label: 'Verified Only', clear: () => setVerifiedOnly(false) });
    if (color) filters.push({ key: 'color', label: `Color: ${color}`, clear: () => setColor('') });
    if (engineSize) filters.push({ key: 'engineSize', label: `Engine: ${engineSize}`, clear: () => setEngineSize('') });
    return filters;
  }, [category, make, model, yearMin, yearMax, priceMin, priceMax, fuelType, transmission, mileageMax, condition, bodyType, location, sellerType, verifiedOnly, color, engineSize]);

  const clearAllFilters = () => {
    setSearch(''); setCategory(''); setMake(''); setModel('');
    setBodyType(''); setFuelType(''); setTransmission(''); setCondition('');
    setYearMin(''); setYearMax(''); setPriceMin(''); setPriceMax('');
    setLocation(''); setSellerType(''); setVerifiedOnly(false);
    setColor(''); setEngineSize(''); setMileageMax(''); setPage(1);
  };

  const applyFilters = () => {
    setPage(1);
    fetchVehicles();
  };

  const toggleWishlist = (vehicleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(vehicleId)) {
        next.delete(vehicleId);
        toast.info('Removed from wishlist');
      } else {
        next.add(vehicleId);
        toast.success('Added to wishlist');
      }
      return next;
    });
  };

  const handleViewDetails = (vehicleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate('vehicle-detail', { id: vehicleId });
  };

  /* ── condition badge style ── */
  const getConditionStyle = (cond: string) => {
    switch (cond) {
      case 'excellent': return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
      case 'good': return 'bg-sky-500/20 text-sky-300 border border-sky-500/30';
      case 'fair': return 'bg-slate-500/20 text-slate-300 border border-slate-500/30';
      default: return 'bg-muted text-muted-foreground border border-border/50';
    }
  };

  /* ════════════════════════════ RENDER ══════════════════════════════ */

  return (
    <div className="min-h-screen bg-background">
      {/* ────────── Search Header ────────── */}
      <header className="gradient-dark py-8 px-4 sm:px-6 border-b border-border/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold gradient-text tracking-tight">
                Vehicle Listings
              </h1>
              <p className="text-muted-foreground mt-1.5 text-sm">
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Searching vehicles...
                  </span>
                ) : (
                  <>
                    Showing <span className="text-foreground font-medium">{vehicles.length}</span> of{' '}
                    <span className="text-foreground font-medium">{total}</span> vehicles
                  </>
                )}
              </p>
            </div>
            {/* View toggle */}
            <div className="flex items-center gap-1 glass rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-md transition-all duration-200',
                  viewMode === 'grid'
                    ? 'gradient-blue text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-md transition-all duration-200',
                  viewMode === 'list'
                    ? 'gradient-blue text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ────────── Sticky Search Bar ────────── */}
        <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-background/80 backdrop-blur-xl border-b border-border/20">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by make, model, or keyword..."
                className="pl-10 h-10 bg-card/50 border-border/50 focus:border-primary/50"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
              />
            </div>
            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
                <SelectTrigger className="w-48 h-10 bg-card/50 border-border/50">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="h-10 shrink-0 border-border/50 bg-card/50 hover:bg-card/80 relative"
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filters
                {activeFilters.length > 0 && (
                  <span className="ml-2 flex items-center justify-center h-5 min-w-5 px-1 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    {activeFilters.length}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* ────────── Active Filter Chips ────────── */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active:</span>
            {activeFilters.map((f) => (
              <button
                key={f.key}
                onClick={f.clear}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
              >
                {f.label}
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors ml-1"
            >
              <RotateCcw className="w-3 h-3" /> Clear all
            </button>
          </div>
        )}

        {/* ────────── Advanced Filter Panel ────────── */}
        {showFilters && (
          <div className="glass-card rounded-xl p-5 mt-4 animate-in slide-in-from-top-2 duration-300">
            {/* Row 1: Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Budget Min (PKR)
                </label>
                <Input
                  placeholder="e.g. 500000"
                  type="number"
                  className="bg-background/50 border-border/50 h-9"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Budget Max (PKR)
                </label>
                <Input
                  placeholder="e.g. 5000000"
                  type="number"
                  className="bg-background/50 border-border/50 h-9"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <div className="glass rounded-lg p-3 flex-1">
                  <p className="text-xs text-muted-foreground">
                    <Sparkles className="w-3 h-3 inline mr-1 text-accent" />
                    Popular budget ranges: Under 10 Lac, 10-20 Lac, 20-50 Lac, 50 Lac+
                  </p>
                </div>
              </div>
            </div>

            <Separator className="bg-border/30 my-4" />

            {/* Row 2: Brand, Model, Year From, Year To */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Brand (Make)
                </label>
                <Select value={make} onValueChange={(v) => { setMake(v); setModel(''); }}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Makes" />
                  </SelectTrigger>
                  <SelectContent>
                    {MAKES.map((m) => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Model
                </label>
                <Select value={model} onValueChange={(v) => setModel(v)} disabled={!make}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder={make ? 'All Models' : 'Select make first'} />
                  </SelectTrigger>
                  <SelectContent>
                    {modelOptions.map((m) => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Year From
                </label>
                <Select value={yearMin} onValueChange={(v) => setYearMin(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    <SelectItem value="">Any</SelectItem>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Year To
                </label>
                <Select value={yearMax} onValueChange={(v) => setYearMax(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    <SelectItem value="">Any</SelectItem>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator className="bg-border/30 my-4" />

            {/* Row 3: Fuel Type, Transmission, Mileage Max, Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Fuel Type
                </label>
                <Select value={fuelType} onValueChange={(v) => setFuelType(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Fuel Types" />
                  </SelectTrigger>
                  <SelectContent>
                    {FUEL_TYPES.map((f) => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Transmission
                </label>
                <Select value={transmission} onValueChange={(v) => setTransmission(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSMISSIONS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Mileage Max
                </label>
                <Select value={mileageMax} onValueChange={(v) => setMileageMax(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="Any Mileage" />
                  </SelectTrigger>
                  <SelectContent>
                    {MILEAGE_OPTIONS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Condition
                </label>
                <Select value={condition} onValueChange={(v) => setCondition(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Conditions" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONDITIONS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator className="bg-border/30 my-4" />

            {/* Row 4: Location, Seller Type, Verified, Color, Engine Size, Body Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Location
                </label>
                <Select value={location} onValueChange={(v) => setLocation(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATIONS.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Seller Type
                </label>
                <Select value={sellerType} onValueChange={(v) => setSellerType(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Sellers" />
                  </SelectTrigger>
                  <SelectContent>
                    {SELLER_TYPES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Verified Sellers Only
                </label>
                <div className="flex items-center h-9 gap-2">
                  <Switch
                    checked={verifiedOnly}
                    onCheckedChange={setVerifiedOnly}
                    className="data-[state=checked]:bg-primary"
                  />
                  <span className="text-sm text-muted-foreground">
                    {verifiedOnly ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Color
                </label>
                <Select value={color} onValueChange={(v) => setColor(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Colors" />
                  </SelectTrigger>
                  <SelectContent>
                    {COLORS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 4 continued: Engine Size, Body Type + action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Engine Size
                </label>
                <Select value={engineSize} onValueChange={(v) => setEngineSize(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Engines" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENGINE_SIZES.map((e) => (
                      <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Body Type
                </label>
                <Select value={bodyType} onValueChange={(v) => setBodyType(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 h-9">
                    <SelectValue placeholder="All Body Types" />
                  </SelectTrigger>
                  <SelectContent>
                    {BODY_TYPES.map((b) => (
                      <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="lg:col-span-2 flex items-end justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={clearAllFilters}
                  className="h-9 border-border/50 hover:bg-card/80"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Clear All
                </Button>
                <Button
                  onClick={applyFilters}
                  className="h-9 gradient-blue text-white border-0 hover:opacity-90"
                >
                  <Search className="w-3.5 h-3.5 mr-1.5" /> Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ────────── Vehicle Grid / List ────────── */}
        {loading ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="glass-card rounded-xl overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-3 w-full" />
                    <div className="flex gap-3">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="glass-card rounded-xl overflow-hidden flex">
                  <Skeleton className="h-48 w-64 shrink-0" />
                  <div className="p-4 flex-1 space-y-3">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-7 w-1/4" />
                    <Skeleton className="h-3 w-2/3" />
                    <div className="flex gap-4 mt-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : vehicles.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full glass flex items-center justify-center mx-auto mb-5">
              <Car className="w-10 h-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No vehicles found</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Try adjusting your filters or search terms to discover your perfect vehicle.
            </p>
            <Button variant="outline" onClick={clearAllFilters} className="border-border/50">
              <RotateCcw className="w-4 h-4 mr-2" /> Clear All Filters
            </Button>
          </div>
        ) : viewMode === 'grid' ? (
          /* ── GRID VIEW ── */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {vehicles.map((vehicle) => {
              const images = parseImages(vehicle.images);
              const isWishlisted = wishlistIds.has(vehicle.id);
              const isVehicleNew = isNewListing(vehicle.createdAt);
              return (
                <article
                  key={vehicle.id}
                  className="glass-card rounded-xl overflow-hidden vehicle-card-hover cursor-pointer group"
                  onClick={() => navigate('vehicle-detail', { id: vehicle.id })}
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-card">
                    <img
                      src={images[0] || '/placeholder-car.png'}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
                      {vehicle.isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-accent text-accent-foreground shadow-lg shadow-accent/20">
                          <Star className="w-3 h-3 fill-current" /> Featured
                        </span>
                      )}
                      {isVehicleNew && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground shadow-lg">
                          New
                        </span>
                      )}
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider',
                        getConditionStyle(vehicle.condition),
                      )}>
                        {vehicle.condition}
                      </span>
                      {vehicle.category && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider glass">
                          {vehicle.category}
                        </span>
                      )}
                    </div>

                    {/* Wishlist */}
                    <button
                      className={cn(
                        'absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-md',
                        isWishlisted
                          ? 'bg-red-500/90 text-white hover:bg-red-500'
                          : 'glass hover:bg-white/20 text-white/80 hover:text-white'
                      )}
                      onClick={(e) => toggleWishlist(vehicle.id, e)}
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current')} />
                    </button>

                    {/* Rent Available */}
                    {vehicle.isRentalAvailable && (
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-600/90 text-white backdrop-blur-sm shadow-lg">
                        <Car className="w-3 h-3" /> Rent Available
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Title */}
                    <h3 className="font-semibold text-sm line-clamp-1 text-foreground group-hover:text-primary transition-colors">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h3>
                    {vehicle.variant && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{vehicle.variant}</p>
                    )}

                    {/* Price */}
                    <p className="gradient-text font-bold text-lg mt-2 leading-tight">
                      {formatPKR(vehicle.price)}
                    </p>

                    {/* Specs */}
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-3">
                      {vehicle.mileage != null && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Gauge className="w-3 h-3 text-primary/60" />
                          {vehicle.mileage.toLocaleString()} km
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Fuel className="w-3 h-3 text-primary/60" />
                        {vehicle.fuelType}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Cog className="w-3 h-3 text-primary/60" />
                        {vehicle.transmission}
                      </span>
                      {vehicle.engineCapacity && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          {vehicle.engineCapacity}
                        </span>
                      )}
                    </div>

                    {/* Location */}
                    {vehicle.registrationCity && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                        <MapPin className="w-3 h-3 text-primary/60" />
                        {vehicle.registrationCity}
                      </div>
                    )}

                    {/* Dealer */}
                    {vehicle.dealer && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
                        <span className="font-medium text-foreground/80">{vehicle.dealer.companyName}</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                        {vehicle.dealer.rating > 0 && (
                          <span className="flex items-center gap-0.5 text-accent">
                            <Star className="w-3 h-3 fill-current" /> {vehicle.dealer.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    )}

                    <Separator className="bg-border/30 my-3" />

                    {/* Quick Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-1 h-8 text-xs text-primary hover:text-primary-foreground hover:bg-primary/10 border border-primary/20"
                        onClick={(e) => handleViewDetails(vehicle.id, e)}
                      >
                        <Eye className="w-3 h-3 mr-1" /> View Details
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-1 h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/30"
                        onClick={(e) => { e.stopPropagation(); toast.info('Contact feature coming soon'); }}
                      >
                        <Phone className="w-3 h-3 mr-1" /> Contact Seller
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* ── LIST VIEW ── */
          <div className="space-y-4">
            {vehicles.map((vehicle) => {
              const images = parseImages(vehicle.images);
              const isWishlisted = wishlistIds.has(vehicle.id);
              const isVehicleNew = isNewListing(vehicle.createdAt);
              return (
                <article
                  key={vehicle.id}
                  className="glass-card rounded-xl overflow-hidden vehicle-card-hover cursor-pointer group flex flex-col sm:flex-row"
                  onClick={() => navigate('vehicle-detail', { id: vehicle.id })}
                >
                  {/* Image */}
                  <div className="relative w-full sm:w-72 h-48 sm:h-auto shrink-0 overflow-hidden bg-card">
                    <img
                      src={images[0] || '/placeholder-car.png'}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    {/* Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
                      {vehicle.isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-accent text-accent-foreground shadow-lg shadow-accent/20">
                          <Star className="w-3 h-3 fill-current" /> Featured
                        </span>
                      )}
                      {isVehicleNew && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground shadow-lg">
                          New
                        </span>
                      )}
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider',
                        getConditionStyle(vehicle.condition),
                      )}>
                        {vehicle.condition}
                      </span>
                    </div>
                    {vehicle.isRentalAvailable && (
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-600/90 text-white backdrop-blur-sm shadow-lg">
                        <Car className="w-3 h-3" /> Rent Available
                      </span>
                    )}
                    {/* Wishlist */}
                    <button
                      className={cn(
                        'absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-md',
                        isWishlisted
                          ? 'bg-red-500/90 text-white hover:bg-red-500'
                          : 'glass hover:bg-white/20 text-white/80 hover:text-white'
                      )}
                      onClick={(e) => toggleWishlist(vehicle.id, e)}
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current')} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base line-clamp-1 text-foreground group-hover:text-primary transition-colors">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </h3>
                          {vehicle.variant && (
                            <p className="text-sm text-muted-foreground truncate mt-0.5">{vehicle.variant}</p>
                          )}
                          {vehicle.category && (
                            <Badge variant="outline" className="mt-1.5 text-[10px] font-medium uppercase tracking-wider border-border/40">
                              {vehicle.category}
                            </Badge>
                          )}
                        </div>
                        <p className="gradient-text font-bold text-xl leading-tight whitespace-nowrap">
                          {formatPKR(vehicle.price)}
                        </p>
                      </div>

                      {/* Specs */}
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
                        {vehicle.mileage != null && (
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Gauge className="w-3.5 h-3.5 text-primary/60" />
                            {vehicle.mileage.toLocaleString()} km
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Fuel className="w-3.5 h-3.5 text-primary/60" />
                          {vehicle.fuelType}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Cog className="w-3.5 h-3.5 text-primary/60" />
                          {vehicle.transmission}
                        </span>
                        {vehicle.engineCapacity && (
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            {vehicle.engineCapacity}
                          </span>
                        )}
                      </div>

                      {/* Location + Dealer */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs text-muted-foreground">
                        {vehicle.registrationCity && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-primary/60" />
                            {vehicle.registrationCity}
                          </span>
                        )}
                        {vehicle.dealer && (
                          <span className="inline-flex items-center gap-1">
                            <span className="font-medium text-foreground/80">{vehicle.dealer.companyName}</span>
                            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                            {vehicle.dealer.rating > 0 && (
                              <span className="flex items-center gap-0.5 text-accent">
                                <Star className="w-3 h-3 fill-current" /> {vehicle.dealer.rating.toFixed(1)}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 mt-4 pt-3 border-t border-border/20">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs text-primary hover:text-primary-foreground hover:bg-primary/10 border border-primary/20"
                        onClick={(e) => handleViewDetails(vehicle.id, e)}
                      >
                        <Eye className="w-3 h-3 mr-1.5" /> View Details
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/30"
                        onClick={(e) => { e.stopPropagation(); toast.info('Contact feature coming soon'); }}
                      >
                        <Phone className="w-3 h-3 mr-1.5" /> Contact Seller
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ────────── Load More / Pagination ────────── */}
        {!loading && vehicles.length > 0 && totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-9 border-border/50 hover:bg-card/80"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="ml-1">Previous</span>
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (page <= 4) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      'w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200',
                      page === pageNum
                        ? 'gradient-blue text-white shadow-md glow-blue'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/50 border border-border/30'
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="h-9 border-border/50 hover:bg-card/80"
            >
              <span className="mr-1">Next</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Load More alternative for mobile */}
        {!loading && vehicles.length > 0 && page < totalPages && (
          <div className="flex justify-center mt-6 sm:hidden">
            <Button
              variant="outline"
              onClick={() => setPage((p) => p + 1)}
              className="w-full max-w-xs h-11 border-border/50 glass-card hover:bg-card/80"
            >
              <ChevronDown className="w-4 h-4 mr-2" />
              Load More Vehicles
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}