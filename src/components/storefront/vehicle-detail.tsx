'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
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
  Fuel,
  Gauge,
  Cog,
  Calendar,
  Palette,
  Share2,
  Heart,
  GitCompareArrows,
  Star,
  Shield,
  MapPin,
  Car,
  Phone,
  User,
  Mail,
  Send,
  Check,
  CheckCircle2,
  FileText,
  Clock,
  MessageSquare,
  ArrowLeft,
  DollarSign,
  Tag,
  Copy,
  Building2,
} from 'lucide-react';

function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseJSON<T>(data?: string | T, fallback: T = [] as T): T {
  if (!data) return fallback;
  if (Array.isArray(data)) return data as T;
  if (typeof data === 'object') return data;
  try { return JSON.parse(data as string); } catch { return fallback; }
}

export default function VehicleDetail() {
  const { viewParams, navigate, goBack } = useNavigationStore();
  const vehicleId = viewParams.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');

  // Similar vehicles
  const [similarVehicles, setSimilarVehicles] = useState<Vehicle[]>([]);

  // Inquiry form
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [inquiryLoading, setInquiryLoading] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);

  // EMI Calculator
  const [emiLoan, setEmiLoan] = useState(0);
  const [emiRate, setEmiRate] = useState(15);
  const [emiYears, setEmiYears] = useState(5);

  // Wishlist
  const [isWishlisted, setIsWishlisted] = useState(false);

  const fetchVehicle = useCallback(async () => {
    if (!vehicleId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}`);
      const json = await res.json();
      if (json.success && json.data) {
        const v = json.data.vehicle || json.data;
        setVehicle(v);
        setEmiLoan(v.price * 0.8); // Default 80% financing
        // Load reviews
        if (json.data.reviews) setReviews(json.data.reviews);
      }
    } catch {
      toast.error('Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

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
    } catch { /* silent */ }
  }, [vehicle]);

  useEffect(() => { fetchVehicle(); }, [fetchVehicle]);
  useEffect(() => { if (vehicle) fetchSimilar(); }, [fetchSimilar]);

  const images = vehicle ? parseJSON<string[]>(vehicle.images) : [];
  const features = vehicle ? parseJSON<string[]>(vehicle.features) : [];
  const specifications = vehicle ? parseJSON<Record<string, string>>(vehicle.specifications, {}) : {};

  // EMI calculation
  const monthlyRate = emiRate / 12 / 100;
  const emi = monthlyRate > 0
    ? (emiLoan * monthlyRate * Math.pow(1 + monthlyRate, emiYears * 12)) / (Math.pow(1 + monthlyRate, emiYears * 12) - 1)
    : emiLoan / (emiYears * 12);

  const handleSubmitInquiry = async () => {
    if (!inquiryForm.name || !inquiryForm.email || !inquiryForm.message) {
      toast.error('Please fill required fields');
      return;
    }
    setInquiryLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inquiryForm,
          vehicleId: vehicleId,
          subject: `Inquiry about ${vehicle?.year} ${vehicle?.make} ${vehicle?.model}`,
          type: 'purchase',
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Inquiry sent successfully!');
        setInquiryForm({ name: '', email: '', phone: '', message: '' });
      } else {
        toast.error(json.error || 'Failed to send inquiry');
      }
    } catch { toast.error('Network error'); } finally { setInquiryLoading(false); }
  };

  const handleSubmitReview = async () => {
    setReviewLoading(true);
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'review', rating: reviewRating, comment: reviewComment }),
      });
      if (res.ok) {
        toast.success('Review submitted!');
        setReviews(prev => [...prev, { rating: reviewRating, comment: reviewComment, createdAt: new Date().toISOString(), user: { name: 'You' } }]);
        setReviewComment('');
      }
    } catch { toast.error('Failed to submit review'); } finally { setReviewLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Car className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold">Vehicle not found</h2>
        <p className="text-muted-foreground mt-1">The vehicle you&apos;re looking for doesn&apos;t exist.</p>
        <Button className="mt-4" onClick={goBack}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Back Button */}
        <Button variant="ghost" size="sm" onClick={goBack} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Listings
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Images + Details */}
          <div className="lg:col-span-3 space-y-6">
            {/* Image Gallery */}
            <Card className="overflow-hidden border-border/50">
              <div className="relative h-64 sm:h-96 bg-muted">
                <img
                  src={images[selectedImage] || '/placeholder-car.png'}
                  alt={`${vehicle.make} ${vehicle.model}`}
                  className="w-full h-full object-cover"
                />
                {vehicle.isFeatured && (
                  <Badge className="absolute top-3 left-3 bg-amber-500 text-white">Featured</Badge>
                )}
              </div>
              {images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={cn(
                        'w-16 h-12 sm:w-20 sm:h-14 rounded-md overflow-hidden border-2 shrink-0 transition-colors',
                        selectedImage === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                      )}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            {/* Tabs Section */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="specifications">Specifications</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-5 space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Description</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {vehicle.description || `This ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant || ''} is in ${vehicle.condition} condition. ${vehicle.category === 'certified' ? 'It has been thoroughly inspected and certified by our expert team. ' : ''}Contact us for more details or to schedule a test drive.`}
                      </p>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">VIN</p>
                          <p className="font-mono text-xs">{vehicle.vin}</p>
                        </div>
                      </div>
                      {vehicle.registrationNo && (
                        <div className="flex items-center gap-3">
                          <Tag className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground">Registration</p>
                            <p>{vehicle.registrationNo} {vehicle.registrationCity ? `(${vehicle.registrationCity})` : ''}</p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <Shield className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">Registration Status</p>
                          <p>{vehicle.registrationStatus}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-muted-foreground">Ownership</p>
                          <p>{vehicle.ownershipHistory || 'First Owner'}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="specifications" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                      {Object.entries(specifications).length > 0 ? (
                        Object.entries(specifications).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between py-2 border-b border-border/30">
                            <span className="text-sm text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                            <span className="text-sm font-medium">{value}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          {[
                            ['Engine', vehicle.engine || vehicle.engineCapacity || 'N/A'],
                            ['Mileage', vehicle.mileage ? `${vehicle.mileage.toLocaleString()} km` : 'N/A'],
                            ['Fuel Type', vehicle.fuelType],
                            ['Transmission', vehicle.transmission],
                            ['Body Type', vehicle.bodyType],
                            ['Color', vehicle.color || 'N/A'],
                            ['Interior Color', vehicle.interiorColor || 'N/A'],
                            ['Year', String(vehicle.year)],
                            ['Condition', vehicle.condition],
                            ['Category', vehicle.category],
                            ['VIN', vehicle.vin],
                          ].map(([label, value]) => (
                            <div key={label} className="flex items-center justify-between py-2 border-b border-border/30">
                              <span className="text-sm text-muted-foreground">{label}</span>
                              <span className="text-sm font-medium">{value}</span>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    {features.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {features.map((f) => (
                          <Badge key={f} variant="secondary" className="py-1.5 px-3 text-sm flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />{f}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {['ABS', 'Airbags', 'Power Steering', 'Power Windows', 'AC', 'Central Locking', 'Alloy Rims', 'Navigation', 'Rear Camera', 'Bluetooth', 'Keyless Entry', 'Cruise Control'].map((f) => (
                          <Badge key={f} variant="secondary" className="py-1.5 px-3 text-sm flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />{f}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-4 space-y-4">
                {/* Write Review */}
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <h3 className="font-semibold mb-3">Write a Review</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-1">
                        <span className="text-sm mr-2">Rating:</span>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <button key={i} onClick={() => setReviewRating(i + 1)}>
                            <Star className={cn('w-5 h-5 cursor-pointer', i < reviewRating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                          </button>
                        ))}
                      </div>
                      <Textarea
                        placeholder="Share your experience with this vehicle..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        rows={3}
                      />
                      <Button size="sm" onClick={handleSubmitReview} disabled={reviewLoading || !reviewComment}>
                        {reviewLoading ? 'Submitting...' : 'Submit Review'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Reviews List */}
                {reviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((r: any, i: number) => (
                    <Card key={i} className="border-border/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                            <span className="text-emerald-700 font-semibold text-xs">{(r.user?.name || 'A').charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{r.user?.name || 'Anonymous'}</p>
                            <div className="flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, si) => (
                                <Star key={si} className={cn('w-3 h-3', si < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground ml-auto">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}</span>
                        </div>
                        {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>

            {/* Similar Vehicles */}
            {similarVehicles.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-3">Similar Vehicles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {similarVehicles.map((v) => {
                    const vImgs = parseJSON<string[]>(v.images);
                    return (
                      <Card
                        key={v.id}
                        className="vehicle-card-hover cursor-pointer overflow-hidden border border-border/50 hover:shadow-md transition-all"
                        onClick={() => { navigate('vehicle-detail', { id: v.id }); window.scrollTo(0, 0); }}
                      >
                        <div className="flex">
                          <div className="w-28 h-24 bg-muted shrink-0">
                            <img src={vImgs[0] || '/placeholder-car.png'} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="p-3 min-w-0">
                            <h3 className="text-sm font-semibold line-clamp-1">{v.year} {v.make} {v.model}</h3>
                            <p className="text-primary font-bold text-sm">{formatPKR(v.price)}</p>
                            <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
                              <span>{v.fuelType}</span>
                              <span>{v.transmission}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Column - Price, Actions, Info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Title & Price */}
            <Card className="border-border/50">
              <CardContent className="p-5">
                <Badge variant="secondary" className="mb-2 capitalize">{vehicle.category} &bull; {vehicle.condition}</Badge>
                <h1 className="text-2xl font-bold">{vehicle.year} {vehicle.make} {vehicle.model}</h1>
                {vehicle.variant && <p className="text-muted-foreground">{vehicle.variant}</p>}
                <Separator className="my-3" />
                <div>
                  <p className="text-3xl font-extrabold text-primary">{formatPKR(vehicle.price)}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Estimated EMI: <span className="font-semibold text-foreground">{formatPKR(Math.round(emi))}/month</span>
                  </p>
                </div>

                {/* Quick Specs */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {[
                    { icon: Gauge, label: 'Mileage', value: vehicle.mileage ? `${vehicle.mileage.toLocaleString()} km` : 'N/A' },
                    { icon: Cog, label: 'Engine', value: vehicle.engineCapacity || vehicle.engine || 'N/A' },
                    { icon: Cog, label: 'Trans', value: vehicle.transmission },
                    { icon: Fuel, label: 'Fuel', value: vehicle.fuelType },
                    { icon: Palette, label: 'Color', value: vehicle.color || 'N/A' },
                    { icon: Calendar, label: 'Year', value: String(vehicle.year) },
                  ].map((s) => (
                    <div key={s.label} className="text-center p-2 bg-muted/50 rounded-lg">
                      <s.icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-xs font-semibold">{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold col-span-2" onClick={() => toast.success('Purchase process initiated!')}>
                    Buy Now
                  </Button>
                  <Button variant="outline" onClick={() => toast.success('Test drive request sent!')}>
                    <Calendar className="w-4 h-4 mr-2" />Test Drive
                  </Button>
                  <Button variant="outline" onClick={() => toast.success('Vehicle reserved!')}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />Reserve
                  </Button>
                  <Button
                    variant={isWishlisted ? 'default' : 'outline'}
                    onClick={() => { setIsWishlisted(!isWishlisted); toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'); }}
                  >
                    <Heart className={cn('w-4 h-4 mr-2', isWishlisted && 'fill-current')} />
                    {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                  </Button>
                  <Button variant="outline" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.info('Link copied!'); }}>
                    <Share2 className="w-4 h-4 mr-2" />Share
                  </Button>
                  <Button variant="outline" className="col-span-2" onClick={() => toast.info('Compare feature coming soon!')}>
                    <GitCompareArrows className="w-4 h-4 mr-2" />Add to Compare
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Rental Availability */}
            {vehicle.isRentalAvailable && (
              <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Car className="w-5 h-5 text-emerald-600" />Available for Rent
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    {vehicle.rentalPriceDaily && (
                      <div className="text-center p-2 bg-white dark:bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Daily</p>
                        <p className="font-bold text-primary text-sm">{formatPKR(vehicle.rentalPriceDaily)}</p>
                      </div>
                    )}
                    {vehicle.rentalPriceWeekly && (
                      <div className="text-center p-2 bg-white dark:bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Weekly</p>
                        <p className="font-bold text-primary text-sm">{formatPKR(vehicle.rentalPriceWeekly)}</p>
                      </div>
                    )}
                    {vehicle.rentalPriceMonthly && (
                      <div className="text-center p-2 bg-white dark:bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Monthly</p>
                        <p className="font-bold text-primary text-sm">{formatPKR(vehicle.rentalPriceMonthly)}</p>
                      </div>
                    )}
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('rentals')}>
                    Book This Vehicle
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Dealer Info */}
            {vehicle.dealer && (
              <Card className="border-border/50">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-3">Dealer Information</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-emerald-700" />
                    </div>
                    <div>
                      <p className="font-medium">{vehicle.dealer.companyName}</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-sm">{vehicle.dealer.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* EMI Calculator */}
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />EMI Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Loan Amount: <span className="text-primary font-bold">{formatPKR(emiLoan)}</span></label>
                  <Slider value={[emiLoan]} onValueChange={(v) => setEmiLoan(v[0])} min={100000} max={vehicle.price} step={50000} className="mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Interest Rate: <span className="text-primary font-bold">{emiRate}%</span></label>
                  <Slider value={[emiRate]} onValueChange={(v) => setEmiRate(v[0])} min={5} max={25} step={0.5} className="mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Tenure: <span className="text-primary font-bold">{emiYears} years</span></label>
                  <Slider value={[emiYears]} onValueChange={(v) => setEmiYears(v[0])} min={1} max={7} step={1} className="mt-1" />
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Monthly EMI</p>
                  <p className="text-2xl font-extrabold text-primary">{formatPKR(Math.round(emi))}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total: {formatPKR(Math.round(emi * emiYears * 12))}</p>
                </div>
              </CardContent>
            </Card>

            {/* Inquiry Form */}
            <Card className="border-border/50">
              <CardContent className="p-5">
                <h3 className="font-semibold mb-1">Interested? Send Inquiry</h3>
                <p className="text-xs text-muted-foreground mb-4">We&apos;ll get back to you within 24 hours</p>
                <div className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Your Name *" className="pl-10" value={inquiryForm.name} onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })} />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Email *" type="email" className="pl-10" value={inquiryForm.email} onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })} />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Phone" className="pl-10" value={inquiryForm.phone} onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })} />
                  </div>
                  <Textarea
                    placeholder="Your message..."
                    rows={3}
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  />
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSubmitInquiry} disabled={inquiryLoading}>
                    {inquiryLoading ? 'Sending...' : <><Send className="w-4 h-4 mr-2" />Send Inquiry</>}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}