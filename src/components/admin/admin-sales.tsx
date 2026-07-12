'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, DollarSign, Clock, CheckCircle, Eye, Plus, TrendingUp, Package } from 'lucide-react';
import { toast } from 'sonner';

interface SaleItem {
  id: string; userId: string; vehicleId: string; orderType: string;
  status: string; totalPrice: number; paymentStatus: string;
  commission: number; discount: number; tax: number;
  createdAt: string; completedAt?: string;
  vehicle?: { make: string; model: string; year: number };
  user?: { name: string; email: string };
  employee?: { name: string };
}

const demoSales: SaleItem[] = [
  { id: 's1', userId: 'u1', vehicleId: 'v1', orderType: 'purchase', status: 'completed', totalPrice: 5899000, paymentStatus: 'paid', commission: 117980, discount: 0, tax: 176970, createdAt: '2024-11-15', completedAt: '2024-11-20', vehicle: { make: 'Toyota', model: 'Corolla', year: 2024 }, user: { name: 'Sara Khan', email: 'sara@test.com' }, employee: { name: 'Ali Raza' } },
  { id: 's2', userId: 'u2', vehicleId: 'v2', orderType: 'purchase', status: 'approved', totalPrice: 8499000, paymentStatus: 'partial', commission: 169980, discount: 200000, tax: 247970, createdAt: '2024-12-01', vehicle: { make: 'Honda', model: 'Civic', year: 2024 }, user: { name: 'Hassan Ali', email: 'hassan@test.com' }, employee: { name: 'Ali Raza' } },
  { id: 's3', userId: 'u3', vehicleId: 'v4', orderType: 'purchase', status: 'processing', totalPrice: 28500000, paymentStatus: 'pending', commission: 570000, discount: 500000, tax: 840000, createdAt: '2024-12-10', vehicle: { make: 'Mercedes', model: 'C200', year: 2023 }, user: { name: 'Zain Malik', email: 'zain@test.com' } },
  { id: 's4', userId: 'u4', vehicleId: 'v6', orderType: 'trade_in', status: 'pending', totalPrice: 4749000, paymentStatus: 'pending', commission: 94980, discount: 200000, tax: 136470, createdAt: '2024-12-12', vehicle: { make: 'Toyota', model: 'Yaris', year: 2024 }, user: { name: 'Fatima Noor', email: 'fatima@test.com' } },
  { id: 's5', userId: 'u5', vehicleId: 'v5', orderType: 'purchase', status: 'completed', totalPrice: 2299000, paymentStatus: 'paid', commission: 45980, discount: 0, tax: 68970, createdAt: '2024-10-05', completedAt: '2024-10-10', vehicle: { make: 'Suzuki', model: 'Alto', year: 2024 }, user: { name: 'Usman Sheikh', email: 'usman@test.com' }, employee: { name: 'Ali Raza' } },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);
const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  completed: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};
const payColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  partial: 'bg-orange-100 text-orange-700',
  paid: 'bg-emerald-100 text-emerald-700',
  refunded: 'bg-red-100 text-red-700',
};

