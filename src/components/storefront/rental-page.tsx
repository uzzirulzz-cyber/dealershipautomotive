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
  Car,
  Calendar,
  Clock,
  MapPin,
  User,
  Shield,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Search,
  ChevronRight,
  Fuel,
  Gauge,
  Cog,
  Phone,
  DollarSign,
  Info,
  FileText,
  Truck,
  Home,
  Building2,
} from 'lucide-react';

function formatPKR(price: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(price)}`;
}

function parseImages(images?: string | string[]): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch { return []; }
}

const RENTAL_OPTIONS = [
  {
    type: 'daily',
    title: 'Daily Rental',
    desc: 'Perfect for short trips and daily commutes',
    price: 'Starting from PKR 5,000/day',
    icon: Clock,
    color: 'emerald',
  },
  {
    type: 'weekly',
    title: 'Weekly Rental',
    desc: 'Great for business trips and weekly errands',
    price: 'Starting from PKR 25,000/week',
    icon: Calendar,
    color: 'amber',
  },
  {
    type: 'monthly',
    title: 'Monthly Rental',
    desc: 'Best value for extended use',
    price: 'Starting from PKR 80,000/month',
    icon: Calendar,
    color: 'emerald',
  },
  {
    type: 'corporate',
    title: 'Corporate Rental',
    desc: 'Custom solutions for businesses',
    price: 'Custom pricing available',
    icon: Building2,
    color: 'amber',
  },
];

const STEPS = [
  { num: 1, title: 'Browse', desc: 'Explore our fleet of rental vehicles', icon: Search },
  { num: 2, title: 'Book', desc: 'Choose dates and make a reservation', icon: CreditCard },
  { num: 3, title: 'Pickup', desc: 'Collect your vehicle from our location', icon: Truck },
  { num: 4, title: 'Enjoy', desc: 'Drive with confidence and peace of mind', icon: CheckCircle2 },
];

export default function RentalPage() {
  const { navigate } = useNavigationStore();

  // Rental vehicles
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking form
  const [bookingVehicle, setBookingVehicle] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [rentalType, setRentalType] = useState('daily');
  const [withChauffeur, setWithChauffeur] = useState(false);
  const [airportPickup, setAirportPickup] = useState(false);
  const [pickupLocation, setPickupLocation] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Calculate total price
  const selectedVehicle = vehicles.find((v) => v.id === bookingVehicle);
  const calculateTotal = useCallback(() => {
    if (!selectedVehicle || !pickupDate || !returnDate) return 0;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    let basePrice = 0;
    if (rentalType === 'daily') basePrice = (selectedVehicle.rentalPriceDaily || 5000) * days;
    else if (rentalType === 'weekly') basePrice = (selectedVehicle.rentalPriceWeekly || 25000) * Math.ceil(days / 7);
    else if (rentalType === 'monthly') basePrice = (selectedVehicle.rentalPriceMonthly || 80000) * Math.ceil(days / 30);
    else basePrice = (selectedVehicle.rentalPriceDaily || 5000) * days * 0.85;

    if (withChauffeur) basePrice += 2000 * days;
    if (airportPickup) basePrice += 3000;
    return basePrice;
  }, [selectedVehicle, pickupDate, returnDate, rentalType, withChauffeur, airportPickup]);

  const totalPrice = calculateTotal();

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/vehicles?isRentalAvailable=true&limit=20');
      const json = await res.json();
      if (json.success) {
        setVehicles(json.data.vehicles || json.data || []);
        if ((json.data.vehicles || json.data || []).length > 0) {
          setBookingVehicle((json.data.vehicles || json.data || [])[0].id);
        }
      }
    } catch { toast.error('Failed to load rental vehicles'); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const handleBook = async () => {
    if (!bookingVehicle || !pickupDate || !returnDate) {
      toast.error('Please fill all required fields');
      return;
    }
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    if (end <= start) {
      toast.error('Return date must be after pickup date');
      return;
    }
    setBookingLoading(true);
    try {
      const res = await fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: bookingVehicle,
          startDate: pickupDate,
          endDate: returnDate,
          rentalType,
          withChauffeur,
          airportPickup,
          pickupLocation: pickupLocation || 'Friends Motor Office',
          totalPrice,
          securityDeposit: Math.round(totalPrice * 0.2),
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Rental booking confirmed!');
        setPickupDate(''); setReturnDate(''); setPickupLocation('');
        setWithChauffeur(false); setAirportPickup(false);
      } else {
        toast.error(json.error || 'Booking failed');
      }
    } catch { toast.error('Network error'); } finally { setBookingLoading(false); }
  };

  // Set min dates
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 text-white py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold">Car Rental Service</h1>
          <p className="text-emerald-200 mt-1">Rent from our premium fleet with flexible plans</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Rental Options */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold mb-4">Rental Plans</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RENTAL_OPTIONS.map((opt) => (
              <Card
                key={opt.type}
                className={cn(
                  'border-2 cursor-pointer transition-all hover:shadow-md',
                  rentalType === opt.type
                    ? 'border-primary shadow-md'
                    : 'border-border/50 hover:border-primary/30'
                )}
                onClick={() => setRentalType(opt.type)}
              >
                <CardContent className="p-5">
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-3',
                    opt.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  )}>
                    <opt.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg">{opt.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
                  <p className="text-primary font-bold text-sm mt-3">{opt.price}</p>
                  {rentalType === opt.type && (
                    <Badge className="mt-2 bg-primary text-primary-foreground">Selected</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Available Vehicles */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold mb-4">Available Vehicles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 w-full rounded-lg" />)
            ) : vehicles.length === 0 ? (
              <p className="text-muted-foreground col-span-full py-8 text-center">No rental vehicles available at the moment</p>
            ) : (
              vehicles.map((v) => {
                const images = parseImages(v.images);
                return (
                  <Card
                    key={v.id}
                    className="vehicle-card-hover cursor-pointer overflow-hidden border border-border/50 hover:shadow-md transition-all"
                    onClick={() => { setBookingVehicle(v.id); document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' }); }}
                  >
                    <div className="relative h-40 bg-muted">
                      <img src={images[0] || '/placeholder-car.png'} alt="" className="w-full h-full object-cover" />
                      {v.isFeatured && <Badge className="absolute top-2 left-2 bg-amber-500 text-white text-xs">Featured</Badge>}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-semibold text-sm">{v.year} {v.make} {v.model}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{v.fuelType}</span>
                        <span className="flex items-center gap-1"><Cog className="w-3 h-3" />{v.transmission}</span>
                      </div>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {v.rentalPriceDaily && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="w-3 h-3 mr-1" />{formatPKR(v.rentalPriceDaily)}/day
                          </Badge>
                        )}
                        {v.rentalPriceWeekly && (
                          <Badge variant="outline" className="text-xs">
                            <Calendar className="w-3 h-3 mr-1" />{formatPKR(v.rentalPriceWeekly)}/week
                          </Badge>
                        )}
                        {v.rentalPriceMonthly && (
                          <Badge variant="outline" className="text-xs">
                            <Calendar className="w-3 h-3 mr-1" />{formatPKR(v.rentalPriceMonthly)}/mo
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </section>

        {/* Booking Form */}
        <section id="booking-form">
          <Card className="border-2 border-primary/20 bg-emerald-50/30 dark:bg-emerald-950/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />Book a Vehicle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Select Vehicle *</label>
                  <Select value={bookingVehicle} onValueChange={setBookingVehicle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a vehicle" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto">
                      {vehicles.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.year} {v.make} {v.model} - {formatPKR(v.rentalPriceDaily || 0)}/day
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Rental Type *</label>
                  <Select value={rentalType} onValueChange={setRentalType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Pickup Date *</label>
                  <Input type="date" min={today} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Return Date *</label>
                  <Input type="date" min={pickupDate || today} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium mb-1 block">Pickup Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Enter pickup location or use default"
                      className="pl-10"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <Switch checked={withChauffeur} onCheckedChange={setWithChauffeur} />
                  <div>
                    <p className="text-sm font-medium">With Chauffeur</p>
                    <p className="text-xs text-muted-foreground">+PKR 2,000/day</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <Switch checked={airportPickup} onCheckedChange={setAirportPickup} />
                  <div>
                    <p className="text-sm font-medium">Airport Pickup</p>
                    <p className="text-xs text-muted-foreground">+PKR 3,000 one-time</p>
                  </div>
                </div>
              </div>

              {/* Price Summary */}
              {selectedVehicle && pickupDate && returnDate && (
                <div className="bg-background rounded-xl p-4 border">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />Price Summary
                  </h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Base Rental</span>
                      <span>{formatPKR(totalPrice - (withChauffeur ? 2000 * Math.max(1, Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24))) : 0) - (airportPickup ? 3000 : 0))}</span>
                    </div>
                    {withChauffeur && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Chauffeur</span>
                        <span>+{formatPKR(2000 * Math.max(1, Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24))))}</span>
                      </div>
                    )}
                    {airportPickup && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Airport Pickup</span>
                        <span>+{formatPKR(3000)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Security Deposit (20%)</span>
                      <span>{formatPKR(Math.round(totalPrice * 0.2))}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{formatPKR(totalPrice)}</span>
                    </div>
                  </div>
                </div>
              )}

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6 text-lg"
                onClick={handleBook}
                disabled={bookingLoading || !bookingVehicle || !pickupDate || !returnDate}
              >
                {bookingLoading ? 'Processing...' : <><CreditCard className="w-5 h-5 mr-2" />Confirm Booking - {totalPrice > 0 ? formatPKR(totalPrice) : 'Select dates'}</>}
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* How It Works */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-center">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, idx) => (
              <div key={step.num} className="text-center relative">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 relative z-10">
                  <step.icon className="w-7 h-7" />
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-emerald-300" />
                )}
                <div className="absolute -top-2 -right-2 sm:right-auto sm:-left-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold z-20">
                  {step.num}
                </div>
                <h3 className="font-bold text-lg">{step.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Rental Requirements */}
        <section>
          <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                <FileText className="w-5 h-5" />Rental Requirements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: Shield, title: 'Valid License', desc: 'A valid driving license (at least 1 year old) is required for all rentals.' },
                  { icon: User, title: 'Age Requirement', desc: 'Minimum age of 21 years for regular rentals, 25 years for luxury vehicles.' },
                  { icon: CreditCard, title: 'Security Deposit', desc: 'A refundable security deposit of 20% of the total rental amount is required.' },
                  { icon: FileText, title: 'Documents', desc: 'CNIC/Passport copy and a utility bill for address verification.' },
                ].map((req) => (
                  <div key={req.title} className="flex gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                      <req.icon className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{req.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{req.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

