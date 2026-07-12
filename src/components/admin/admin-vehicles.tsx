'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, Star, Eye, Edit, Trash2, Car as CarIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigationStore } from '@/stores/navigation';

interface VehicleItem {
  id: string; make: string; model: string; year: number; variant?: string;
  bodyType: string; category: string; transmission: string; fuelType: string;
  mileage?: number; color?: string; price: number; status: string;
  isFeatured: boolean; isRentalAvailable: boolean; viewsCount: number;
  images?: string; dealer?: { companyName?: string };
}

const demoVehicles: VehicleItem[] = [
  { id: 'v1', make: 'Toyota', model: 'Corolla', year: 2024, variant: 'Altis 1.6', bodyType: 'sedan', category: 'new', transmission: 'automatic', fuelType: 'petrol', price: 5899000, status: 'available', isFeatured: true, isRentalAvailable: false, viewsCount: 342, dealer: { companyName: 'Main Showroom' } },
  { id: 'v2', make: 'Honda', model: 'Civic', year: 2024, variant: 'Turbo RS', bodyType: 'sedan', category: 'new', transmission: 'automatic', fuelType: 'petrol', price: 8499000, status: 'available', isFeatured: true, isRentalAvailable: false, viewsCount: 567, dealer: { companyName: 'Ahmed Motors' } },
  { id: 'v3', make: 'Toyota', model: 'Fortuner', year: 2023, variant: 'Legender', bodyType: 'suv', category: 'used', transmission: 'automatic', fuelType: 'diesel', price: 12500000, status: 'available', isFeatured: true, isRentalAvailable: true, viewsCount: 891, rentalPriceDaily: 15000 },
  { id: 'v4', make: 'Mercedes', model: 'C200', year: 2023, variant: 'AMG Line', bodyType: 'sedan', category: 'luxury', transmission: 'automatic', fuelType: 'petrol', price: 28500000, status: 'available', isFeatured: true, isRentalAvailable: true, viewsCount: 1205 },
  { id: 'v5', make: 'Suzuki', model: 'Alto', year: 2024, variant: 'VXR', bodyType: 'hatchback', category: 'new', transmission: 'manual', fuelType: 'petrol', price: 2299000, status: 'available', isFeatured: false, isRentalAvailable: false, viewsCount: 234 },
  { id: 'v6', make: 'Toyota', model: 'Yaris', year: 2024, variant: 'ATIV X 1.5', bodyType: 'sedan', category: 'new', transmission: 'automatic', fuelType: 'petrol', price: 4949000, status: 'sold', isFeatured: false, isRentalAvailable: false, viewsCount: 445 },
  { id: 'v7', make: 'Hyundai', model: 'Tucson', year: 2024, variant: 'Ultimate', bodyType: 'suv', category: 'new', transmission: 'automatic', fuelType: 'petrol', price: 9299000, status: 'available', isFeatured: false, isRentalAvailable: true, viewsCount: 678 },
  { id: 'v8', make: 'BMW', model: '320i', year: 2023, bodyType: 'sedan', category: 'luxury', transmission: 'automatic', fuelType: 'petrol', price: 25000000, status: 'reserved', isFeatured: false, isRentalAvailable: false, viewsCount: 890 },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);