export default function AdminSales() {
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<SaleItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    fetch('/api/sales').then(r => r.json()).then(d => { if (d.data?.length) setSales(d.data); else setSales(demoSales); setLoading(false); }).catch(() => { setSales(demoSales); setLoading(false); });
  }, []);

  const filtered = statusFilter === 'all' ? sales : sales.filter(s => s.status === statusFilter);

  const updateStatus = (id: string, status: string) => {
    setSales(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    toast.success(`Sale ${status}`);
  };

  const totalRevenue = sales.filter(s => s.status === 'completed').reduce((a, s) => a + s.totalPrice, 0);
  const totalCommission = sales.reduce((a, s) => a + s.commission, 0);

  const pipeline = [
    { label: 'Pending', count: sales.filter(s => s.status === 'pending').length, color: 'bg-amber-500' },
    { label: 'Processing', count: sales.filter(s => s.status === 'processing').length, color: 'bg-orange-500' },
    { label: 'Approved', count: sales.filter(s => s.status === 'approved').length, color: 'bg-emerald-500' },
    { label: 'Completed', count: sales.filter(s => s.status === 'completed').length, color: 'bg-primary' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Sales Management</h1>
          <p className="text-sm text-muted-foreground">Track and manage all vehicle sales</p>
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {['pending','processing','approved','completed','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> New Sale</Button></DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Create Sale</DialogTitle></DialogHeader>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setAddOpen(false); toast.success('Sale created'); }}>
                <div><Label>Customer</Label><Select><SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger><SelectContent><SelectItem value="1">Sara Khan</SelectItem><SelectItem value="2">Hassan Ali</SelectItem></SelectContent></Select></div>
                <div><Label>Vehicle</Label><Select><SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger><SelectContent><SelectItem value="v1">2024 Toyota Corolla</SelectItem><SelectItem value="v2">2024 Honda Civic</SelectItem></SelectContent></Select></div>
                <div><Label>Payment Method</Label><Select><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bank">Bank Transfer</SelectItem><SelectItem value="cash">Cash</SelectItem><SelectItem value="card">Card</SelectItem></SelectContent></Select></div>
                <Button type="submit" className="w-full">Create Sale</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: fmt(totalRevenue), icon: DollarSign, color: 'text-primary' },
          { label: 'Commission', value: fmt(totalCommission), icon: TrendingUp, color: 'text-amber-600' },
          { label: 'Pending', value: sales.filter(s => s.status === 'pending').length, icon: Clock, color: 'text-amber-600' },
          { label: 'Completed', value: sales.filter(s => s.status === 'completed').length, icon: CheckCircle, color: 'text-emerald-600' },
        ].map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <s.icon className={`h-8 w-8 ${s.color}`} />
            <div><p className="text-xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      {/* Pipeline */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Sales Pipeline</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            {pipeline.map((stage, i) => (
              <div key={stage.label} className="flex items-center gap-2 flex-1">
                <div className="flex-1">
                  <div className={`h-10 rounded-lg ${stage.color}/20 flex items-center justify-center gap-2`}>
                    <span className="font-bold text-lg">{stage.count}</span>
                    <span className="text-xs text-muted-foreground">{stage.label}</span>
                  </div>
                </div>
                {i < pipeline.length - 1 && <Package className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Vehicle</TableHead>
                  <TableHead>Amount</TableHead><TableHead>Payment</TableHead><TableHead>Commission</TableHead>
                  <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No sales found</TableCell></TableRow>
                  ) : filtered.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs">#{s.id.slice(-6)}</TableCell>
                      <TableCell><p className="font-medium">{s.user?.name}</p><p className="text-xs text-muted-foreground">{s.user?.email}</p></TableCell>
                      <TableCell className="text-sm">{s.vehicle ? `${s.vehicle.year} ${s.vehicle.make} ${s.vehicle.model}` : 'N/A'}</TableCell>
                      <TableCell className="font-medium">{fmt(s.totalPrice)}</TableCell>
                      <TableCell><Badge className={payColors[s.paymentStatus] || ''} variant="secondary">{s.paymentStatus}</Badge></TableCell>
                      <TableCell className="text-sm">{fmt(s.commission)}</TableCell>
                      <TableCell><Badge className={statusColors[s.status] || ''} variant="secondary">{s.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {s.status === 'pending' && <Button size="sm" variant="ghost" onClick={() => updateStatus(s.id, 'processing')} title="Process"><Package className="h-4 w-4 text-primary" /></Button>}
                          {s.status === 'processing' && <Button size="sm" variant="ghost" onClick={() => updateStatus(s.id, 'approved')} title="Approve"><CheckCircle className="h-4 w-4 text-emerald-600" /></Button>}
                          {s.status === 'approved' && <Button size="sm" variant="ghost" onClick={() => updateStatus(s.id, 'completed')} title="Complete"><ShoppingCart className="h-4 w-4 text-primary" /></Button>}
                          <Button size="sm" variant="ghost" onClick={() => setSelected(s)}><Eye className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>Sale Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Order ID</p><p className="font-mono">#{selected.id.slice(-6)}</p></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[selected.status]} variant="secondary">{selected.status}</Badge></div>
                <div><p className="text-muted-foreground">Customer</p><p>{selected.user?.name}</p></div>
                <div><p className="text-muted-foreground">Vehicle</p><p>{selected.vehicle ? `${selected.vehicle.make} ${selected.vehicle.model}` : 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Total Price</p><p className="font-bold text-lg">{fmt(selected.totalPrice)}</p></div>
                <div><p className="text-muted-foreground">Commission</p><p className="text-amber-600 font-medium">{fmt(selected.commission)}</p></div>
                <div><p className="text-muted-foreground">Discount</p><p>-{fmt(selected.discount)}</p></div>
                <div><p className="text-muted-foreground">Tax</p><p>{fmt(selected.tax)}</p></div>
                <div><p className="text-muted-foreground">Payment</p><Badge className={payColors[selected.paymentStatus]} variant="secondary">{selected.paymentStatus}</Badge></div>
                <div><p className="text-muted-foreground">Sales Rep</p><p>{selected.employee?.name || 'Unassigned'}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}