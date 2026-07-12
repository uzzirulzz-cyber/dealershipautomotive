'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { DollarSign, ShoppingCart, TrendingUp, Clock, Plus, ArrowRight, Package, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const pkr = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);

const demoSales = [
  { id: 'ORD-001', customer: 'Ahmed Khan', vehicle: 'Toyota Corolla 2023', amount: 4890000, commission: 146700, status: 'completed', date: '2025-01-15' },
  { id: 'ORD-002', customer: 'Sara Ali', vehicle: 'Honda Civic 2022', amount: 7200000, commission: 216000, status: 'completed', date: '2025-01-14' },
  { id: 'ORD-003', customer: 'Usman Malik', vehicle: 'Toyota Fortuner 2023', amount: 12400000, commission: 372000, status: 'processing', date: '2025-01-13' },
  { id: 'ORD-004', customer: 'Fatima Noor', vehicle: 'Hyundai Elantra 2023', amount: 8500000, commission: 255000, status: 'pending', date: '2025-01-12' },
  { id: 'ORD-005', customer: 'Bilal Ahmed', vehicle: 'Suzuki Alto 2024', amount: 2350000, commission: 70500, status: 'cancelled', date: '2025-01-10' },
  { id: 'ORD-006', customer: 'Hina Shah', vehicle: 'KIA Sportage 2024', amount: 9800000, commission: 294000, status: 'processing', date: '2025-01-09' },
  { id: 'ORD-007', customer: 'Kamran Raza', vehicle: 'Toyota Yaris 2024', amount: 5250000, commission: 157500, status: 'completed', date: '2025-01-08' },
  { id: 'ORD-008', customer: 'Nadia Pervez', vehicle: 'Suzuki Cultus 2023', amount: 3050000, commission: 91500, status: 'pending', date: '2025-01-07' },
];

const pipelineStages = [
  { label: 'Pending', count: 2, color: 'border-amber-400 bg-amber-50', icon: Clock },
  { label: 'Processing', count: 2, color: 'border-emerald-400 bg-emerald-50', icon: Package },
  { label: 'Completed', count: 3, color: 'border-green-500 bg-green-50', icon: CheckCircle2 },
  { label: 'Cancelled', count: 1, color: 'border-red-400 bg-red-50', icon: XCircle },
];

const statusBadge: Record<string, string> = {
  completed: 'bg-emerald-100 text-emerald-700',
  processing: 'bg-amber-100 text-amber-700',
  pending: 'bg-orange-100 text-orange-700',
  cancelled: 'bg-red-100 text-red-700',
};

const demoCustomers = [
  { id: '1', name: 'Ahmed Khan' }, { id: '2', name: 'Sara Ali' }, { id: '3', name: 'Usman Malik' },
  { id: '4', name: 'Fatima Noor' }, { id: '5', name: 'Bilal Ahmed' }, { id: '6', name: 'Hina Shah' },
];

const demoVehicles = [
  { id: '1', name: 'Toyota Corolla 2023 - PKR 4,890,000' },
  { id: '2', name: 'Honda Civic 2022 - PKR 7,200,000' },
  { id: '3', name: 'Suzuki Alto 2024 - PKR 2,350,000' },
  { id: '4', name: 'Toyota Yaris 2024 - PKR 5,250,000' },
  { id: '5', name: 'KIA Sportage 2024 - PKR 9,800,000' },
];

export default function DealerSales() {
  const [sales, setSales] = useState(demoSales);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    async function fetchSales() {
      try {
        const res = await fetch('/api/sales');
        const data = await res.json();
        if (data.data && data.data.length > 0) {
          setSales(data.data);
        }
      } catch { /* use demo */ }
      setLoading(false);
    }
    fetchSales();
  }, []);

  const filtered = sales.filter(s => filterStatus === 'all' || s.status === filterStatus);

  const summary = {
    totalSales: sales.filter(s => s.status === 'completed').length,
    revenue: sales.filter(s => s.status === 'completed').reduce((sum, s) => sum + s.amount, 0),
    commission: sales.reduce((sum, s) => sum + s.commission, 0),
    pendingOrders: sales.filter(s => s.status === 'pending' || s.status === 'processing').length,
  };

  const handleCreateSale = async () => {
    if (!selectedCustomer || !selectedVehicle) {
      toast.error('Please select a customer and vehicle');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId: selectedCustomer, vehicleId: selectedVehicle, notes }),
      });
      if (res.ok) {
        toast.success('Sale order created successfully!');
        const data = await res.json();
        if (data.data) setSales(prev => [data.data, ...prev]);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to create sale');
      }
    } catch {
      toast.error('Network error');
    }
    setSubmitting(false);
    setDialogOpen(false);
    setSelectedCustomer('');
    setSelectedVehicle('');
    setNotes('');
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Sales Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage your vehicle sales</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create Sale
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Sales', value: summary.totalSales, icon: ShoppingCart, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Revenue', value: pkr(summary.revenue), icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Commission Earned', value: pkr(summary.commission), icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Pending Orders', value: summary.pendingOrders, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="py-4">
              <CardContent className="flex items-center gap-3 px-4">
                <div className={cn('p-2 rounded-xl', s.bg)}><Icon className={cn('h-5 w-5', s.color)} /></div>
                <div className="min-w-0">
                  <p className="text-lg md:text-xl font-bold truncate">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Sales Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-600" />
            Sales Pipeline
          </CardTitle>
          <CardDescription>Orders grouped by status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {pipelineStages.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <div key={stage.label} className="relative">
                  <div className={cn('border-l-4 rounded-r-xl p-4', stage.color)}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{stage.label}</span>
                    </div>
                    <p className="text-3xl font-bold">{stage.count}</p>
                    <p className="text-xs text-muted-foreground mt-1">orders</p>
                  </div>
                  {idx < pipelineStages.length - 1 && (
                    <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sales Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>All Sales</CardTitle>
              <CardDescription>Complete order history</CardDescription>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Filter Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="hidden md:table-cell">Vehicle</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="hidden sm:table-cell">Commission</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-mono text-sm font-medium">{sale.id}</TableCell>
                    <TableCell className="font-medium text-sm">{sale.customer}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{sale.vehicle}</TableCell>
                    <TableCell className="font-medium text-sm">{pkr(sale.amount)}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-amber-700">{pkr(sale.commission)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={cn('text-xs capitalize', statusBadge[sale.status])}>
                        {sale.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{sale.date}</TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      No sales found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Sale Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Sale</DialogTitle>
            <DialogDescription>Select customer, vehicle, and add notes</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                <SelectContent>
                  {demoCustomers.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {demoVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea placeholder="Add any notes for this sale..." rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateSale} disabled={submitting} className="bg-emerald-600 hover:bg-emerald-700">
              {submitting ? 'Creating...' : 'Create Sale'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}