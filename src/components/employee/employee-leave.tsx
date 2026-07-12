'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { CalendarOff, Send, Calendar, Briefcase, Heart, Coffee } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const leaveBalance = [
  { type: 'Annual Leave', total: 20, used: 5, icon: CalendarOff, color: 'text-emerald-600', bg: 'bg-emerald-50', barColor: 'bg-emerald-500' },
  { type: 'Sick Leave', total: 12, used: 2, icon: Heart, color: 'text-red-600', bg: 'bg-red-50', barColor: 'bg-red-500' },
  { type: 'Casual Leave', total: 10, used: 3, icon: Coffee, color: 'text-amber-600', bg: 'bg-amber-50', barColor: 'bg-amber-500' },
];

const leaveHistory = [
  { id: '1', type: 'Annual Leave', startDate: '2025-01-12', endDate: '2025-01-13', days: 2, reason: 'Family event', status: 'approved', approvedBy: 'Ali Raza' },
  { id: '2', type: 'Sick Leave', startDate: '2025-01-05', endDate: '2025-01-06', days: 2, reason: 'Not feeling well', status: 'approved', approvedBy: 'Ali Raza' },
  { id: '3', type: 'Casual Leave', startDate: '2024-12-25', endDate: '2024-12-25', days: 1, reason: 'Personal work', status: 'approved', approvedBy: 'Ali Raza' },
  { id: '4', type: 'Annual Leave', startDate: '2024-12-20', endDate: '2024-12-21', days: 2, reason: 'Wedding ceremony', status: 'approved', approvedBy: 'Ali Raza' },
  { id: '5', type: 'Casual Leave', startDate: '2024-11-15', endDate: '2024-11-15', days: 1, reason: 'Doctor appointment', status: 'rejected', approvedBy: 'Ali Raza' },
  { id: '6', type: 'Sick Leave', startDate: '2024-11-02', endDate: '2024-11-02', days: 1, reason: 'Fever', status: 'approved', approvedBy: 'Ali Raza' },
];

const statusBadge: Record<string, string> = {
  approved: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700',
  rejected: 'bg-red-100 text-red-700',
};

const typeBadge: Record<string, string> = {
  'Annual Leave': 'bg-emerald-50 text-emerald-700',
  'Sick Leave': 'bg-red-50 text-red-700',
  'Casual Leave': 'bg-amber-50 text-amber-700',
};