const statusColors: Record<string, string> = {
  available: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  sold: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  reserved: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  rented: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  maintenance: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function AdminVehicles() {
  const { navigate } = useNavigationStore();
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    fetch('/api/vehicles?limit=50')
      .then(r => r.json())
      .then(d => { if (d.data?.length) setVehicles(d.data); else setVehicles(demoVehicles); setLoading(false); })
      .catch(() => { setVehicles(demoVehicles); setLoading(false); });
  }, []);

  const filtered = vehicles.filter(v => {
    if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && v.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return `${v.make} ${v.model} ${v.year}`.toLowerCase().includes(s);
    }
    return true;
  });

  const toggleFeatured = (id: string) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, isFeatured: !v.isFeatured } : v));
    toast.success('Vehicle featured status updated');
  };

  const deleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    toast.success('Vehicle removed');
  };

  const stats = [
    { label: 'Total', value: vehicles.length, color: 'text-foreground' },
    { label: 'Available', value: vehicles.filter(v => v.status === 'available').length, color: 'text-primary' },
    { label: 'Sold', value: vehicles.filter(v => v.status === 'sold').length, color: 'text-destructive' },
    { label: 'Rented', value: vehicles.filter(v => v.status === 'rented').length, color: 'text-amber-600' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Vehicle Management</h1>
          <p className="text-sm text-muted-foreground">Manage your entire vehicle inventory</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> Add Vehicle</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add New Vehicle</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setAddOpen(false); toast.success('Vehicle added successfully'); }}>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Make *</Label><Input placeholder="Toyota" required /></div>
                <div><Label>Model *</Label><Input placeholder="Corolla" required /></div>
                <div><Label>Year *</Label><Input type="number" placeholder="2024" required /></div>
                <div><Label>Variant</Label><Input placeholder="Altis 1.6" /></div>
                <div><Label>Body Type</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{['sedan','suv','hatchback','coupe','truck','van','pickup','convertible','wagon','mpv'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Category</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{['new','used','certified','luxury','commercial','imported','export'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Transmission</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{['automatic','manual','cvt','dct'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Fuel Type</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{['petrol','diesel','hybrid','electric','cng','lpg'].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Engine</Label><Input placeholder="1.6L Dual VVT-i" /></div>
                <div><Label>Engine Capacity</Label><Input placeholder="1600cc" /></div>
                <div><Label>Mileage (km)</Label><Input type="number" placeholder="0" /></div>
                <div><Label>Color</Label><Input placeholder="White" /></div>
                <div className="col-span-2"><Label>Price (PKR) *</Label><Input type="number" placeholder="5000000" required /></div>
                <div className="col-span-2"><Label>Description</Label><Textarea placeholder="Vehicle description..." rows={3} /></div>
              </div>
              <Button type="submit" className="w-full">Add Vehicle</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <CarIcon className={`h-8 w-8 ${s.color}`} />
            <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search vehicles..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {['new','used','luxury','imported','certified','commercial'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {['available','sold','reserved','rented','maintenance'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Vehicle</TableHead><TableHead>Price</TableHead><TableHead>Category</TableHead>
                  <TableHead>Status</TableHead><TableHead>Views</TableHead><TableHead>Dealer</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No vehicles found</TableCell></TableRow>
                  ) : filtered.map(v => {
                    let imgs: string[] = [];
                    try { imgs = v.images ? JSON.parse(v.images) : []; } catch {}
                    return (
                      <TableRow key={v.id}>
                        <TableCell>
                          <button onClick={() => navigate('vehicle-detail', { id: v.id })} className="flex items-center gap-3 hover:text-primary transition-colors">
                            <div className="h-12 w-16 rounded bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                              {imgs[0] ? <img src={imgs[0]} alt="" className="h-full w-full object-cover" /> : <CarIcon className="h-5 w-5 text-muted-foreground" />}
                            </div>
                            <div className="text-left">
                              <p className="font-medium">{v.year} {v.make} {v.model}</p>
                              <p className="text-xs text-muted-foreground">{v.variant} • {v.transmission} • {v.fuelType}</p>
                            </div>
                          </button>
                        </TableCell>
                        <TableCell className="font-medium">{fmt(v.price)}</TableCell>
                        <TableCell><Badge variant="secondary">{v.category}</Badge></TableCell>
                        <TableCell><Badge className={statusColors[v.status] || ''} variant="secondary">{v.status}</Badge></TableCell>
                        <TableCell className="text-sm">{v.viewsCount}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{v.dealer?.companyName || 'Direct'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => toggleFeatured(v.id)} title={v.isFeatured ? 'Unfeature' : 'Feature'}>
                              <Star className={`h-4 w-4 ${v.isFeatured ? 'fill-amber-500 text-amber-500' : ''}`} />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => navigate('vehicle-detail', { id: v.id })}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteVehicle(v.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}