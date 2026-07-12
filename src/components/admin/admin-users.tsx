'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, UserCog, Ban, CheckCircle, XCircle, Mail, Phone, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface UserItem {
  id: string; email: string; name: string; phone?: string; role: string;
  status: string; createdAt: string;
  customerProfile?: { city?: string; kycVerified?: boolean };
  dealerProfile?: { companyName?: string; rating?: number; status?: string };
  employeeProfile?: { department?: string; position?: string; employeeId?: string };
}

const demoUsers: UserItem[] = [
  { id: '1', email: 'admin@friendsmotor.pk', name: 'Admin User', role: 'admin', status: 'active', createdAt: '2023-01-15' },
  { id: '2', email: 'dealer@friendsmotor.pk', name: 'Ahmed Motors', role: 'dealer', status: 'active', createdAt: '2023-03-20', dealerProfile: { companyName: 'Ahmed Motors', rating: 4.5, status: 'approved' } },
  { id: '3', email: 'employee@friendsmotor.pk', name: 'Ali Raza', role: 'employee', status: 'active', createdAt: '2023-05-10', employeeProfile: { department: 'sales', position: 'Sales Executive', employeeId: 'EMP-001' } },
  { id: '4', email: 'customer@test.com', name: 'Sara Khan', role: 'customer', status: 'active', createdAt: '2024-01-05', customerProfile: { city: 'Lahore', kycVerified: true } },
  { id: '5', email: 'hassan@example.com', name: 'Hassan Ali', role: 'customer', status: 'active', createdAt: '2024-02-12', customerProfile: { city: 'Karachi' } },
  { id: '6', email: 'fatima@example.com', name: 'Fatima Noor', role: 'customer', status: 'inactive', createdAt: '2024-03-01', customerProfile: { city: 'Islamabad' } },
  { id: '7', email: 'premiummotors@example.com', name: 'Premium Auto', role: 'dealer', status: 'active', createdAt: '2024-01-20', dealerProfile: { companyName: 'Premium Auto House', rating: 4.2, status: 'approved' } },
  { id: '8', email: 'usman@example.com', name: 'Usman Sheikh', role: 'employee', status: 'active', createdAt: '2024-04-15', employeeProfile: { department: 'finance', position: 'Accounts Officer', employeeId: 'EMP-002' } },
  { id: '9', email: 'zain@example.com', name: 'Zain Malik', role: 'customer', status: 'active', createdAt: '2024-05-10', customerProfile: { city: 'Rawalpindi', kycVerified: true } },
  { id: '10', email: 'newdealer@example.com', name: 'New Dealer Co', role: 'dealer', status: 'active', createdAt: '2024-06-01', dealerProfile: { companyName: 'New Dealer Co', rating: 0, status: 'pending' } },
];

export default function AdminUsers() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tab, setTab] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  useEffect(() => {
    fetch('/api/users' + (roleFilter !== 'all' ? `?role=${roleFilter}` : ''))
      .then(r => r.json())
      .then(d => { setUsers(d.data?.length ? d.data : demoUsers); setLoading(false); })
      .catch(() => { setUsers(demoUsers); setLoading(false); });
  }, [roleFilter]);

  const filtered = users.filter(u => {
    if (tab !== 'all' && u.role !== tab) return false;
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const toggleStatus = (user: UserItem) => {
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u));
    toast.success(`User ${user.status === 'active' ? 'suspended' : 'activated'} successfully`);
  };

  const tabs = [
    { key: 'all', label: 'All Users', count: users.length },
    { key: 'customer', label: 'Customers', count: users.filter(u => u.role === 'customer').length },
    { key: 'dealer', label: 'Dealers', count: users.filter(u => u.role === 'dealer').length },
    { key: 'employee', label: 'Employees', count: users.filter(u => u.role === 'employee').length },
    { key: 'admin', label: 'Admins', count: users.filter(u => u.role === 'admin').length },
  ];

  const roleBadge = (role: string) => {
    const colors: Record<string, string> = { admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', dealer: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', employee: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', customer: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
    return <Badge className={colors[role] || ''} variant="secondary">{role}</Badge>;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-sm text-muted-foreground">Manage customers, dealers, employees, and administrators</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map(t => (
          <Button key={t.key} variant={tab === t.key ? 'default' : 'ghost'} size="sm" className="shrink-0" onClick={() => setTab(t.key)}>
            {t.label} <Badge variant="secondary" className="ml-2 text-xs">{t.count}</Badge>
          </Button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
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
                  <TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead>
                  <TableHead>Status</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
                  ) : filtered.map(user => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <button onClick={() => setSelectedUser(user)} className="font-medium hover:text-primary transition-colors text-left">
                          {user.name}
                        </button>
                        {user.dealerProfile?.companyName && <p className="text-xs text-muted-foreground">{user.dealerProfile.companyName}</p>}
                        {user.employeeProfile?.employeeId && <p className="text-xs text-muted-foreground">{user.employeeProfile.employeeId}</p>}
                      </TableCell>
                      <TableCell className="text-sm">{user.email}</TableCell>
                      <TableCell>{roleBadge(user.role)}</TableCell>
                      <TableCell>
                        <Badge variant={user.status === 'active' ? 'default' : user.status === 'suspended' ? 'destructive' : 'secondary'}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" onClick={() => toggleStatus(user)}>
                            {user.status === 'active' ? <Ban className="h-4 w-4 text-destructive" /> : <CheckCircle className="h-4 w-4 text-primary" />}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setSelectedUser(user)}>
                            <UserCog className="h-4 w-4" />
                          </Button>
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

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>User Details</DialogTitle></DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-2">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">{selectedUser.name}</h3>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                <div className="flex justify-center gap-2 mt-2">
                  {roleBadge(selectedUser.role)}
                  <Badge variant={selectedUser.status === 'active' ? 'default' : 'secondary'}>{selectedUser.status}</Badge>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                {selectedUser.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{selectedUser.phone}</div>}
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{selectedUser.email}</div>
                {selectedUser.dealerProfile && (
                  <>
                    <div className="pt-2 border-t font-medium">Dealer Info</div>
                    <p>Company: {selectedUser.dealerProfile.companyName}</p>
                    <p>Rating: {'★'.repeat(Math.round(selectedUser.dealerProfile.rating || 0))} {selectedUser.dealerProfile.rating}</p>
                    <p>Status: {selectedUser.dealerProfile.status}</p>
                  </>
                )}
                {selectedUser.employeeProfile && (
                  <>
                    <div className="pt-2 border-t font-medium">Employee Info</div>
                    <p>Department: {selectedUser.employeeProfile.department}</p>
                    <p>Position: {selectedUser.employeeProfile.position}</p>
                  </>
                )}
                {selectedUser.customerProfile && (
                  <>
                    <div className="pt-2 border-t font-medium">Customer Info</div>
                    <p>City: {selectedUser.customerProfile.city || 'N/A'}</p>
                    <p>KYC: {selectedUser.customerProfile.kycVerified ? <Badge variant="default">Verified</Badge> : <Badge variant="secondary">Not Verified</Badge>}</p>
                  </>
                )}
                <p className="text-muted-foreground">Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => { toggleStatus(selectedUser); setSelectedUser(null); }}>
                  {selectedUser.status === 'active' ? 'Suspend' : 'Activate'}
                </Button>
                <Button className="flex-1" onClick={() => setSelectedUser(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}