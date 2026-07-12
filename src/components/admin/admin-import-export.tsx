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
import { Globe, Ship, Plus, Search, Eye, Package, MapPin, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface ShipmentItem {
  id: string; type: string; status: string; country: string; trackingNo?: string;
  containerNo?: string; shippingCompany?: string; estimatedArrival?: string;
  actualArrival?: string; customsDuty?: number; totalCost?: number;
  createdAt: string;
}

const demoShipments: ShipmentItem[] = [
  { id: 'sh1', type: 'import', status: 'shipped', country: 'Japan', trackingNo: 'JPK-2024-001', containerNo: 'MSKU-1234567', shippingCompany: 'Maersk', estimatedArrival: '2025-01-15', customsDuty: 2500000, totalCost: 8500000, createdAt: '2024-12-01' },
  { id: 'sh2', type: 'import', status: 'in_transit', country: 'South Korea', trackingNo: 'KOR-2024-002', containerNo: 'HLCU-7654321', shippingCompany: 'Hapag-Lloyd', estimatedArrival: '2025-01-20', customsDuty: 1800000, totalCost: 6200000, createdAt: '2024-12-05' },
  { id: 'sh3', type: 'export', status: 'delivered', country: 'Afghanistan', trackingNo: 'AFG-2024-003', containerNo: 'TCLU-9876543', shippingCompany: 'National Logistics', estimatedArrival: '2024-11-20', actualArrival: '2024-11-18', customsDuty: 0, totalCost: 3500000, createdAt: '2024-11-01' },
  { id: 'sh4', type: 'import', status: 'customs', country: 'Germany', trackingNo: 'DEU-2024-004', containerNo: 'EISU-2468135', shippingCompany: 'Evergreen', estimatedArrival: '2024-12-18', customsDuty: 4500000, totalCost: 15000000, createdAt: '2024-11-15' },
  { id: 'sh5', type: 'import', status: 'pending', country: 'UAE', trackingNo: 'UAE-2024-005', shippingCompany: 'Emirates Shipping', estimatedArrival: '2025-01-25', customsDuty: 1200000, totalCost: 4800000, createdAt: '2024-12-10' },
];

const fmt = (n: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(n);
const statusColors: Record<string, string> = {
  pending: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  processing: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  shipped: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  in_transit: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  customs: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  delivered: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};
const pipeline = ['pending', 'processing', 'shipped', 'in_transit', 'customs', 'delivered'];

export default function AdminImportExport() {
  const [shipments, setShipments] = useState<ShipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ShipmentItem | null>(null);

  useEffect(() => {
    fetch('/api/shipments').then(r => r.json()).then(d => { if (d.data?.length) setShipments(d.data); else setShipments(demoShipments); setLoading(false); }).catch(() => { setShipments(demoShipments); setLoading(false); });
  }, []);

  const filtered = shipments.filter(s => {
    if (typeFilter !== 'all' && s.type !== typeFilter) return false;
    if (search && !s.country.toLowerCase().includes(search.toLowerCase()) && !s.trackingNo?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Import & Export</h1>
          <p className="text-sm text-muted-foreground">Manage international shipments</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> New Shipment</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Create Shipment</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success('Shipment created'); }}>
              <div><Label>Type</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="import">Import</SelectItem><SelectItem value="export">Export</SelectItem></SelectContent></Select></div>
              <div><Label>Country</Label><Input placeholder="Country name" required /></div>
              <div><Label>Tracking No</Label><Input placeholder="TRK-2024-001" /></div>
              <div><Label>Container No</Label><Input placeholder="MSKU-1234567" /></div>
              <div><Label>Shipping Company</Label><Input placeholder="Company name" /></div>
              <div><Label>Estimated Arrival</Label><Input type="date" /></div>
              <Button type="submit" className="w-full">Create Shipment</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pipeline */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {pipeline.map((stage, i) => {
              const count = shipments.filter(s => s.status === stage).length;
              return (
                <div key={stage} className="flex items-center gap-1">
                  <div className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[stage]}`}>
                    {stage.replace('_',' ')} ({count})
                  </div>
                  {i < pipeline.length - 1 && <Package className="h-3 w-3 text-muted-foreground shrink-0" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by country or tracking..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="import">Import</SelectItem>
            <SelectItem value="export">Export</SelectItem>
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
                  <TableHead>Tracking</TableHead><TableHead>Type</TableHead><TableHead>Country</TableHead>
                  <TableHead>Shipping</TableHead><TableHead>ETA</TableHead><TableHead>Duty</TableHead>
                  <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No shipments found</TableCell></TableRow>
                  ) : filtered.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs">{s.trackingNo || 'N/A'}</TableCell>
                      <TableCell><Badge variant={s.type === 'import' ? 'default' : 'secondary'} className="text-xs">{s.type}</Badge></TableCell>
                      <TableCell><div className="flex items-center gap-1"><MapPin className="h-3 w-3 text-muted-foreground" />{s.country}</div></TableCell>
                      <TableCell className="text-sm">{s.shippingCompany || 'N/A'}</TableCell>
                      <TableCell className="text-sm">{s.estimatedArrival ? new Date(s.estimatedArrival).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell className="text-sm font-medium">{s.customsDuty ? fmt(s.customsDuty) : '-'}</TableCell>
                      <TableCell><Badge className={statusColors[s.status]} variant="secondary">{s.status.replace('_',' ')}</Badge></TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => setSelected(s)}><Eye className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>Shipment Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Tracking No</p><p className="font-mono">{selected.trackingNo || 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Type</p><Badge variant={selected.type === 'import' ? 'default' : 'secondary'}>{selected.type}</Badge></div>
                <div><p className="text-muted-foreground">Country</p><p>{selected.country}</p></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[selected.status]} variant="secondary">{selected.status.replace('_',' ')}</Badge></div>
                <div><p className="text-muted-foreground">Container</p><p className="font-mono">{selected.containerNo || 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Shipping Co</p><p>{selected.shippingCompany || 'N/A'}</p></div>
                <div><p className="text-muted-foreground">ETA</p><p>{selected.estimatedArrival ? new Date(selected.estimatedArrival).toLocaleDateString() : 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Actual Arrival</p><p>{selected.actualArrival ? new Date(selected.actualArrival).toLocaleDateString() : 'Pending'}</p></div>
                <div><p className="text-muted-foreground">Customs Duty</p><p className="font-medium">{selected.customsDuty ? fmt(selected.customsDuty) : 'N/A'}</p></div>
                <div><p className="text-muted-foreground">Total Cost</p><p className="font-bold text-lg">{selected.totalCost ? fmt(selected.totalCost) : 'N/A'}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}