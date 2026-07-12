'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Plus, LayoutGrid, List, Car, CheckCircle, XCircle, Package, Pencil, Trash2, Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const pkr = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);

const demoVehicles = [
  { id: '1', make: 'Toyota', model: 'Corolla', year: 2023, variant: 'XLi MT', bodyType: 'Sedan', category: 'sedan', condition: 'new', transmission: 'automatic', fuelType: 'petrol', engine: '1.3L', engineCapacity: '1300cc', mileage: 0, color: 'White', price: 4890000, status: 'active', viewsCount: 1245, inquiriesCount: 18, image: null },
  { id: '2', make: 'Honda', model: 'Civic', year: 2022, variant: 'Oriel', bodyType: 'Sedan', category: 'sedan', condition: 'used', transmission: 'automatic', fuelType: 'petrol', engine: '1.5L Turbo', engineCapacity: '1500cc', mileage: 25000, color: 'Black', price: 7200000, status: 'active', viewsCount: 987, inquiriesCount: 14, image: null },
  { id: '3', make: 'Suzuki', model: 'Alto', year: 2024, variant: 'VX', bodyType: 'Hatchback', category: 'hatchback', condition: 'new', transmission: 'manual', fuelType: 'petrol', engine: '660cc', engineCapacity: '660cc', mileage: 0, color: 'Red', price: 2350000, status: 'active', viewsCount: 876, inquiriesCount: 12, image: null },
  { id: '4', make: 'Toyota', model: 'Yaris', year: 2024, variant: 'ATIV X 1.5', bodyType: 'Sedan', category: 'sedan', condition: 'new', transmission: 'automatic', fuelType: 'petrol', engine: '1.5L', engineCapacity: '1500cc', mileage: 0, color: 'Silver', price: 5250000, status: 'active', viewsCount: 543, inquiriesCount: 7, image: null },
  { id: '5', make: 'Hyundai', model: 'Elantra', year: 2023, variant: 'GLS Sport', bodyType: 'Sedan', category: 'sedan', condition: 'used', transmission: 'automatic', fuelType: 'petrol', engine: '2.0L', engineCapacity: '2000cc', mileage: 15000, color: 'White', price: 8500000, status: 'sold', viewsCount: 654, inquiriesCount: 9, image: null },
  { id: '6', make: 'Toyota', model: 'Fortuner', year: 2023, variant: 'Sigma 4', bodyType: 'SUV', category: 'suv', condition: 'new', transmission: 'automatic', fuelType: 'diesel', engine: '2.8L', engineCapacity: '2800cc', mileage: 0, color: 'White', price: 12400000, status: 'active', viewsCount: 432, inquiriesCount: 6, image: null },
  { id: '7', make: 'Suzuki', model: 'Cultus', year: 2023, variant: 'VXR', bodyType: 'Hatchback', category: 'hatchback', condition: 'new', transmission: 'manual', fuelType: 'petrol', engine: '1000cc', engineCapacity: '1000cc', mileage: 0, color: 'Blue', price: 3050000, status: 'inactive', viewsCount: 321, inquiriesCount: 4, image: null },
  { id: '8', make: 'KIA', model: 'Sportage', year: 2024, variant: 'Alpha', bodyType: 'SUV', category: 'suv', condition: 'new', transmission: 'automatic', fuelType: 'petrol', engine: '2.0L', engineCapacity: '2000cc', mileage: 0, color: 'Gray', price: 9800000, status: 'active', viewsCount: 567, inquiriesCount: 8, image: null },
];

const statusBadge = (s: string) => {
  const map: Record<string, string> = { active: 'bg-emerald-100 text-emerald-700', sold: 'bg-amber-100 text-amber-700', inactive: 'bg-gray-100 text-gray-600' };
  return map[s] || 'bg-gray-100 text-gray-600';
};

const bodyTypeColors: Record<string, string> = { Sedan: 'bg-emerald-100 text-emerald-700', SUV: 'bg-amber-100 text-amber-700', Hatchback: 'bg-orange-100 text-orange-700', 'Pickup Truck': 'bg-red-100 text-red-700', Van: 'bg-purple-100 text-purple-700' };

const emptyForm = {
  make: '', model: '', year: new Date().getFullYear().toString(), variant: '', bodyType: '', category: '',
  condition: 'new', transmission: 'automatic', fuelType: 'petrol', engine: '', engineCapacity: '',
  mileage: '', color: '', price: '', description: '', features: '',
};

