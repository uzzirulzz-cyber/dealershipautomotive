'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { CalendarCheck, CalendarX, CalendarOff, Clock, LogIn, LogOut, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Demo attendance data for current month
function generateDemoAttendance() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const data: Record<number, { status: string; checkIn: string; checkOut: string; hours: number }> = {};

  for (let d = 1; d <= today; d++) {
    const dayOfWeek = new Date(year, month, d).getDay();
    if (dayOfWeek === 0) {
      // Sunday - weekend
      data[d] = { status: 'weekend', checkIn: '-', checkOut: '-', hours: 0 };
    } else if (dayOfWeek === 6) {
      // Saturday - some working some off
      if (d < today) {
        data[d] = { status: 'half_day', checkIn: '09:00', checkOut: '13:00', hours: 4 };
      } else {
        data[d] = { status: 'weekend', checkIn: '-', checkOut: '-', hours: 0 };
      }
    } else if (d === 5) {
      data[d] = { status: 'absent', checkIn: '-', checkOut: '-', hours: 0 };
    } else if (d === 12) {
      data[d] = { status: 'leave', checkIn: '-', checkOut: '-', hours: 0 };
    } else if (d === 19) {
      data[d] = { status: 'leave', checkIn: '-', checkOut: '-', hours: 0 };
    } else if (d === today) {
      // Today - not yet checked in
      data[d] = { status: 'pending', checkIn: '-', checkOut: '-', hours: 0 };
    } else {
      // Present - slight variation in times
      const late = d === 8 || d === 14 ? 15 : 0;
      const early = d === 11 ? 30 : 0;
      const hIn = 9 + Math.floor(late / 60);
      const mIn = late % 60;
      const hOut = 18 - Math.floor(early / 60);
      const mOut = early % 60;
      const checkIn = `${String(hIn).padStart(2, '0')}:${String(mIn).padStart(2, '0')}`;
      const checkOut = `${String(hOut).padStart(2, '0')}:${String(mOut).padStart(2, '0')}`;
      const hours = 9 - (late / 60) - (early / 60);
      data[d] = { status: 'present', checkIn, checkOut, hours };
    }
  }
  return data;
}

const statusStyle: Record<string, { bg: string; label: string }> = {
  present: { bg: 'bg-emerald-500 text-white', label: 'Present' },
  absent: { bg: 'bg-red-500 text-white', label: 'Absent' },
  half_day: { bg: 'bg-yellow-500 text-white', label: 'Half Day' },
  leave: { bg: 'bg-amber-500 text-white', label: 'Leave' },
  weekend: { bg: 'bg-gray-300 text-gray-600', label: 'Weekend' },
  pending: { bg: 'bg-muted text-muted-foreground', label: 'Today' },
};

