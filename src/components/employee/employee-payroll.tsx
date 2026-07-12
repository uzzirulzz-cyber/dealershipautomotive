'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { PieChart, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Wallet, Download, TrendingUp, TrendingDown, DollarSign, Gift, Receipt, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

const pkr = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);

const currentSalary = {
  basic: 80000,
  allowances: {
    houseRent: 15000,
    conveyance: 5000,
    medical: 3000,
    utilities: 2000,
  },
  deductions: {
    providentFund: 6000,
    eoBI: 200,
  },
  commission: 186000,
  bonus: 25000,
  tax: 28000,
};

const totalAllowances = Object.values(currentSalary.allowances).reduce((s, v) => s + v, 0);
const totalDeductions = Object.values(currentSalary.deductions).reduce((s, v) => s + v, 0);
const grossSalary = currentSalary.basic + totalAllowances + currentSalary.commission + currentSalary.bonus;
const netSalary = grossSalary - totalDeductions - currentSalary.tax;

const pieData = [
  { name: 'Basic', value: currentSalary.basic, color: '#10b981' },
  { name: 'Allowances', value: totalAllowances, color: '#34d399' },
  { name: 'Commission', value: currentSalary.commission, color: '#f59e0b' },
  { name: 'Bonus', value: currentSalary.bonus, color: '#fbbf24' },
  { name: 'Tax', value: -currentSalary.tax, color: '#ef4444' },
  { name: 'Deductions', value: -totalDeductions, color: '#f87171' },
];

const pieConfig = {
  Basic: { color: '#10b981' },
  Allowances: { color: '#34d399' },
  Commission: { color: '#f59e0b' },
  Bonus: { color: '#fbbf24' },
  Tax: { color: '#ef4444' },
  Deductions: { color: '#f87171' },
};

const payrollHistory = [
  { month: 'January 2025', basic: 80000, allowances: 25000, deductions: 6200, commission: 186000, net: 286800, status: 'paid', paidDate: '2025-01-31' },
  { month: 'December 2024', basic: 80000, allowances: 25000, deductions: 6200, commission: 210000, net: 310800, status: 'paid', paidDate: '2024-12-31' },
  { month: 'November 2024', basic: 80000, allowances: 25000, deductions: 6200, commission: 156000, net: 256800, status: 'paid', paidDate: '2024-11-30' },
  { month: 'October 2024', basic: 80000, allowances: 25000, deductions: 6200, commission: 180000, net: 280800, status: 'paid', paidDate: '2024-10-31' },
  { month: 'September 2024', basic: 80000, allowances: 25000, deductions: 6200, commission: 145000, net: 245800, status: 'paid', paidDate: '2024-09-30' },
  { month: 'August 2024', basic: 75000, allowances: 23000, deductions: 5800, commission: 120000, net: 214200, status: 'paid', paidDate: '2024-08-31' },
];

const statusBadge: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-orange-100 text-orange-700',
};

export default function EmployeePayroll() {
  const [history, setHistory] = useState(payrollHistory);

  const handleDownload = () => {
    // Non-functional but styled
    alert('Payslip download would be triggered here. In production, this would generate a PDF payslip.');
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Payroll</h1>
          <p className="text-muted-foreground mt-1">View your salary details and download payslips</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={handleDownload}>
          <Download className="h-4 w-4" /> Download Payslip
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Month Salary Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-emerald-600" />
              January 2025 Salary
            </CardTitle>
            <CardDescription>Detailed breakdown of your current month&apos;s earnings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Earnings */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Earnings
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50/50">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm">Basic Salary</span>
                  </div>
                  <span className="font-medium text-sm">{pkr(currentSalary.basic)}</span>
                </div>
                {Object.entries(currentSalary.allowances).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-emerald-50/50">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    </div>
                    <span className="font-medium text-sm">{pkr(val)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50/50">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-amber-600" />
                    <span className="text-sm">Commission</span>
                  </div>
                  <span className="font-medium text-sm text-amber-700">{pkr(currentSalary.commission)}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50/50">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-amber-600" />
                    <span className="text-sm">Bonus</span>
                  </div>
                  <span className="font-medium text-sm text-amber-700">{pkr(currentSalary.bonus)}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Deductions */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2">
                <TrendingDown className="h-4 w-4" /> Deductions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(currentSalary.deductions).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-red-50/50">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-red-600" />
                      <span className="text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    </div>
                    <span className="font-medium text-sm text-red-700">-{pkr(val)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50/50">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Income Tax</span>
                  </div>
                  <span className="font-medium text-sm text-red-700">-{pkr(currentSalary.tax)}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Net Salary */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
              <div>
                <p className="text-sm opacity-80">Net Salary</p>
                <p className="text-xs opacity-60">Gross: {pkr(grossSalary)} | Deductions: {pkr(totalDeductions + currentSalary.tax)}</p>
              </div>
              <p className="text-3xl md:text-4xl font-bold">{pkr(netSalary)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Salary Breakdown Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Salary Composition</CardTitle>
            <CardDescription>Visual breakdown of your salary</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={pieConfig} className="h-[280px] w-full">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
            <div className="mt-2 space-y-1.5">
              {pieData.filter(d => d.value > 0).map((d) => (
                <div key={d.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: d.color }} />
                    <span className="text-muted-foreground">{d.name}</span>
                  </div>
                  <span className="font-medium">{pkr(Math.abs(d.value))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payroll History */}
      <Card>
        <CardHeader>
          <CardTitle>Payroll History</CardTitle>
          <CardDescription>Previous months&apos; salary records</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="hidden md:table-cell">Basic</TableHead>
                  <TableHead className="hidden md:table-cell">Allowances</TableHead>
                  <TableHead className="hidden lg:table-cell">Deductions</TableHead>
                  <TableHead className="hidden sm:table-cell">Commission</TableHead>
                  <TableHead className="font-medium">Net Salary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Paid Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.month}>
                    <TableCell className="font-medium text-sm">{h.month}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{pkr(h.basic)}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{pkr(h.allowances)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-red-600">{pkr(h.deductions)}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-amber-700">{pkr(h.commission)}</TableCell>
                    <TableCell className="font-semibold text-sm text-emerald-700">{pkr(h.net)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={cn('text-xs capitalize', statusBadge[h.status])}>
                        {h.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{h.paidDate}</TableCell>
                  </TableRow>
                ))}
                {history.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      No payroll records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}