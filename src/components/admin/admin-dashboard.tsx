'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Car, Users, CalendarCheck, TrendingUp, ShoppingCart, UserCheck, Clock, ArrowUpRight, ArrowDownRight, Plus, Eye, CheckCircle, BarChart3 } from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const defaultStats = {
  totalRevenue: 28500000, totalRentals: 156, totalVehicleSales: 89,
  activeCustomers: 423, activeDealers: 12, employees: 28,
  monthlyIncome: 4250000, pendingApprovals: 7, totalVehicles: 156,
  availableVehicles: 98, soldVehicles: 89, rentedVehicles: 12
};

const defaultChartData = [
  { name: 'Jan', revenue: 2800000, sales: 12, rentals: 18 },
  { name: 'Feb', revenue: 3200000, sales: 15, rentals: 22 },
  { name: 'Mar', revenue: 2900000, sales: 10, rentals: 20 },
  { name: 'Apr', revenue: 3800000, sales: 18, rentals: 25 },
  { name: 'May', revenue: 4100000, sales: 20, rentals: 28 },
  { name: 'Jun', revenue: 3600000, sales: 16, rentals: 24 },
  { name: 'Jul', revenue: 4500000, sales: 22, rentals: 30 },
  { name: 'Aug', revenue: 3900000, sales: 14, rentals: 26 },
  { name: 'Sep', revenue: 4200000, sales: 19, rentals: 29 },
  { name: 'Oct', revenue: 4800000, sales: 24, rentals: 32 },
  { name: 'Nov', revenue: 4400000, sales: 21, rentals: 27 },
  { name: 'Dec', revenue: 5100000, sales: 26, rentals: 35 },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);

export default function AdminDashboard() {
  const { navigate } = useNavigationStore();
  const [stats, setStats] = useState(defaultStats);
  const [chartData, setChartData] = useState(defaultChartData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/stats').then(r => r.json()).catch(() => ({ data: defaultStats })),
      fetch('/api/admin/chart').then(r => r.json()).catch(() => ({ data: defaultChartData }))
    ]).then(([s, c]) => {
      if (s.data) setStats(s.data);
      if (c.data) setChartData(c.data);
      setLoading(false);
    });
  }, []);

  const kpis = [
    { label: 'Total Revenue', value: fmt(stats.totalRevenue), icon: DollarSign, change: '+12.5%', up: true },
    { label: 'Vehicle Sales', value: stats.totalVehicleSales.toString(), icon: ShoppingCart, change: '+8.2%', up: true },
    { label: 'Total Rentals', value: stats.totalRentals.toString(), icon: CalendarCheck, change: '+15.3%', up: true },
    { label: 'Active Customers', value: stats.activeCustomers.toString(), icon: Users, change: '+5.7%', up: true },
    { label: 'Active Dealers', value: stats.activeDealers.toString(), icon: UserCheck, change: '+2', up: true },
    { label: 'Employees', value: stats.employees.toString(), icon: Users, change: '0', up: true },
    { label: 'Monthly Income', value: fmt(stats.monthlyIncome), icon: TrendingUp, change: '+18.2%', up: true },
    { label: 'Pending Approvals', value: stats.pendingApprovals.toString(), icon: Clock, change: '-3', up: false },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your business performance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('admin-reports')}>
            <BarChart3 className="h-4 w-4 mr-1" /> Reports
          </Button>
          <Button size="sm" onClick={() => navigate('admin-vehicles')}>
            <Plus className="h-4 w-4 mr-1" /> Add Vehicle
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}><CardContent className="p-6"><Skeleton className="h-16 w-full" /></CardContent></Card>
        )) : kpis.map((kpi, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-lg bg-primary/10"><kpi.icon className="h-4 w-4 text-primary" /></div>
                <div className={`flex items-center gap-1 text-xs font-medium ${kpi.up ? 'text-primary' : 'text-destructive'}`}>
                  {kpi.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {kpi.change}
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold">{kpi.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Revenue Trend</CardTitle>
            <CardDescription>Monthly revenue for the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.35 0.1 160)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="oklch(0.35 0.1 160)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs" tick={{ fill: 'oklch(0.5 0.01 247)' }} />
                  <YAxis className="text-xs" tick={{ fill: 'oklch(0.5 0.01 247)' }} tickFormatter={(v) => `${(v/1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value: number) => fmt(value)} />
                  <Area type="monotone" dataKey="revenue" stroke="oklch(0.35 0.1 160)" fill="url(#colorRevenue)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sales & Rentals</CardTitle>
            <CardDescription>Monthly comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.slice(-6)}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs" tick={{ fill: 'oklch(0.5 0.01 247)' }} />
                  <YAxis className="text-xs" tick={{ fill: 'oklch(0.5 0.01 247)' }} />
                  <Tooltip />
                  <Bar dataKey="sales" fill="oklch(0.35 0.1 160)" radius={[4, 4, 0, 0]} name="Sales" />
                  <Bar dataKey="rentals" fill="oklch(0.82 0.16 80)" radius={[4, 4, 0, 0]} name="Rentals" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Add Vehicle', icon: Plus, view: 'admin-vehicles' },
                { label: 'Approve Dealers', icon: CheckCircle, view: 'admin-users' },
                { label: 'View Reports', icon: Eye, view: 'admin-reports' },
                { label: 'Manage Users', icon: Users, view: 'admin-users' },
                { label: 'Finance', icon: DollarSign, view: 'admin-finance' },
                { label: 'CRM Inbox', icon: BarChart3, view: 'admin-crm' },
              ].map((action) => (
                <Button key={action.label} variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => navigate(action.view as any)}>
                  <action.icon className="h-5 w-5" />
                  <span className="text-xs">{action.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Inventory Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'Available', value: stats.availableVehicles, total: stats.totalVehicles, color: 'bg-primary' },
                { label: 'Sold', value: stats.soldVehicles, total: stats.totalVehicles, color: 'bg-amber' },
                { label: 'Rented', value: stats.rentedVehicles, total: stats.totalVehicles, color: 'bg-orange-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-medium">{item.value} / {item.total}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color} transition-all`} style={{ width: `${(item.value / item.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t">
              <h4 className="text-sm font-medium mb-3">Top Categories</h4>
              <div className="space-y-2">
                {['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Commercial'].map((cat) => (
                  <div key={cat} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{cat}</span>
                    <span className="font-medium">{Math.floor(Math.random() * 30 + 10)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}