'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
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
  Grid3X3,
  List,
  Car,
  RotateCcw,
} from 'lucide-react';

function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseImages(images?: string | string[]): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch { return []; }
}

const CATEGORIES = [
  { label: 'All Categories', value: '' },
  { label: 'New', value: 'new' },
  { label: 'Used', value: 'used' },
  { label: 'Certified', value: 'certified' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Commercial', value: 'commercial' },
  { label: 'Imported', value: 'imported' },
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

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'latest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Mileage: Low to High', value: 'mileage_asc' },
  { label: 'Most Viewed', value: 'views' },
];

export default function VehicleListing() {
  const { viewParams } = useNavigationStore();

  // Filters
  const [search, setSearch] = useState(viewParams.make || '');
  const [category, setCategory] = useState(viewParams.category || '');
  const [make, setMake] = useState(viewParams.make || '');
  const [bodyType, setBodyType] = useState('');
  const [fuelType, setFuelType] = useState(viewParams.fuelType || '');
  const [transmission, setTransmission] = useState('');
  const [yearMin, setYearMin] = useState('');
  const [yearMax, setYearMax] = useState('');
  const [priceMin, setPriceMin] = useState(viewParams.maxPrice || '');
  const [priceMax, setPriceMax] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Data
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const ITEMS_PER_PAGE = 12;

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(ITEMS_PER_PAGE));
      params.set('sort', sortBy);
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (make) params.set('make', make);
      if (bodyType) params.set('bodyType', bodyType);
      if (fuelType) params.set('fuelType', fuelType);
      if (transmission) params.set('transmission', transmission);
      if (yearMin) params.set('yearMin', yearMin);
      if (yearMax) params.set('yearMax', yearMax);
      if (priceMin) params.set('minPrice', priceMin);
      if (priceMax) params.set('maxPrice', priceMax);

      const res = await fetch(`/api/vehicles?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        const data = json.data;
        setVehicles(data.vehicles || data || []);
        setTotal(data.total || (Array.isArray(data) ? data.length : 0));
      }
    } catch {
      toast.error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [search, category, make, bodyType, fuelType, transmission, yearMin, yearMax, priceMin, priceMax, sortBy, page]);

  useEffect(() => {
    // Apply viewParams on mount
    if (viewParams.category) setCategory(viewParams.category);
    if (viewParams.make) setMake(viewParams.make);
    if (viewParams.maxPrice) setPriceMin('0');
    if (viewParams.maxPrice) setPriceMax(viewParams.maxPrice);
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const activeFilters = [
    category && { key: 'category', label: `Category: ${category}`, clear: () => setCategory('') },
    make && { key: 'make', label: `Make: ${make}`, clear: () => setMake('') },
    bodyType && { key: 'bodyType', label: `Body: ${bodyType}`, clear: () => setBodyType('') },
    fuelType && { key: 'fuelType', label: `Fuel: ${fuelType}`, clear: () => setFuelType('') },
    transmission && { key: 'transmission', label: `Trans: ${transmission}`, clear: () => setTransmission('') },
    yearMin && { key: 'yearMin', label: `From: ${yearMin}`, clear: () => setYearMin('') },
    yearMax && { key: 'yearMax', label: `To: ${yearMax}`, clear: () => setYearMax('') },
    priceMin && { key: 'priceMin', label: `Min: ${formatPKR(Number(priceMin))}`, clear: () => setPriceMin('') },
    priceMax && { key: 'priceMax', label: `Max: ${formatPKR(Number(priceMax))}`, clear: () => setPriceMax('') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAllFilters = () => {
    setSearch(''); setCategory(''); setMake(''); setBodyType('');
    setFuelType(''); setTransmission(''); setYearMin(''); setYearMax('');
    setPriceMin(''); setPriceMax(''); setPage(1);
  };

  const toggleWishlist = (vehicleId: string) => {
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

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'excellent': return 'bg-emerald-100 text-emerald-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'fair': return 'bg-amber-100 text-amber-800';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 text-white py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold">Vehicle Listings</h1>
          <p className="text-emerald-200 mt-1">
            {loading ? 'Loading...' : `Showing ${vehicles.length} of ${total} vehicles`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by make, model, or keyword..."
              className="pl-10"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="shrink-0">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
              {activeFilters.length > 0 && (
                <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-primary text-primary-foreground text-xs">
                  {activeFilters.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {activeFilters.map((f) => (
              <Badge key={f.key} variant="secondary" className="flex items-center gap-1 pr-1">
                {f.label}
                <button onClick={f.clear} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button>
              </Badge>
            ))}
            <button onClick={clearAllFilters} className="text-sm text-primary hover:underline flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> Clear all
            </button>
          </div>
        )}

        {/* Filter Panel */}
        {showFilters && (
          <Card className="mb-6 border-border/50">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
                  <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Make</label>
                  <Select value={make} onValueChange={(v) => { setMake(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="All Makes" /></SelectTrigger>
                    <SelectContent>
                      {MAKES.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Body Type</label>
                  <Select value={bodyType} onValueChange={(v) => { setBodyType(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="All Body Types" /></SelectTrigger>
                    <SelectContent>
                      {BODY_TYPES.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Fuel Type</label>
                  <Select value={fuelType} onValueChange={(v) => { setFuelType(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="All Fuel Types" /></SelectTrigger>
                    <SelectContent>
                      {FUEL_TYPES.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Transmission</label>
                  <Select value={transmission} onValueChange={(v) => { setTransmission(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                    <SelectContent>
                      {TRANSMISSIONS.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Year From</label>
                  <Select value={yearMin} onValueChange={(v) => { setYearMin(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 20 }, (_, i) => 2025 - i).map((y) => (
                        <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Year To</label>
                  <Select value={yearMax} onValueChange={(v) => { setYearMax(v); setPage(1); }}>
                    <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 20 }, (_, i) => 2025 - i).map((y) => (
                        <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Min Price</label>
                    <Input placeholder="0" type="number" value={priceMin} onChange={(e) => { setPriceMin(e.target.value); setPage(1); }} />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Max Price</label>
                    <Input placeholder="Any" type="number" value={priceMax} onChange={(e) => { setPriceMax(e.target.value); setPage(1); }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            {loading ? 'Searching...' : `Showing ${vehicles.length} of ${total} vehicles`}
          </p>
        </div>

        {/* Vehicle Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="h-48 w-full rounded-t-lg" />
                <Skeleton className="h-20 w-full rounded-b-lg" />
              </div>
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="text-center py-16">
            <Car className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground">No vehicles found</h3>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search terms</p>
            <Button variant="outline" className="mt-4" onClick={clearAllFilters}>Clear All Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {vehicles.map((vehicle) => {
              const images = parseImages(vehicle.images);
              const isWishlisted = wishlistIds.has(vehicle.id);
              return (
                <Card
                  key={vehicle.id}
                  className="vehicle-card-hover cursor-pointer overflow-hidden border border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
                  onClick={() => useNavigationStore.getState().navigate('vehicle-detail', { id: vehicle.id })}
                >
                  <div className="relative h-48 overflow-hidden bg-muted">
                    <img
                      src={images[0] || '/placeholder-car.png'}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {vehicle.isFeatured && <Badge className="bg-amber-500 text-white text-xs">Featured</Badge>}
                      <Badge className={cn('text-xs', getConditionColor(vehicle.condition))}>{vehicle.condition}</Badge>
                      {vehicle.category && <Badge variant="secondary" className="text-xs bg-white/90">{vehicle.category}</Badge>}
                    </div>
                    {/* Wishlist button */}
                    <button
                      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors shadow-sm"
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(vehicle.id); }}
                    >
                      <Heart className={cn('w-4 h-4 transition-colors', isWishlisted ? 'fill-red-500 text-red-500' : 'text-muted-foreground')} />
                    </button>
                    {vehicle.isRentalAvailable && (
                      <Badge className="absolute bottom-2 left-2 bg-emerald-600 text-white text-xs">
                        <Car className="w-3 h-3 mr-1" />Rent Available
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm line-clamp-1">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                        {vehicle.variant && <p className="text-xs text-muted-foreground truncate">{vehicle.variant}</p>}
                      </div>
                    </div>
                    <p className="text-primary font-bold text-lg mt-1">{formatPKR(vehicle.price)}</p>
                    <Separator className="my-2" />
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {vehicle.mileage && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Gauge className="w-3 h-3" />{vehicle.mileage.toLocaleString()} km
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Fuel className="w-3 h-3" />{vehicle.fuelType}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Cog className="w-3 h-3" />{vehicle.transmission}
                      </span>
                    </div>
                    {vehicle.registrationCity && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="w-3 h-3" />{vehicle.registrationCity}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? 'default' : 'outline'}
                    size="sm"
                    className="w-9 h-9 p-0"
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}