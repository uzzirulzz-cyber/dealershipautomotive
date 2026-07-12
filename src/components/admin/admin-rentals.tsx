'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarCheck, Car, Users, DollarSign, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';

interface RentalItem {
  id: string; userId: string; vehicleId: string; startDate: string; endDate: string;
  rentalType: string; totalPrice: number; securityDeposit: number; status: string;
  withChauffeur: boolean; airportPickup: boolean; vehicle?: { make: string; model: string; year: number };
  user?: { name: string; email: string };
}

const demoRentals: RentalItem[] = [
  { id: 'r1', userId: 'u1', vehicleId: 'v3', startDate: '2024-12-01', endDate: '2024-12-05', rentalType: 'daily', totalPrice: 60000, securityDeposit: 50000, status: 'active', withChauffeur: true, airportPickup: false, vehicle: { make: 'Toyota', model: 'Fortuner', year: 2023 }, user: { name: 'Sara Khan', email: 'sara@test.com' } },
  { id: 'r2', userId: 'u2', vehicleId: 'v4', startDate: '2024-12-10', endDate: '2024-12-15', rentalType: 'daily', totalPrice: 375000, securityDeposit: 100000, status: 'confirmed', withChauffeur: false, airportPickup: true, vehicle: { make: 'Mercedes', model: 'C200', year: 2023 }, user: { name: 'Hassan Ali', email: 'hassan@test.com' } },
  { id: 'r3', userId: 'u3', vehicleId: 'v7', startDate: '2024-11-01', endDate: '2024-11-30', rentalType: 'monthly', totalPrice: 180000, securityDeposit: 75000, status: 'completed', withChauffeur: false, airportPickup: false, vehicle: { make: 'Hyundai', model: 'Tucson', year: 2024 }, user: { name: 'Zain Malik', email: 'zain@test.com' } },
  { id: 'r4', userId: 'u4', vehicleId: 'v1', startDate: '2024-12-20', endDate: '2024-12-22', rentalType: 'daily', totalPrice: 16000, securityDeposit: 30000, status: 'pending', withChauffeur: false, airportPickup: true, vehicle: { make: 'Toyota', model: 'Corolla', year: 2024 }, user: { name: 'Fatima Noor', email: 'fatima@test.com' } },
  { id: 'r5', userId: 'u5', vehicleId: 'v3', startDate: '2024-10-15', endDate: '2024-10-20', rentalType: 'weekly', totalPrice: 70000, securityDeposit: 50000, status: 'completed', vehicle: { make: 'Toyota', model: 'Fortuner', year: 2023 }, user: { name: 'Usman Sheikh', email: 'usman@test.com' } },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);
const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  active: 'bg-primary/10 text-primary',
  completed: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function AdminRentals() {
  const [rentals, setRentals] = useState<RentalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<RentalItem | null>(null);

  useEffect(() => {
    fetch('/api/rentals').then(r => r.json()).then(d => { if (d.data?.length) setRentals(d.data); else setRentals(demoRentals); setLoading(false); }).catch(() => { setRentals(demoRentals); setLoading(false); });
  }, []);

  const filtered = statusFilter === 'all' ? rentals : rentals.filter(r => r.status === statusFilter);

  const updateStatus = (id: string, status: string) => {
    setRentals(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    toast.success(`Rental ${status}`);
  };

  const stats = [
    { label: 'Active Rentals', value: rentals.filter(r => r.status === 'active').length, icon: CalendarCheck, color: 'text-primary' },
    { label: 'Pending', value: rentals.filter(r => r.status === 'pending').length, icon: Clock, color: 'text-amber-600' },
    { label: 'Completed', value: rentals.filter(r => r.status === 'completed').length, icon: CheckCircle, color: 'text-emerald-600' },
    { label: 'Revenue', value: fmt(rentals.reduce((a, r) => a + r.totalPrice, 0)), icon: DollarSign, color: 'text-foreground' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Rental Management</h1>
          <p className="text-sm text-muted-foreground">Manage all rental bookings</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Filter Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {['pending','confirmed','active','completed','cancelled','overdue'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <s.icon className={`h-8 w-8 ${s.color}`} />
            <div><p className="text-xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>ID</TableHead><TableHead>Customer</TableHead><TableHead>Vehicle</TableHead>
                  <TableHead>Dates</TableHead><TableHead>Type</TableHead><TableHead>Total</TableHead>
                  <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No rentals found</TableCell></TableRow>
                  ) : filtered.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">#{r.id.slice(-6)}</TableCell>
                      <TableCell>
                        <p className="font-medium">{r.user?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{r.user?.email}</p>
                      </TableCell>
                      <TableCell>{r.vehicle ? `${r.vehicle.year} ${r.vehicle.make} ${r.vehicle.model}` : 'N/A'}</TableCell>
                      <TableCell className="text-sm">
                        <p>{new Date(r.startDate).toLocaleDateString()}</p>
                        <p className="text-muted-foreground">→ {new Date(r.endDate).toLocaleDateString()}</p>
                      </TableCell>
                      <TableCell><Badge variant="secondary">{r.rentalType}</Badge></TableCell>
                      <TableCell className="font-medium">{fmt(r.totalPrice)}</TableCell>
                      <TableCell><Badge className={statusColors[r.status] || ''} variant="secondary">{r.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {r.status === 'pending' && <Button size="sm" variant="ghost" onClick={() => updateStatus(r.id, 'confirmed')}><CheckCircle className="h-4 w-4 text-primary" /></Button>}
                          {r.status === 'confirmed' && <Button size="sm" variant="ghost" onClick={() => updateStatus(r.id, 'active')}><Car className="h-4 w-4 text-primary" /></Button>}
                          {r.status === 'active' && <Button size="sm" variant="ghost" onClick={() => updateStatus(r.id, 'completed')}><CheckCircle className="h-4 w-4 text-emerald-600" /></Button>}
                          {!['completed','cancelled'].includes(r.status) && <Button size="sm" variant="ghost" onClick={() => updateStatus(r.id, 'cancelled')}><XCircle className="h-4 w-4 text-destructive" /></Button>}
                          <Button size="sm" variant="ghost" onClick={() => setSelected(r)}><Eye className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Rental Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Booking ID</p><p className="font-mono">#{selected.id.slice(-6)}</p></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[selected.status]} variant="secondary">{selected.status}</Badge></div>
                <div><p className="text-muted-foreground">Customer</p><p className="font-medium">{selected.user?.name}</p></div>
                <div><p className="text-muted-foreground">Vehicle</p><p>{selected.vehicle ? `${selected.vehicle.make} ${selected.vehicle.model}` : 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Start Date</p><p>{new Date(selected.startDate).toLocaleDateString()}</p></div>
                <div><p className="text-muted-foreground">End Date</p><p>{new Date(selected.endDate).toLocaleDateString()}</p></div>
                <div><p className="text-muted-foreground">Rental Type</p><p className="capitalize">{selected.rentalType}</p></div>
                <div><p className="text-muted-foreground">Total Price</p><p className="font-bold">{fmt(selected.totalPrice)}</p></div>
                <div><p className="text-muted-foreground">Security Deposit</p><p>{fmt(selected.securityDeposit)}</p></div>
                <div><p className="text-muted-foreground">Chauffeur</p><p>{selected.withChauffeur ? 'Yes' : 'No'}</p></div>
                <div><p className="text-muted-foreground">Airport Pickup</p><p>{selected.airportPickup ? 'Yes' : 'No'}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}