'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { HeadphonesIcon, MessageSquare, Clock, CheckCircle, AlertTriangle, Send, Eye, Search } from 'lucide-react';
import { toast } from 'sonner';

interface InquiryItem {
  id: string; name: string; email: string; phone?: string; subject: string;
  message: string; type: string; status: string; priority: string;
  response?: string; createdAt: string; updatedAt: string;
}

const demoInquiries: InquiryItem[] = [
  { id: 'i1', name: 'Sara Khan', email: 'sara@test.com', phone: '+92 300 1111111', subject: 'Interested in Toyota Corolla 2024', message: 'I would like to know more about the Toyota Corolla Altis 1.6. Is financing available?', type: 'purchase', status: 'open', priority: 'high', createdAt: '2024-12-15T10:30:00', updatedAt: '2024-12-15T10:30:00' },
  { id: 'i2', name: 'Hassan Ali', email: 'hassan@test.com', subject: 'Rental for Wedding', message: 'Need a luxury car for my wedding on Dec 25th. 3 days rental with chauffeur.', type: 'rental', status: 'in_progress', priority: 'high', createdAt: '2024-12-14T14:20:00', updatedAt: '2024-12-14T16:00:00', response: 'We have Mercedes C200 and BMW 320i available. Which would you prefer?' },
  { id: 'i3', name: 'Zain Malik', email: 'zain@test.com', subject: 'Trade-in Valuation', message: 'I have a 2021 Honda Civic in excellent condition. Looking to trade it in for a new model.', type: 'trade_in', status: 'resolved', priority: 'medium', createdAt: '2024-12-13T09:15:00', updatedAt: '2024-12-14T11:00:00', response: 'Your 2021 Honda Civic has an estimated trade-in value of PKR 5,200,000.' },
  { id: 'i4', name: 'Fatima Noor', email: 'fatima@test.com', subject: 'Import Inquiry', message: 'Want to import a Toyota Land Cruiser from Japan. What is the process and cost?', type: 'import', status: 'open', priority: 'medium', createdAt: '2024-12-12T11:00:00', updatedAt: '2024-12-12T11:00:00' },
  { id: 'i5', name: 'Usman Sheikh', email: 'usman@test.com', subject: 'General Question', message: 'What are your business hours and which branches are open on Sunday?', type: 'general', status: 'closed', priority: 'low', createdAt: '2024-12-10T16:30:00', updatedAt: '2024-12-10T17:00:00', response: 'We are open Mon-Sat 9AM-7PM. Sunday 10AM-4PM at Gulberg branch only.' },
  { id: 'i6', name: 'Ayesha Tariq', email: 'ayesha@test.com', subject: 'Test Drive Request', message: 'I would like to book a test drive for the Honda Civic Turbo RS this Saturday.', type: 'test_drive', status: 'open', priority: 'medium', createdAt: '2024-12-11T08:45:00', updatedAt: '2024-12-11T08:45:00' },
];

const statusColors: Record<string, string> = {
  open: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  in_progress: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  resolved: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  closed: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
};
const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600', medium: 'bg-amber-100 text-amber-700', high: 'bg-red-100 text-red-700', urgent: 'bg-red-200 text-red-800',
};

