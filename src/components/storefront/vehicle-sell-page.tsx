'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Upload,
  Video,
  RotateCcw,
  Camera,
  DollarSign,
  Phone,
  MessageCircle,
  Mail,
  ImageIcon,
  Sparkles,
  X,
  Plus,
} from 'lucide-react';

// ─── Constants ───────────────────────────────────────────────────────
const MAKES = [
  'Toyota', 'Honda', 'Suzuki', 'Mercedes-Benz', 'BMW', 'Hyundai', 'Kia',
  'Audi', 'BYD', 'Audi', 'Nissan', 'Mitsubishi', 'United Autos', 'Prince',
  'Changan', 'Proton', 'Haval', 'FAW', 'DFSK', 'Land Rover', 'Porsche', 'Lexus',
];

const BODY_TYPES = [
  'Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Pickup',
  'Van', 'Minivan', 'Wagon', 'Crossover', 'MPV', 'Truck',
];

const CONDITIONS = ['New', 'Like New', 'Excellent', 'Good', 'Fair', 'Needs Work'];

const TRANSMISSIONS = ['Automatic', 'Manual', 'CVT', 'DCT', 'AMT'];

const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'LPG'];

const DRIVE_TYPES = ['FWD', 'RWD', 'AWD', '4WD'];

const REGISTRATION_CITIES = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad',
];

const YEARS = Array.from({ length: 30 }, (_, i) => 2025 - i);

const FEATURES_LIST = [
  { id: 'abs', label: 'ABS' },
  { id: 'airbags', label: 'Airbags' },
  { id: 'cruise', label: 'Cruise Control' },
  { id: 'nav', label: 'Navigation' },
  { id: 'sunroof', label: 'Sunroof' },
  { id: 'leather', label: 'Leather Seats' },
  { id: 'heated-seats', label: 'Heated Seats' },
  { id: 'sensors', label: 'Parking Sensors' },
  { id: 'camera', label: 'Reverse Camera' },
  { id: 'alloys', label: 'Alloy Wheels' },
  { id: 'bluetooth', label: 'Bluetooth' },
  { id: 'carplay', label: 'Apple CarPlay' },
  { id: 'android-auto', label: 'Android Auto' },
  { id: 'led', label: 'LED Headlights' },
  { id: 'push-start', label: 'Push Start' },
  { id: 'climate', label: 'Climate Control' },
];

const UPLOAD_SLOTS = Array.from({ length: 6 }, (_, i) => i);

// ─── Form State Interface ───────────────────────────────────────────
interface FormData {
  title: string;
  make: string;
  model: string;
  year: string;
  variant: string;
  bodyType: string;
  condition: string;
  mileage: string;
  transmission: string;
  fuelType: string;
  engineSize: string;
  driveType: string;
  exteriorColor: string;
  interiorColor: string;
  vin: string;
  registrationCity: string;
  registrationNumber: string;
  location: string;
  description: string;
  features: string[];
  price: string;
  negotiable: boolean;
  financeAvailable: boolean;
  exchangePossible: boolean;
  contactPhone: boolean;
  contactWhatsApp: boolean;
  contactEmail: boolean;
}

const initialFormData: FormData = {
  title: '',
  make: '',
  model: '',
  year: '',
  variant: '',
  bodyType: '',
  condition: '',
  mileage: '',
  transmission: '',
  fuelType: '',
  engineSize: '',
  driveType: '',
  exteriorColor: '',
  interiorColor: '',
  vin: '',
  registrationCity: '',
  registrationNumber: '',
  location: '',
  description: '',
  features: [],
  price: '',
  negotiable: true,
  financeAvailable: false,
  exchangePossible: false,
  contactPhone: true,
  contactWhatsApp: true,
  contactEmail: false,
};