export default function DealerInventory() {
  const [vehicles, setVehicles] = useState<any[]>(demoVehicles);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriceRange, setFilterPriceRange] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchVehicles() {
      try {
        const res = await fetch('/api/vehicles?limit=50');
        const data = await res.json();
        if (data.data && data.data.length > 0) {
          setVehicles(data.data);
        }
      } catch { /* use demo data */ }
      setLoading(false);
    }
    fetchVehicles();
  }, []);

  const filtered = vehicles.filter((v) => {
    if (search && !`${v.make} ${v.model} ${v.year}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory !== 'all' && v.category !== filterCategory) return false;
    if (filterStatus !== 'all' && v.status !== filterStatus) return false;
    if (filterPriceRange !== 'all') {
      const ranges: Record<string, [number, number]> = { 'under-3m': [0, 3000000], '3m-5m': [3000000, 5000000], '5m-10m': [5000000, 10000000], 'over-10m': [10000000, Infinity] };
      const [min, max] = ranges[filterPriceRange] || [0, Infinity];
      if (v.price < min || v.price > max) return false;
    }
    return true;
  });

  const stats = {
    total: vehicles.length,
    active: vehicles.filter(v => v.status === 'active').length,
    sold: vehicles.filter(v => v.status === 'sold').length,
    inactive: vehicles.filter(v => v.status === 'inactive').length,
  };

  const handleSubmit = async () => {
    if (!form.make || !form.model || !form.price) {
      toast.error('Please fill in required fields (Make, Model, Price)');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        year: parseInt(form.year),
        mileage: form.mileage ? parseInt(form.mileage) : 0,
        price: parseInt(form.price),
        engineCapacity: form.engineCapacity || form.engine,
        status: 'active',
        isAvailable: true,
        isFeatured: false,
        currency: 'PKR',
        registrationStatus: 'registered',
        vin: `VIN${Date.now()}`,
        features: form.features,
        description: form.description,
      };
      const res = await fetch('/api/vehicles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) {
        toast.success('Vehicle added successfully!');
        setDialogOpen(false);
        setForm(emptyForm);
        if (data.data) {
          setVehicles(prev => [data.data, ...prev]);
        } else {
          setVehicles(prev => [{ id: `demo-${Date.now()}`, ...payload, viewsCount: 0, inquiriesCount: 0, image: null }, ...prev]);
        }
      } else {
        toast.error(data.error || 'Failed to add vehicle');
      }
    } catch {
      toast.error('Network error. Vehicle saved locally.');
      setVehicles(prev => [{ id: `local-${Date.now()}`, ...form, year: parseInt(form.year), price: parseInt(form.price), mileage: parseInt(form.mileage) || 0, viewsCount: 0, inquiriesCount: 0, status: 'active', image: null }, ...prev]);
      setDialogOpen(false);
      setForm(emptyForm);
    }
    setSubmitting(false);
  };

  const handleDelete = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    toast.success('Vehicle removed');
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-4 gap-4"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Vehicle Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage your vehicle listings</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Vehicle
        </Button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Vehicles', value: stats.total, icon: Car, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Active', value: stats.active, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Sold', value: stats.sold, icon: Package, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Inactive', value: stats.inactive, icon: XCircle, color: 'text-gray-500', bg: 'bg-gray-100' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="py-4">
              <CardContent className="flex items-center gap-3 px-4">
                <div className={cn('p-2 rounded-xl', s.bg)}><Icon className={cn('h-5 w-5', s.color)} /></div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="py-4">
        <CardContent className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search vehicles..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="sedan">Sedan</SelectItem>
              <SelectItem value="suv">SUV</SelectItem>
              <SelectItem value="hatchback">Hatchback</SelectItem>
              <SelectItem value="pickup">Pickup</SelectItem>
              <SelectItem value="van">Van</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPriceRange} onValueChange={setFilterPriceRange}>
            <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Price Range" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Prices</SelectItem>
              <SelectItem value="under-3m">Under 30 Lac</SelectItem>
              <SelectItem value="3m-5m">30-50 Lac</SelectItem>
              <SelectItem value="5m-10m">50 Lac - 1 Crore</SelectItem>
              <SelectItem value="over-10m">Over 1 Crore</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center border rounded-lg p-1">
            <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('grid')} className="h-8 w-8">
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('table')} className="h-8 w-8">
              <List className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">Showing {filtered.length} of {vehicles.length} vehicles</p>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((v) => (
            <Card key={v.id} className="overflow-hidden group">
              <div className="aspect-[4/3] bg-muted flex items-center justify-center relative">
                {v.image ? (
                  <img src={v.image} alt={`${v.make} ${v.model}`} className="w-full h-full object-cover" />
                ) : (
                  <Car className="h-16 w-16 text-muted-foreground/30" />
                )}
                <Badge className={cn('absolute top-3 right-3', statusBadge(v.status))}>
                  {v.status}
                </Badge>
                <Badge className={cn('absolute top-3 left-3', bodyTypeColors[v.bodyType] || 'bg-gray-100 text-gray-600')}>
                  {v.bodyType}
                </Badge>
              </div>
              <CardContent className="p-4 space-y-2">
                <div>
                  <h3 className="font-semibold text-sm">{v.make} {v.model} {v.variant && `(${v.variant})`}</h3>
                  <p className="text-xs text-muted-foreground">{v.year} • {v.transmission} • {v.fuelType}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-emerald-700">{pkr(v.price)}</p>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => handleDelete(v.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{v.viewsCount} views</span>
                  <span>{v.inquiriesCount} inquiries</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead className="hidden md:table-cell">Year</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Views</TableHead>
                    <TableHead className="hidden lg:table-cell">Inquiries</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-14 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <Car className="h-5 w-5 text-muted-foreground/50" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{v.make} {v.model}</p>
                            <p className="text-xs text-muted-foreground">{v.bodyType} • {v.transmission}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{v.year}</TableCell>
                      <TableCell className="font-medium text-sm">{pkr(v.price)}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant="secondary" className={cn('text-xs', statusBadge(v.status))}>{v.status}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{v.viewsCount}</TableCell>
                      <TableCell className="hidden lg:table-cell">{v.inquiriesCount}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => handleDelete(v.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        No vehicles found matching your filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Vehicle Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Vehicle</DialogTitle>
            <DialogDescription>Fill in the vehicle details below</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Make *</Label>
              <Input placeholder="e.g. Toyota" value={form.make} onChange={e => setForm(p => ({ ...p, make: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Model *</Label>
              <Input placeholder="e.g. Corolla" value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Input type="number" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Variant</Label>
              <Input placeholder="e.g. XLI MT" value={form.variant} onChange={e => setForm(p => ({ ...p, variant: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Body Type</Label>
              <Select value={form.bodyType} onValueChange={v => setForm(p => ({ ...p, bodyType: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sedan">Sedan</SelectItem>
                  <SelectItem value="SUV">SUV</SelectItem>
                  <SelectItem value="Hatchback">Hatchback</SelectItem>
                  <SelectItem value="Pickup Truck">Pickup Truck</SelectItem>
                  <SelectItem value="Van">Van</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedan">Sedan</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                  <SelectItem value="hatchback">Hatchback</SelectItem>
                  <SelectItem value="pickup">Pickup</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Condition</Label>
              <Select value={form.condition} onValueChange={v => setForm(p => ({ ...p, condition: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Transmission</Label>
              <Select value={form.transmission} onValueChange={v => setForm(p => ({ ...p, transmission: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="automatic">Automatic</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="cvt">CVT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fuel Type</Label>
              <Select value={form.fuelType} onValueChange={v => setForm(p => ({ ...p, fuelType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="petrol">Petrol</SelectItem>
                  <SelectItem value="diesel">Diesel</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="electric">Electric</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Engine</Label>
              <Input placeholder="e.g. 1.3L" value={form.engine} onChange={e => setForm(p => ({ ...p, engine: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Engine Capacity</Label>
              <Input placeholder="e.g. 1300cc" value={form.engineCapacity} onChange={e => setForm(p => ({ ...p, engineCapacity: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Mileage (km)</Label>
              <Input type="number" placeholder="0" value={form.mileage} onChange={e => setForm(p => ({ ...p, mileage: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <Input placeholder="e.g. White" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Price (PKR) *</Label>
              <Input type="number" placeholder="e.g. 5000000" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Features (comma-separated)</Label>
              <Input placeholder="e.g. Air Conditioning, Power Windows, ABS" value={form.features} onChange={e => setForm(p => ({ ...p, features: e.target.value }))} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea placeholder="Describe the vehicle..." rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting} className="bg-emerald-600 hover:bg-emerald-700">
              {submitting ? 'Adding...' : 'Add Vehicle'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}