export default function EmployeeAttendance() {
  const [attendanceData, setAttendanceData] = useState(generateDemoAttendance);
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Stats
  const presentDays = Object.values(attendanceData).filter(d => d.status === 'present').length;
  const absentDays = Object.values(attendanceData).filter(d => d.status === 'absent').length;
  const leaveDays = Object.values(attendanceData).filter(d => d.status === 'leave').length;
  const halfDays = Object.values(attendanceData).filter(d => d.status === 'half_day').length;
  const workingDays = presentDays + halfDays + absentDays + leaveDays;

  const handleCheckIn = () => {
    if (checkedIn) return;
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setCheckInTime(time);
    setCheckedIn(true);
    setAttendanceData(prev => ({
      ...prev,
      [today]: { ...prev[today], status: 'present', checkIn: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) },
    }));
    toast.success(`Checked in at ${time}`);
    // Try API
    fetch('/api/employees/attendance', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today).padStart(2, '0')}`, action: 'checkIn' }),
    }).catch(() => {});
  };

  const handleCheckOut = () => {
    if (!checkedIn || checkedOut) return;
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setCheckOutTime(time);
    setCheckedOut(true);
    setAttendanceData(prev => ({
      ...prev,
      [today]: { ...prev[today], status: 'present', checkOut: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), hours: 8 },
    }));
    toast.success(`Checked out at ${time}`);
    fetch('/api/employees/attendance', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today).padStart(2, '0')}`, action: 'checkOut' }),
    }).catch(() => {});
  };

  // Build calendar grid
  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  // History table data (only working days up to today)
  const historyEntries = Object.entries(attendanceData)
    .filter(([, d]) => d.status !== 'weekend' && d.status !== 'pending')
    .map(([day, d]) => {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { date: dateStr, ...d };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Attendance</h1>
        <p className="text-muted-foreground mt-1">Track your daily attendance and work hours</p>
      </div>

      {/* Check In/Out */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className={cn('border-2 transition-colors', checkedIn ? 'border-emerald-500' : 'border-dashed')}>
          <CardContent className="flex flex-col items-center justify-center py-8 gap-3">
            <div className={cn('p-4 rounded-full', checkedIn ? 'bg-emerald-100' : 'bg-muted')}>
              <LogIn className={cn('h-8 w-8', checkedIn ? 'text-emerald-600' : 'text-muted-foreground')} />
            </div>
            <p className="text-sm font-medium">Check In</p>
            {checkInTime ? (
              <p className="text-2xl font-bold text-emerald-700">{checkInTime}</p>
            ) : (
              <Button size="lg" onClick={handleCheckIn} disabled={checkedIn} className="bg-emerald-600 hover:bg-emerald-700 h-12 px-8 text-base">
                Check In Now
              </Button>
            )}
            {checkedIn && !checkedOut && (
              <Badge className="bg-emerald-100 text-emerald-700">✓ Checked In</Badge>
            )}
          </CardContent>
        </Card>

        <Card className={cn('border-2 transition-colors', checkedOut ? 'border-amber-500' : 'border-dashed')}>
          <CardContent className="flex flex-col items-center justify-center py-8 gap-3">
            <div className={cn('p-4 rounded-full', checkedOut ? 'bg-amber-100' : 'bg-muted')}>
              <LogOut className={cn('h-8 w-8', checkedOut ? 'text-amber-600' : 'text-muted-foreground')} />
            </div>
            <p className="text-sm font-medium">Check Out</p>
            {checkOutTime ? (
              <p className="text-2xl font-bold text-amber-700">{checkOutTime}</p>
            ) : (
              <Button size="lg" onClick={handleCheckOut} disabled={!checkedIn || checkedOut} className="bg-amber-600 hover:bg-amber-700 h-12 px-8 text-base">
                Check Out Now
              </Button>
            )}
            {checkedOut && (
              <Badge className="bg-amber-100 text-amber-700">✓ Checked Out</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Present Days', value: presentDays, icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Absent Days', value: absentDays, icon: CalendarX, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Leaves', value: leaveDays, icon: CalendarOff, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Working Days', value: workingDays, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="py-4">
              <CardContent className="flex items-center gap-3 px-4">
                <div className={cn('p-2 rounded-xl', s.bg)}><Icon className={cn('h-5 w-5', s.color)} /></div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-emerald-600" />
              {monthName}
            </CardTitle>
            <CardDescription>Attendance calendar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
              ))}
              {calendarCells.map((day, idx) => {
                if (day === null) return <div key={idx} />;
                const d = day as number;
                const att = attendanceData[d];
                const style = att ? statusStyle[att.status] : null;
                const isToday = d === today;
                return (
                  <div
                    key={idx}
                    title={style?.label || ''}
                    className={cn(
                      'aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition-colors relative',
                      !style && 'text-muted-foreground',
                      style?.bg,
                      isToday && 'ring-2 ring-emerald-500 ring-offset-1',
                    )}
                  >
                    <span>{d}</span>
                    {att && att.hours > 0 && (
                      <span className="text-[10px] opacity-75">{att.hours}h</span>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {Object.entries(statusStyle).map(([key, val]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <div className={cn('h-3 w-3 rounded', val.bg)} />
                  <span>{val.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attendance History */}
        <Card>
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>Recent attendance records</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-center">In</TableHead>
                    <TableHead className="text-center">Out</TableHead>
                    <TableHead className="text-right">Hrs</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyEntries.slice(0, 20).map((entry) => (
                    <TableRow key={entry.date}>
                      <TableCell className="text-xs font-medium">{entry.date}</TableCell>
                      <TableCell className="text-center text-xs">{entry.checkIn}</TableCell>
                      <TableCell className="text-center text-xs">{entry.checkOut}</TableCell>
                      <TableCell className="text-right text-xs font-medium">
                        {entry.hours > 0 ? `${entry.hours}h` : (
                          <Badge variant="secondary" className={cn('text-[10px]', entry.status === 'absent' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700')}>
                            {statusStyle[entry.status]?.label || entry.status}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {historyEntries.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground text-sm">
                        No records yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}