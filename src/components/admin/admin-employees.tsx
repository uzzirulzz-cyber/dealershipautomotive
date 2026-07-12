'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, UserCheck, CalendarOff, Plus, Eye, Search, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigationStore } from '@/stores/navigation';

interface EmployeeItem {
  id: string; name: string; email: string; phone?: string; role: string;
  employeeProfile?: { employeeId?: string; department?: string; position?: string; salary?: number;
    status?: string; performanceScore?: number; totalSales?: number; commissionEarned?: number;
    joiningDate?: string; };
}

const demoEmployees: EmployeeItem[] = [
  { id: '1', name: 'Ali Raza', email: 'ali@friendsmotor.pk', phone: '+92 300 1111111', role: 'employee', employeeProfile: { employeeId: 'EMP-001', department: 'sales', position: 'Senior Sales Executive', salary: 150000, status: 'active', performanceScore: 87, totalSales: 28, commissionEarned: 450000, joiningDate: '2023-05-10' } },
  { id: '2', name: 'Bilal Ahmed', email: 'bilal@friendsmotor.pk', phone: '+92 301 2222222', role: 'employee', employeeProfile: { employeeId: 'EMP-002', department: 'sales', position: 'Sales Executive', salary: 120000, status: 'active', performanceScore: 73, totalSales: 22, commissionEarned: 380000, joiningDate: '2023-08-15' } },
  { id: '3', name: 'Kamran Shah', email: 'kamran@friendsmotor.pk', phone: '+92 302 3333333', role: 'employee', employeeProfile: { employeeId: 'EMP-003', department: 'sales', position: 'Sales Executive', salary: 120000, status: 'active', performanceScore: 72, totalSales: 18, commissionEarned: 290000, joiningDate: '2024-01-05' } },
  { id: '4', name: 'Usman Sheikh', email: 'usman@friendsmotor.pk', phone: '+92 303 4444444', role: 'employee', employeeProfile: { employeeId: 'EMP-004', department: 'finance', position: 'Accounts Officer', salary: 100000, status: 'active', performanceScore: 90, totalSales: 0, commissionEarned: 0, joiningDate: '2024-04-15' } },
  { id: '5', name: 'Saqib Iqbal', email: 'saqib@friendsmotor.pk', phone: '+92 304 5555555', role: 'employee', employeeProfile: { employeeId: 'EMP-005', department: 'operations', position: 'Rental Manager', salary: 130000, status: 'active', performanceScore: 85, totalSales: 0, commissionEarned: 0, joiningDate: '2023-11-20' } },
  { id: '6', name: 'Nadia Pervez', email: 'nadia@friendsmotor.pk', phone: '+92 305 6666666', role: 'employee', employeeProfile: { employeeId: 'EMP-006', department: 'hr', position: 'HR Manager', salary: 140000, status: 'on_leave', performanceScore: 88, totalSales: 0, commissionEarned: 0, joiningDate: '2023-03-01' } },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);
