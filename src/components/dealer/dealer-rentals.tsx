'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { CalendarDays, TrendingUp, DollarSign, Activity, CheckCircle2, XCircle, Clock, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const pkr = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);

const demoBookings = [
  { id: 'B-001', customer: 'Ahmed Khan', vehicle: 'Toyota Corolla 2023', startDate: '2025-01-15', endDate: '2025-01-18', type: 'Daily', amount: 15000, status: 'active' },
  { id: 'B-002', customer: 'Sara Ali', vehicle: 'Honda Civic 2022', startDate: '2025-01-12', endDate: '2025-01-19', type: 'Weekly', amount: 84000, status: 'active' },
  { id: 'B-003', customer: 'Usman Malik', vehicle: 'Toyota Fortuner 2023', startDate: '2025-01-20', endDate: '2025-01-25', type: 'Daily', amount: 60000, status: 'confirmed' },
  { id: 'B-004', customer: 'Fatima Noor', vehicle: 'Suzuki Alto 2024', startDate: '2025-01-08', endDate: '2025-01-10', type: 'Daily', amount: 9000, status: 'completed' },
  { id: 'B-005', customer: 'Bilal Ahmed', vehicle: 'Hyundai Elantra 2023', startDate: '2025-01-22', endDate: '2025-01-24', type: 'Daily', amount: 18000, status: 'pending' },
  { id: 'B-006', customer: 'Hina Shah', vehicle: 'KIA Sportage 2024', startDate: '2025-01-05', endDate: '2025-01-07', type: 'Daily', amount: 21000, status: 'completed' },
  { id: 'B-007', customer: 'Kamran Raza', vehicle: 'Toyota Yaris 2024', startDate: '2025-01-10', endDate: '2025-01-12', type: 'Daily', amount: 12000, status: 'cancelled' },
];

const statusBadge: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  confirmed: 'bg-amber-100 text-amber-700',
  pending: 'bg-orange-100 text-orange-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function DealerRentals() {
  const [bookings, setBookings] = useState(demoBookings);
  const [loading, setLoading] = useState(true);
  const [currentMonth] = useState(() => new Date());

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await fetch('/api/rentals');
        const data = await res.json();
        if (data.data && data.data.length > 0) {
          const mapped = data.data.map((b: any) => ({
            id: b.id.slice(-6).toUpperCase(),
            customer: b.user?.name || 'Unknown',
            vehicle: b.vehicle?.make ? `${b.vehicle.make} ${b.vehicle.model} ${b.vehicle.year}` : 'Unknown',
            startDate: b.startDate,
            endDate: b.endDate,
            type: b.rentalType || 'Daily',
            amount: b.totalPrice,
            status: b.status,
          }));
          setBookings(mapped);
        }
      } catch { /* use demo */ }
      setLoading(false);
    }
    fetchBookings();
  }, []);

  const stats = {
    active: bookings.filter(b => b.status === 'active').length,
    total: bookings.length,
    revenue: bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.amount, 0),
    utilization: 73,
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    toast.success(`Booking ${id} status updated to ${newStatus}`);
    // Also try API
    fetch(`/api/rentals/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) }).catch(() => {});
  };

  // Build simple availability calendar for current month
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Mark days with bookings
  const bookingDays = new Set<number>();
  bookings.forEach(b => {
    const start = new Date(b.startDate);
    const end = new Date(b.endDate);
    if (start.getMonth() === month && start.getFullYear() === year) {
      const s = start.getDate();
      const e = end.getMonth() === month && end.getFullYear() === year ? end.getDate() : daysInMonth;
      for (let d = s; d <= e; d++) bookingDays.add(d);
    }
  });

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);

  const today = new Date();
  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Rental Management</h1>
        <p className="text-muted-foreground mt-1">Manage your vehicle rental bookings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Rentals', value: stats.active, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Bookings', value: stats.total, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Rental Revenue', value: pkr(stats.revenue), icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Utilization Rate', value: `${stats.utilization}%`, icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-emerald-600" />
              Booking History
            </CardTitle>
            <CardDescription>All rental bookings</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden md:table-cell">Vehicle</TableHead>
                    <TableHead className="hidden sm:table-cell">Dates</TableHead>
                    <TableHead className="hidden lg:table-cell">Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs">{b.id}</TableCell>
                      <TableCell className="font-medium text-sm">{b.customer}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{b.vehicle}</TableCell>
                      <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                        {b.startDate} → {b.endDate}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">{b.type}</TableCell>
                      <TableCell className="font-medium text-sm">{pkr(b.amount)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={cn('text-xs capitalize', statusBadge[b.status])}>
                          {b.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {b.status === 'pending' && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-emerald-600 border-emerald-300 hover:bg-emerald-50" onClick={() => handleStatusChange(b.id, 'confirmed')}>
                              <CheckCircle2 className="h-3 w-3" /> Confirm
                            </Button>
                          )}
                          {(b.status === 'active' || b.status === 'confirmed') && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-emerald-600 border-emerald-300 hover:bg-emerald-50" onClick={() => handleStatusChange(b.id, 'completed')}>
                              <CheckCircle2 className="h-3 w-3" /> Complete
                            </Button>
                          )}
                          {b.status !== 'completed' && b.status !== 'cancelled' && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-600 border-red-300 hover:bg-red-50" onClick={() => handleStatusChange(b.id, 'cancelled')}>
                              <XCircle className="h-3 w-3" /> Cancel
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {bookings.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                        No bookings found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Availability Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-600" />
              Availability
            </CardTitle>
            <CardDescription>{monthName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-xs font-medium text-muted-foreground py-1">{d}</div>
              ))}
              {calendarDays.map((day, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'aspect-square flex items-center justify-center text-sm rounded-md transition-colors',
                    !day && 'invisible',
                    day && isToday(day) && 'ring-2 ring-emerald-500 ring-offset-1',
                    day && bookingDays.has(day) && 'bg-emerald-100 text-emerald-800 font-medium',
                    day && !bookingDays.has(day) && !isToday(day) && 'hover:bg-muted',
                  )}
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-300" />
                <span>Booked</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded border border-muted-foreground/30" />
                <span>Available</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}