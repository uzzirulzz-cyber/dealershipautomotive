'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, TrendingUp, TrendingDown, Wallet, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface TransactionItem {
  id: string; type: string; amount: number; currency: string; method: string;
  status: string; description?: string; referenceType?: string; createdAt: string;
}

const demoTransactions: TransactionItem[] = [
  { id: 't1', type: 'credit', amount: 5899000, currency: 'PKR', method: 'bank_transfer', status: 'completed', description: 'Vehicle sale - Toyota Corolla', referenceType: 'purchase', createdAt: '2024-12-15' },
  { id: 't2', type: 'credit', amount: 60000, currency: 'PKR', method: 'card', status: 'completed', description: 'Rental - Toyota Fortuner', referenceType: 'rental', createdAt: '2024-12-14' },
  { id: 't3', type: 'debit', amount: 150000, currency: 'PKR', method: 'bank_transfer', status: 'completed', description: 'Employee salary - Ali Raza', referenceType: 'payroll', createdAt: '2024-12-13' },
  { id: 't4', type: 'credit', amount: 375000, currency: 'PKR', method: 'online', status: 'completed', description: 'Rental - Mercedes C200', referenceType: 'rental', createdAt: '2024-12-12' },
  { id: 't5', type: 'debit', amount: 50000, currency: 'PKR', method: 'cash', status: 'completed', description: 'Office supplies', createdAt: '2024-12-11' },
  { id: 't6', type: 'credit', amount: 8499000, currency: 'PKR', method: 'bank_transfer', status: 'pending', description: 'Vehicle sale - Honda Civic', referenceType: 'purchase', createdAt: '2024-12-10' },
  { id: 't7', type: 'debit', amount: 80000, currency: 'PKR', method: 'bank_transfer', status: 'completed', description: 'Vehicle maintenance', createdAt: '2024-12-09' },
  { id: 't8', type: 'credit', amount: 180000, currency: 'PKR', method: 'card', status: 'completed', description: 'Monthly rental - Hyundai Tucson', referenceType: 'rental', createdAt: '2024-12-08' },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);
const COLORS = ['oklch(0.35 0.1 160)', 'oklch(0.82 0.16 80)', 'oklch(0.55 0.15 30)', 'oklch(0.60 0.12 200)'];

export default function AdminFinance() {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  useEffect(() => {
    Promise.all([
      fetch('/api/finance').then(r => r.json()).catch(() => ({ data: [] })),
      fetch('/api/finance/summary').then(r => r.json()).catch(() => ({ data: { revenue: 35000000, expenses: 12000000, profit: 23000000, outstanding: 8500000 } })),
    ]).then(([t, s]) => {
      if (t.data?.length) setTransactions(t.data); else setTransactions(demoTransactions);
      setLoading(false);
    });
  }, []);

  const revenue = transactions.filter(t => t.type === 'credit').reduce((a, t) => a + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'debit').reduce((a, t) => a + t.amount, 0);
  const profit = revenue - expenses;
  const outstanding = transactions.filter(t => t.status === 'pending').reduce((a, t) => a + t.amount, 0);

  const filtered = transactions.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (methodFilter !== 'all' && t.method !== methodFilter) return false;
    return true;
  });

  const monthlyData = [
    { name: 'Jul', revenue: 4500000, expenses: 1800000 },
    { name: 'Aug', revenue: 3900000, expenses: 1500000 },
    { name: 'Sep', revenue: 4200000, expenses: 2000000 },
    { name: 'Oct', revenue: 4800000, expenses: 1700000 },
    { name: 'Nov', revenue: 4400000, expenses: 1900000 },
    { name: 'Dec', revenue: 5100000, expenses: 2100000 },
  ];

  const methodData = [
    { name: 'Bank Transfer', value: 65 },
    { name: 'Card', value: 20 },
    { name: 'Cash', value: 10 },
    { name: 'Online', value: 5 },
  ];

  const summaryCards = [
    { label: 'Total Revenue', value: fmt(revenue), icon: TrendingUp, color: 'text-primary', change: '+18.2%', up: true },
    { label: 'Total Expenses', value: fmt(expenses), icon: TrendingDown, color: 'text-destructive', change: '+5.3%', up: true },
    { label: 'Net Profit', value: fmt(profit), icon: DollarSign, color: 'text-emerald-600', change: '+24.7%', up: true },
    { label: 'Outstanding', value: fmt(outstanding), icon: AlertCircle, color: 'text-amber-600', change: '-12%', up: false },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Finance</h1>
        <p className="text-sm text-muted-foreground">Revenue, expenses, and financial reports</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(s => (
          <Card key={s.label}><CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <span className={`flex items-center gap-1 text-xs font-medium ${s.up ? 'text-primary' : 'text-destructive'}`}>
                {s.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{s.change}
              </span>
            </div>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Revenue vs Expenses</CardTitle><CardDescription>Last 6 months</CardDescription></CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'oklch(0.5 0.01 247)', fontSize: 12 }} tickFormatter={(v) => `${(v/1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Bar dataKey="revenue" fill="oklch(0.35 0.1 160)" radius={[4, 4, 0, 0]} name="Revenue" />
                  <Bar dataKey="expenses" fill="oklch(0.577 0.245 27.325)" radius={[4, 4, 0, 0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Payment Methods</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={methodData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {methodData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-base">Transactions</CardTitle>
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="credit">Income</SelectItem>
                <SelectItem value="debit">Expense</SelectItem>
              </SelectContent>
            </Select>
            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                {['bank_transfer','card','cash','online','cheque'].map(m => <SelectItem key={m} value={m}>{m.replace('_',' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.map(t => (
                    <TableRow key={t.id}>
                      <TableCell className="text-sm">{new Date(t.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={t.type === 'credit' ? 'default' : 'destructive'} className="text-xs">
                          {t.type === 'credit' ? 'Income' : 'Expense'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">{t.description}</TableCell>
                      <TableCell className={`font-medium ${t.type === 'credit' ? 'text-primary' : 'text-destructive'}`}>
                        {t.type === 'credit' ? '+' : '-'}{fmt(t.amount)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t.method.replace('_',' ')}</TableCell>
                      <TableCell><Badge variant={t.status === 'completed' ? 'secondary' : 'outline'} className="text-xs">{t.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}