const deptColors: Record<string, string> = {
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  finance: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  operations: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  hr: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  marketing: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  it: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function AdminEmployees() {
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selected, setSelected] = useState<EmployeeItem | null>(null);

  useEffect(() => {
    fetch('/api/employees').then(r => r.json()).then(d => { if (d.data?.length) setEmployees(d.data); else setEmployees(demoEmployees); setLoading(false); }).catch(() => { setEmployees(demoEmployees); setLoading(false); });
  }, []);

  const filtered = employees.filter(e => {
    if (deptFilter !== 'all' && e.employeeProfile?.department !== deptFilter) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()) && !e.employeeProfile?.employeeId?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = [
    { label: 'Total', value: employees.length, icon: Users, color: 'text-foreground' },
    { label: 'Active', value: employees.filter(e => e.employeeProfile?.status === 'active').length, icon: UserCheck, color: 'text-primary' },
    { label: 'On Leave', value: employees.filter(e => e.employeeProfile?.status === 'on_leave').length, icon: CalendarOff, color: 'text-amber-600' },
    { label: 'New Hires', value: employees.filter(e => { const d = e.employeeProfile?.joiningDate; return d && new Date(d) > new Date('2024-06-01'); }).length, icon: Plus, color: 'text-emerald-600' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Employee Management</h1>
          <p className="text-sm text-muted-foreground">Manage your workforce</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Add Employee</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Employee</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success('Employee added'); }}>
              <div><Label>Full Name *</Label><Input placeholder="Employee name" required /></div>
              <div><Label>Email *</Label><Input type="email" placeholder="employee@friendsmotor.pk" required /></div>
              <div><Label>Phone</Label><Input placeholder="+92 300 0000000" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Department *</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{['sales','finance','hr','operations','marketing','it'].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Position *</Label><Input placeholder="Job title" required /></div>
              </div>
              <div><Label>Salary (PKR) *</Label><Input type="number" placeholder="100000" required /></div>
              <div><Label>Joining Date</Label><Input type="date" /></div>
              <Button type="submit" className="w-full">Add Employee</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <s.icon className={`h-8 w-8 ${s.color}`} />
            <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {['sales','finance','hr','operations','marketing','it'].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Employee</TableHead><TableHead>ID</TableHead><TableHead>Department</TableHead>
                  <TableHead>Position</TableHead><TableHead>Salary</TableHead><TableHead>Performance</TableHead>
                  <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No employees found</TableCell></TableRow>
                  ) : filtered.map(e => {
                    const p = e.employeeProfile;
                    return (
                      <TableRow key={e.id}>
                        <TableCell>
                          <p className="font-medium">{e.name}</p>
                          <p className="text-xs text-muted-foreground">{e.email}</p>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{p?.employeeId}</TableCell>
                        <TableCell><Badge className={deptColors[p?.department || ''] || ''} variant="secondary">{p?.department}</Badge></TableCell>
                        <TableCell className="text-sm">{p?.position}</TableCell>
                        <TableCell className="font-medium">{p?.salary ? fmt(p.salary) : 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={p?.performanceScore || 0} className="w-16 h-2" />
                            <span className="text-xs text-muted-foreground">{p?.performanceScore}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={p?.status === 'active' ? 'default' : 'secondary'}>
                            {p?.status === 'on_leave' ? 'On Leave' : p?.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="ghost" onClick={() => setSelected(e)}><Eye className="h-4 w-4" /></Button>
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

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Employee Details</DialogTitle></DialogHeader>
          {selected && selected.employeeProfile && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Name</p><p className="font-medium">{selected.name}</p></div>
                <div><p className="text-muted-foreground">Employee ID</p><p className="font-mono">{selected.employeeProfile.employeeId}</p></div>
                <div><p className="text-muted-foreground">Email</p><p>{selected.email}</p></div>
                <div><p className="text-muted-foreground">Phone</p><p>{selected.phone || 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Department</p><Badge className={deptColors[selected.employeeProfile.department || '']} variant="secondary">{selected.employeeProfile.department}</Badge></div>
                <div><p className="text-muted-foreground">Position</p><p>{selected.employeeProfile.position}</p></div>
                <div><p className="text-muted-foreground">Salary</p><p className="font-bold">{fmt(selected.employeeProfile.salary || 0)}</p></div>
                <div><p className="text-muted-foreground">Joining Date</p><p>{selected.employeeProfile.joiningDate ? new Date(selected.employeeProfile.joiningDate).toLocaleDateString() : 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Total Sales</p><p>{selected.employeeProfile.totalSales || 0}</p></div>
                <div><p className="text-muted-foreground">Commission</p><p className="text-amber-600 font-medium">{fmt(selected.employeeProfile.commissionEarned || 0)}</p></div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Performance Score</p>
                <div className="flex items-center gap-3">
                  <Progress value={selected.employeeProfile.performanceScore || 0} className="flex-1 h-3" />
                  <span className="font-bold">{selected.employeeProfile.performanceScore}%</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}