// ─── Step Indicator ─────────────────────────────────────────────────
function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { num: 1, label: 'Basic Info' },
    { num: 2, label: 'Media & Features' },
    { num: 3, label: 'Pricing & Options' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between relative">
        {/* Background line */}
        <div className="absolute top-5 left-0 right-0 h-[2px] bg-border/50" />
        <div
          className="absolute top-5 left-0 h-[2px] gradient-blue-silver transition-all duration-500"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step) => (
          <div key={step.num} className="relative flex flex-col items-center z-10">
            <div
              className={cn(
                'h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 border-2',
                currentStep > step.num
                  ? 'gradient-blue border-transparent text-white glow-blue'
                  : currentStep === step.num
                    ? 'gradient-blue border-transparent text-white glow-blue'
                    : 'glass-card border-border/30 text-muted-foreground'
              )}
            >
              {currentStep > step.num ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                step.num
              )}
            </div>
            <span
              className={cn(
                'text-xs mt-2 font-medium transition-colors duration-300',
                currentStep >= step.num ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Form Field Wrapper ─────────────────────────────────────────────
function FormField({
  label,
  children,
  className,
  required,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className="text-sm text-muted-foreground">
        {label}
        {required && <span className="text-primary ml-0.5">*</span>}
      </Label>
      {children}
    </div>
  );
}

// ─── Step 1: Basic Information ──────────────────────────────────────
function StepBasicInfo({ form, onChange, onArrayChange }: {
  form: FormData;
  onChange: (key: keyof FormData, value: string) => void;
  onArrayChange: (key: keyof FormData, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <Car className="h-4 w-4 text-primary" />
          Vehicle Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormField label="Listing Title" className="sm:col-span-2 lg:col-span-3" required>
            <Input
              value={form.title}
              onChange={(e) => onChange('title', e.target.value)}
              placeholder="e.g. Toyota Corolla 2024 XLi - Excellent Condition"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Make" required>
            <Select value={form.make} onValueChange={(v) => onChange('make', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select make" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {MAKES.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Model" required>
            <Input
              value={form.model}
              onChange={(e) => onChange('model', e.target.value)}
              placeholder="e.g. Corolla, Civic, Alto"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Year" required>
            <Select value={form.year} onValueChange={(v) => onChange('year', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Variant">
            <Input
              value={form.variant}
              onChange={(e) => onChange('variant', e.target.value)}
              placeholder="e.g. XLi, VTi, VXR"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Body Type" required>
            <Select value={form.bodyType} onValueChange={(v) => onChange('bodyType', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {BODY_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Condition" required>
            <Select value={form.condition} onValueChange={(v) => onChange('condition', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {CONDITIONS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Mileage (km)" required>
            <Input
              type="number"
              value={form.mileage}
              onChange={(e) => onChange('mileage', e.target.value)}
              placeholder="e.g. 25000"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Transmission" required>
            <Select value={form.transmission} onValueChange={(v) => onChange('transmission', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {TRANSMISSIONS.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Fuel Type" required>
            <Select value={form.fuelType} onValueChange={(v) => onChange('fuelType', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {FUEL_TYPES.map((f) => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Engine Size (cc)">
            <Input
              type="number"
              value={form.engineSize}
              onChange={(e) => onChange('engineSize', e.target.value)}
              placeholder="e.g. 1300"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Drive Type">
            <Select value={form.driveType} onValueChange={(v) => onChange('driveType', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {DRIVE_TYPES.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground mb-4">Colors & Registration</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormField label="Exterior Color">
            <Input
              value={form.exteriorColor}
              onChange={(e) => onChange('exteriorColor', e.target.value)}
              placeholder="e.g. Pearl White"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Interior Color">
            <Input
              value={form.interiorColor}
              onChange={(e) => onChange('interiorColor', e.target.value)}
              placeholder="e.g. Black Fabric"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="VIN (Vehicle Identification Number)">
            <Input
              value={form.vin}
              onChange={(e) => onChange('vin', e.target.value)}
              placeholder="e.g. 1HGBH41JXMN109186"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>

          <FormField label="Registration City">
            <Select value={form.registrationCity} onValueChange={(v) => onChange('registrationCity', v)}>
              <SelectTrigger className="glass-card border-border/30 bg-transparent">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/30">
                {REGISTRATION_CITIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Registration Number">
            <Input
              value={form.registrationNumber}
              onChange={(e) => onChange('registrationNumber', e.target.value)}
              placeholder="e.g. ABC-1234"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50 uppercase"
            />
          </FormField>

          <FormField label="Location" required>
            <Input
              value={form.location}
              onChange={(e) => onChange('location', e.target.value)}
              placeholder="e.g. DHA Phase 5, Lahore"
              className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50"
            />
          </FormField>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <FormField label="Description" required className="mb-0">
          <Textarea
            value={form.description}
            onChange={(e) => onChange('description', e.target.value)}
            placeholder="Describe your vehicle in detail — features, history, modifications, reason for selling, etc."
            className="glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/50 min-h-[120px] resize-none"
          />
        </FormField>
      </div>
    </div>
  );
}

// ─── Step 2: Media & Features ───────────────────────────────────────
function StepMediaFeatures({ form, onToggleFeature }: {
  form: FormData;
  onToggleFeature: (featureId: string) => void;
}) {
  const [uploadedImages, setUploadedImages] = useState<number>(0);

  const handleUploadClick = () => {
    const remaining = 30 - uploadedImages;
    if (remaining <= 0) {
      toast.error('Maximum 30 photos allowed');
      return;
    }
    // Simulate upload
    const toAdd = Math.min(3, remaining);
    setUploadedImages((prev) => prev + toAdd);
    toast.success(`${toAdd} photo(s) added (${uploadedImages + toAdd}/30)`);
  };

  const handleRemoveImage = (index: number) => {
    if (index < uploadedImages) {
      setUploadedImages((prev) => prev - 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" />
            Photos
          </h3>
          <Badge variant="secondary" className="text-xs bg-primary/10 text-primary/80">
            {uploadedImages}/30
          </Badge>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: Math.max(6, uploadedImages + 2) }).map((_, i) => {
            if (i < uploadedImages) {
              return (
                <div
                  key={i}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden glass-card group"
                >
                  <div className="absolute inset-0 gradient-blue-silver opacity-60" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Car className="h-6 w-6 text-white/60" />
                  </div>
                  <button
                    onClick={() => handleRemoveImage(i)}
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                  {i === 0 && (
                    <Badge className="absolute bottom-1.5 left-1.5 text-[9px] h-4 px-1 gradient-gold text-accent-foreground border-0">
                      Cover
                    </Badge>
                  )}
                </div>
              );
            }

            if (i === uploadedImages && uploadedImages < 30) {
              return (
                <button
                  key={i}
                  onClick={handleUploadClick}
                  className="aspect-[4/3] rounded-lg border-2 border-dashed border-border/40 flex flex-col items-center justify-center gap-1.5 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group"
                >
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Plus className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[10px] text-muted-foreground">Add Photo</span>
                </button>
              );
            }

            return null;
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="text-[10px] border-border/30">
            Up to 30 photos
          </Badge>
          <Badge variant="outline" className="text-[10px] border-border/30">
            4K supported
          </Badge>
          <span className="text-muted-foreground/60">
            Drag & drop or click to upload
          </span>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <Video className="h-4 w-4 text-primary" />
          Video & 360° Views
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button className="glass-card rounded-lg p-4 flex items-center gap-3 hover:border-primary/30 transition-all duration-200 group border border-transparent hover:border-border/30">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">Upload Video</p>
              <p className="text-[10px] text-muted-foreground">Video Walkaround</p>
            </div>
          </button>

          <button className="glass-card rounded-lg p-4 flex items-center gap-3 hover:border-primary/30 transition-all duration-200 group border border-transparent hover:border-border/30">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <RotateCcw className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">360° Interior</p>
              <p className="text-[10px] text-muted-foreground">Interior View</p>
            </div>
          </button>

          <button className="glass-card rounded-lg p-4 flex items-center gap-3 hover:border-primary/30 transition-all duration-200 group border border-transparent hover:border-border/30">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Camera className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">360° Exterior</p>
              <p className="text-[10px] text-muted-foreground">Exterior View</p>
            </div>
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Features
          </h3>
          <Badge variant="secondary" className="text-xs bg-primary/10 text-primary/80">
            {form.features.length} selected
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
          {FEATURES_LIST.map((feature) => (
            <label
              key={feature.id}
              className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-primary/5 transition-colors cursor-pointer group"
            >
              <Checkbox
                checked={form.features.includes(feature.id)}
                onCheckedChange={() => onToggleFeature(feature.id)}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {feature.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 3: Pricing & Options ──────────────────────────────────────
function StepPricing({ form, onChange, onToggle }: {
  form: FormData;
  onChange: (key: keyof FormData, value: string) => void;
  onToggle: (key: 'negotiable' | 'financeAvailable' | 'exchangePossible' | 'contactPhone' | 'contactWhatsApp' | 'contactEmail') => void;
}) {
  const numericPrice = form.price ? parseInt(form.price.replace(/,/g, ''), 10) || 0 : 0;
  const formattedPrice = numericPrice > 0 ? new Intl.NumberFormat('en-PK').format(numericPrice) : '';

  const handlePriceChange = (val: string) => {
    const raw = val.replace(/[^0-9]/g, '');
    onChange('price', raw);
  };

  const handlePriceBlur = () => {
    if (formattedPrice) {
      onChange('price', formattedPrice);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-primary" />
          Pricing
        </h3>

        <div className="max-w-md mx-auto text-center space-y-4">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">
              PKR
            </span>
            <Input
              type="text"
              inputMode="numeric"
              value={formattedPrice || form.price}
              onChange={(e) => handlePriceChange(e.target.value)}
              onBlur={handlePriceBlur}
              placeholder="0"
              className="h-16 text-3xl font-bold text-center pl-16 pr-16 glass-card border-border/30 bg-transparent placeholder:text-muted-foreground/30 gradient-text"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Enter your asking price in Pakistani Rupees
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Negotiable</p>
                <p className="text-xs text-muted-foreground">Allow buyers to make offers</p>
              </div>
            </div>
            <Switch
              checked={form.negotiable}
              onCheckedChange={() => onToggle('negotiable')}
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Finance Available</p>
                <p className="text-xs text-muted-foreground">Buyers can apply for auto loan</p>
              </div>
            </div>
            <Switch
              checked={form.financeAvailable}
              onCheckedChange={() => onToggle('financeAvailable')}
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <Car className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Exchange Possible</p>
                <p className="text-xs text-muted-foreground">Accept vehicle trade-in offers</p>
              </div>
            </div>
            <Switch
              checked={form.exchangePossible}
              onCheckedChange={() => onToggle('exchangePossible')}
            />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <h3 className="text-base font-semibold text-foreground mb-5">Contact Preferences</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Choose how buyers can contact you
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Phone className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Phone Call</p>
                <p className="text-xs text-muted-foreground">Allow direct phone calls</p>
              </div>
            </div>
            <Switch
              checked={form.contactPhone}
              onCheckedChange={() => onToggle('contactPhone')}
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">WhatsApp</p>
                <p className="text-xs text-muted-foreground">Allow WhatsApp messages</p>
              </div>
            </div>
            <Switch
              checked={form.contactWhatsApp}
              onCheckedChange={() => onToggle('contactWhatsApp')}
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Email</p>
                <p className="text-xs text-muted-foreground">Allow email inquiries</p>
              </div>
            </div>
            <Switch
              checked={form.contactEmail}
              onCheckedChange={() => onToggle('contactEmail')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────
export default function VehicleSellPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<FormData>(initialFormData);

  const handleChange = (key: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggle = (key: 'negotiable' | 'financeAvailable' | 'exchangePossible' | 'contactPhone' | 'contactWhatsApp' | 'contactEmail') => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleFeature = (featureId: string) => {
    setForm((prev) => {
      const features = prev.features.includes(featureId)
        ? prev.features.filter((f) => f !== featureId)
        : [...prev.features, featureId];
      return { ...prev, features };
    });
  };

  const validateStep = (step: number): boolean => {
    if (step === 1) {
      if (!form.title.trim()) { toast.error('Please enter a listing title'); return false; }
      if (!form.make) { toast.error('Please select a make'); return false; }
      if (!form.model.trim()) { toast.error('Please enter a model'); return false; }
      if (!form.year) { toast.error('Please select a year'); return false; }
      if (!form.bodyType) { toast.error('Please select a body type'); return false; }
      if (!form.condition) { toast.error('Please select a condition'); return false; }
      if (!form.mileage) { toast.error('Please enter mileage'); return false; }
      if (!form.transmission) { toast.error('Please select a transmission'); return false; }
      if (!form.fuelType) { toast.error('Please select a fuel type'); return false; }
      if (!form.location.trim()) { toast.error('Please enter a location'); return false; }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = () => {
    if (!form.price) {
      toast.error('Please enter a price');
      return;
    }
    const contactMethods = [];
    if (form.contactPhone) contactMethods.push('Phone');
    if (form.contactWhatsApp) contactMethods.push('WhatsApp');
    if (form.contactEmail) contactMethods.push('Email');
    if (contactMethods.length === 0) {
      toast.error('Please select at least one contact method');
      return;
    }
    toast.success('Your vehicle listing has been submitted successfully!');
    // In production, this would POST to an API
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
            <span className="gradient-text">Sell Your Vehicle</span>
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
            List your vehicle on Friends Motor and reach thousands of potential buyers across Pakistan.
          </p>
        </div>

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} />

        {/* Step Content */}
        <div className="transition-all duration-300">
          {currentStep === 1 && (
            <StepBasicInfo
              form={form}
              onChange={handleChange}
              onArrayChange={handleChange}
            />
          )}
          {currentStep === 2 && (
            <StepMediaFeatures
              form={form}
              onToggleFeature={handleToggleFeature}
            />
          )}
          {currentStep === 3 && (
            <StepPricing
              form={form}
              onChange={handleChange}
              onToggle={handleToggle}
            />
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 gap-4">
          {currentStep > 1 ? (
            <Button
              variant="outline"
              onClick={handlePrev}
              className="border-border/30 text-muted-foreground hover:text-foreground px-6"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <Button
              onClick={handleNext}
              className="gradient-blue text-white hover:opacity-90 px-6"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="w-full sm:w-auto gradient-blue text-white hover:opacity-90 px-8 py-5 text-base font-semibold glow-blue"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Submit Listing
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}