'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Download, TrendingUp, Car, Users, DollarSign, CalendarCheck } from 'lucide-react';

const salesData = [
  { name: 'Jul', sales: 12, revenue: 4500000 },
  { name: 'Aug', sales: 15, revenue: 5200000 },
  { name: 'Sep', sales: 10, revenue: 3900000 },
  { name: 'Oct', sales: 18, revenue: 6100000 },
  { name: 'Nov', sales: 14, revenue: 4800000 },
  { name: 'Dec', sales: 22, revenue: 7800000 },
];
const rentalData = [
  { name: 'Jul', bookings: 28, revenue: 840000 },
  { name: 'Aug', bookings: 32, revenue: 960000 },
  { name: 'Sep', bookings: 25, revenue: 750000 },
  { name: 'Oct', bookings: 38, revenue: 1140000 },
  { name: 'Nov', bookings: 30, revenue: 900000 },
  { name: 'Dec', bookings: 42, revenue: 1260000 },
];
const categoryData = [
  { name: 'Sedan', value: 45 }, { name: 'SUV', value: 28 }, { name: 'Hatchback', value: 12 },
  { name: 'Luxury', value: 8 }, { name: 'Commercial', value: 7 },
];
const COLORS = ['oklch(0.35 0.1 160)', 'oklch(0.82 0.16 80)', 'oklch(0.55 0.15 30)', 'oklch(0.60 0.12 200)', 'oklch(0.65 0.14 340)'];

const topVehicles = [
  { name: 'Toyota Corolla 2024', sales: 15, revenue: 88485000 },
  { name: 'Honda Civic 2024', sales: 12, revenue: 101988000 },
  { name: 'Toyota Fortuner 2023', sales: 8, revenue: 100000000 },
  { name: 'Hyundai Tucson 2024', sales: 6, revenue: 55794000 },
  { name: 'Suzuki Alto 2024', sales: 22, revenue: 50578000 },
];

const employeePerf = [
  { name: 'Ali Raza', dept: 'Sales', sales: 28, target: 30, revenue: 45000000 },
  { name: 'Bilal Ahmed', dept: 'Sales', sales: 22, target: 30, revenue: 38000000 },
  { name: 'Kamran Shah', dept: 'Sales', sales: 18, target: 25, revenue: 29000000 },
  { name: 'Saqib Iqbal', dept: 'Operations', rentals: 45, target: 40, revenue: 2500000 },
];
const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);

export default function AdminReports() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">Comprehensive business intelligence reports</p>
        </div>
        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" /> Export PDF</Button>
      </div>

      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="rentals">Rentals</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6 mt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Sales', value: '91', icon: Car, color: 'text-primary' },
              { label: 'Total Revenue', value: fmt(32300000), icon: DollarSign, color: 'text-emerald-600' },
              { label: 'Avg. Sale Value', value: fmt(3549000), icon: TrendingUp, color: 'text-amber-600' },
              { label: 'Growth', value: '+23.5%', icon: TrendingUp, color: 'text-primary' },
            ].map(s => (
              <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div><p className="text-lg font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent></Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Monthly Sales</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesData}>
                      <defs><linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="oklch(0.35 0.1 160)" stopOpacity={0.3} /><stop offset="95%" stopColor="oklch(0.35 0.1 160)" stopOpacity={0} /></linearGradient></defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="name" tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                      <Tooltip formatter={(v: number) => v} />
                      <Area type="monotone" dataKey="sales" stroke="oklch(0.35 0.1 160)" fill="url(#salesGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">By Category</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart><Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie><Tooltip /></PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Top Selling Vehicles</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead className="text-right">Units Sold</TableHead><TableHead className="text-right">Revenue</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {topVehicles.map((v, i) => (
                      <TableRow key={i}><TableCell className="font-medium">{v.name}</TableCell><TableCell className="text-right">{v.sales}</TableCell><TableCell className="text-right font-medium">{fmt(v.revenue)}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rentals" className="space-y-6 mt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Bookings', value: '195', icon: CalendarCheck, color: 'text-primary' },
              { label: 'Rental Revenue', value: fmt(5850000), icon: DollarSign, color: 'text-emerald-600' },
              { label: 'Utilization Rate', value: '78%', icon: TrendingUp, color: 'text-amber-600' },
              { label: 'Avg. Duration', value: '5.2 days', icon: CalendarCheck, color: 'text-foreground' },
            ].map(s => (
              <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div><p className="text-lg font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent></Card>
            ))}
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Rental Trends</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rentalData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="oklch(0.35 0.1 160)" radius={[4, 4, 0, 0]} name="Bookings" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employees" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Employee Performance</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Employee</TableHead><TableHead>Department</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="text-right">Target</TableHead><TableHead>Progress</TableHead><TableHead className="text-right">Revenue</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {employeePerf.map((e, i) => {
                      const pct = Math.round((e.sales / e.target) * 100);
                      return (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{e.name}</TableCell>
                          <TableCell><Badge variant="secondary">{e.dept}</Badge></TableCell>
                          <TableCell className="text-right">{e.sales}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{e.target}</TableCell>
                          <TableCell><div className="w-24"><div className="flex justify-between text-xs mb-1"><span>{pct}%</span></div><div className="h-2 bg-muted rounded-full"><div className={`h-full rounded-full ${pct >= 90 ? 'bg-primary' : pct >= 70 ? 'bg-amber-500' : 'bg-destructive'}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div></div></TableCell>
                          <TableCell className="text-right font-medium">{fmt(e.revenue)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6 mt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Vehicles', value: '156', icon: Car, color: 'text-primary' },
              { label: 'Available', value: '98', icon: Car, color: 'text-emerald-600' },
              { label: 'Avg. Days Listed', value: '18', icon: CalendarCheck, color: 'text-amber-600' },
              { label: 'Total Value', value: fmt(890000000), icon: DollarSign, color: 'text-foreground' },
            ].map(s => (
              <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div><p className="text-lg font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent></Card>
            ))}
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Inventory by Category</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} width={80} />
                    <Tooltip />
                    <Bar dataKey="value" fill="oklch(0.35 0.1 160)" radius={[0, 4, 4, 0]} name="Vehicles" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}