export default function AdminCRM() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tab, setTab] = useState<'inquiries' | 'tickets'>('inquiries');
  const [selected, setSelected] = useState<InquiryItem | null>(null);
  const [response, setResponse] = useState('');

  useEffect(() => {
    fetch('/api/inquiries').then(r => r.json()).then(d => { if (d.data?.length) setInquiries(d.data); else setInquiries(demoInquiries); setLoading(false); }).catch(() => { setInquiries(demoInquiries); setLoading(false); });
  }, []);

  const filtered = inquiries.filter(i => {
    if (statusFilter !== 'all' && i.status !== statusFilter) return false;
    if (search && !i.name.toLowerCase().includes(search.toLowerCase()) && !i.subject.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const respond = () => {
    if (!selected || !response.trim()) return;
    setInquiries(prev => prev.map(i => i.id === selected.id ? { ...i, response, status: 'in_progress' as const } : i));
    toast.success('Response sent');
    setSelected(null);
    setResponse('');
  };

  const stats = [
    { label: 'Open', value: inquiries.filter(i => i.status === 'open').length, icon: AlertTriangle, color: 'text-amber-600' },
    { label: 'In Progress', value: inquiries.filter(i => i.status === 'in_progress').length, icon: Clock, color: 'text-primary' },
    { label: 'Resolved', value: inquiries.filter(i => i.status === 'resolved').length, icon: CheckCircle, color: 'text-emerald-600' },
    { label: 'Total', value: inquiries.length, icon: HeadphonesIcon, color: 'text-foreground' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">CRM</h1>
        <p className="text-sm text-muted-foreground">Customer inquiries and support management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <s.icon className={`h-8 w-8 ${s.color}`} />
            <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <div className="flex gap-1">
        <Button variant={tab === 'inquiries' ? 'default' : 'ghost'} size="sm" onClick={() => setTab('inquiries')}>
          <MessageSquare className="h-4 w-4 mr-1" /> Inquiries
        </Button>
        <Button variant={tab === 'tickets' ? 'default' : 'ghost'} size="sm" onClick={() => setTab('tickets')}>
          <HeadphonesIcon className="h-4 w-4 mr-1" /> Support Tickets
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search inquiries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {['open','in_progress','resolved','closed'].map(s => <SelectItem key={s} value={s}>{s.replace('_',' ')}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Customer</TableHead><TableHead>Subject</TableHead><TableHead>Type</TableHead>
                  <TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No inquiries found</TableCell></TableRow>
                  ) : filtered.map(i => (
                    <TableRow key={i.id}>
                      <TableCell>
                        <p className="font-medium">{i.name}</p>
                        <p className="text-xs text-muted-foreground">{i.email}</p>
                      </TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">{i.subject}</TableCell>
                      <TableCell><Badge variant="secondary">{i.type.replace('_',' ')}</Badge></TableCell>
                      <TableCell><Badge className={priorityColors[i.priority]} variant="secondary">{i.priority}</Badge></TableCell>
                      <TableCell><Badge className={statusColors[i.status]} variant="secondary">{i.status.replace('_',' ')}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(i.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => { setSelected(i); setResponse(i.response || ''); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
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
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Inquiry Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-muted-foreground">From</p><p className="font-medium">{selected.name}</p></div>
                <div><p className="text-muted-foreground">Email</p><p>{selected.email}</p></div>
                <div><p className="text-muted-foreground">Phone</p><p>{selected.phone || 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Type</p><Badge variant="secondary">{selected.type.replace('_',' ')}</Badge></div>
                <div><p className="text-muted-foreground">Priority</p><Badge className={priorityColors[selected.priority]} variant="secondary">{selected.priority}</Badge></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[selected.status]} variant="secondary">{selected.status.replace('_',' ')}</Badge></div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Subject</p>
                <p className="font-medium">{selected.subject}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Message</p>
                <div className="bg-muted p-3 rounded-md text-sm">{selected.message}</div>
              </div>
              {selected.response && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Previous Response</p>
                  <div className="bg-primary/5 border border-primary/20 p-3 rounded-md text-sm">{selected.response}</div>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground mb-1">Respond</p>
                <Textarea value={response} onChange={(e) => setResponse(e.target.value)} placeholder="Type your response..." rows={3} />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => { setInquiries(prev => prev.map(i => i.id === selected.id ? { ...i, status: 'resolved' as const } : i)); setSelected(null); toast.success('Marked as resolved'); }}>
                  Mark Resolved
                </Button>
                <Button className="flex-1" onClick={respond}><Send className="h-4 w-4 mr-1" /> Send Response</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}