export default function EmployeeLeave() {
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState(leaveHistory);

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (e < s) return 0;
    let count = 0;
    const cur = new Date(s);
    while (cur <= e) {
      const day = cur.getDay();
      if (day !== 0) count++; // exclude Sundays
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  };

  const handleSubmit = async () => {
    if (!leaveType || !startDate || !endDate || !reason) {
      toast.error('Please fill in all fields');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast.error('End date must be after start date');
      return;
    }
    setSubmitting(true);
    const days = calculateDays();
    const newEntry = {
      id: Date.now().toString(),
      type: leaveType,
      startDate,
      endDate,
      days,
      reason,
      status: 'pending',
      approvedBy: '-',
    };
    // Add optimistically
    setHistory(prev => [newEntry, ...prev]);
    toast.success('Leave application submitted successfully!');
    setLeaveType('');
    setStartDate('');
    setEndDate('');
    setReason('');
    setSubmitting(false);
  };

  // Build simple leave calendar for current month
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Find approved/upcoming leave days
  const leaveDays = new Map<number, string>();
  history.forEach(h => {
    if (h.status === 'approved' || h.status === 'pending') {
      const s = new Date(h.startDate);
      const e = new Date(h.endDate);
      const cur = new Date(s);
      while (cur <= e) {
        if (cur.getMonth() === month && cur.getFullYear() === year) {
          leaveDays.set(cur.getDate(), h.status === 'approved' ? 'approved' : 'pending');
        }
        cur.setDate(cur.getDate() + 1);
      }
    }
  });

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const today = now.getDate();
  const isToday = (d: number) => d === today && month === now.getMonth() && year === now.getFullYear();

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Leave Management</h1>
        <p className="text-muted-foreground mt-1">Apply for leave and track your balance</p>
      </div>

      {/* Leave Balance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {leaveBalance.map((lb) => {
          const Icon = lb.icon;
          const remaining = lb.total - lb.used;
          const pct = Math.round((lb.used / lb.total) * 100);
          return (
            <Card key={lb.type} className="py-4">
              <CardContent className="px-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={cn('p-2 rounded-xl', lb.bg)}>
                      <Icon className={cn('h-5 w-5', lb.color)} />
                    </div>
                    <span className="font-medium text-sm">{lb.type}</span>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold">{remaining}</p>
                    <p className="text-xs text-muted-foreground">remaining of {lb.total} days</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-muted-foreground">{lb.used} used</p>
                    <p className="text-xs text-muted-foreground">{pct}%</p>
                  </div>
                </div>
                <Progress value={pct} className={cn('h-2', lb.barColor === 'bg-emerald-500' && '[&>div]:bg-emerald-500', lb.barColor === 'bg-red-500' && '[&>div]:bg-red-500', lb.barColor === 'bg-amber-500' && '[&>div]:bg-amber-500')} />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Apply Leave Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-emerald-600" />
              Apply for Leave
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Leave Type</Label>
              <Select value={leaveType} onValueChange={setLeaveType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Annual Leave">Annual Leave</SelectItem>
                  <SelectItem value="Sick Leave">Sick Leave</SelectItem>
                  <SelectItem value="Casual Leave">Casual Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>
            {startDate && endDate && calculateDays() > 0 && (
              <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                📅 Total: <strong>{calculateDays()} working day(s)</strong>
              </p>
            )}
            <div className="space-y-2">
              <Label>Reason</Label>
              <Textarea placeholder="Describe the reason for your leave..." rows={3} value={reason} onChange={e => setReason(e.target.value)} />
            </div>
            <Button onClick={handleSubmit} disabled={submitting} className="w-full bg-emerald-600 hover:bg-emerald-700">
              {submitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          </CardContent>
        </Card>

        {/* Leave Calendar */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-600" />
              Leave Calendar
            </CardTitle>
            <CardDescription>{monthName} • Approved & pending leaves</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
              ))}
              {calendarCells.map((day, idx) => {
                if (day === null) return <div key={idx} />;
                const d = day as number;
                const leaveStatus = leaveDays.get(d);
                return (
                  <div
                    key={idx}
                    className={cn(
                      'aspect-square flex items-center justify-center text-sm rounded-lg transition-colors',
                      isToday(d) && 'ring-2 ring-emerald-500 ring-offset-1',
                      leaveStatus === 'approved' && 'bg-emerald-100 text-emerald-800 font-semibold',
                      leaveStatus === 'pending' && 'bg-amber-100 text-amber-800 font-semibold',
                      !leaveStatus && !isToday(d) && 'hover:bg-muted',
                    )}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-300" />
                <span>Approved</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded bg-amber-100 border border-amber-300" />
                <span>Pending</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leave History */}
      <Card>
        <CardHeader>
          <CardTitle>Leave History</CardTitle>
          <CardDescription>All your past and current leave applications</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead className="hidden sm:table-cell">End Date</TableHead>
                  <TableHead className="text-center">Days</TableHead>
                  <TableHead className="hidden md:table-cell">Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Approved By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>
                      <Badge variant="secondary" className={cn('text-xs', typeBadge[h.type])}>{h.type}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{h.startDate}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{h.endDate}</TableCell>
                    <TableCell className="text-center font-medium">{h.days}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">{h.reason}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={cn('text-xs capitalize', statusBadge[h.status])}>{h.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{h.approvedBy}</TableCell>
                  </TableRow>
                ))}
                {history.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      No leave history.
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