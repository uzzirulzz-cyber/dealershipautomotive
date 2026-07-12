'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { DollarSign, CheckCircle, CalendarCheck, ListChecks, Plus, X, MessageSquare, Phone, Car, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const pkr = (n: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(n);

const monthlyPerformance = [
  { month: 'Aug', sales: 3, target: 5 },
  { month: 'Sep', sales: 5, target: 5 },
  { month: 'Oct', sales: 4, target: 5 },
  { month: 'Nov', sales: 6, target: 6 },
  { month: 'Dec', sales: 7, target: 6 },
  { month: 'Jan', sales: 4, target: 6 },
];

const chartConfig = {
  sales: { label: 'Sales Made', color: '#10b981' },
  target: { label: 'Target', color: '#f59e0b' },
};

const recentActivity = [
  { action: 'Sold Toyota Corolla 2023', time: '2 hours ago', icon: Car, color: 'text-emerald-600 bg-emerald-50' },
  { action: 'Followed up with Ahmed Khan', time: '4 hours ago', icon: Phone, color: 'text-amber-600 bg-amber-50' },
  { action: 'Added inquiry for Honda Civic', time: 'Yesterday', icon: MessageSquare, color: 'text-orange-600 bg-orange-50' },
  { action: 'Completed inventory check', time: 'Yesterday', icon: ClipboardList, color: 'text-emerald-600 bg-emerald-50' },
  { action: 'Sale order ORD-005 confirmed', time: '2 days ago', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
];

export default function EmployeeDashboard() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([
    { id: '1', text: 'Follow up with pending customers', done: false },
    { id: '2', text: 'Update inventory photos for 3 vehicles', done: false },
    { id: '3', text: 'Prepare monthly sales report', done: true },
    { id: '4', text: 'Schedule test drive for Sara Ali', done: false },
    { id: '5', text: 'Verify documents for ORD-003', done: true },
  ]);
  const [newTask, setNewTask] = useState('');

  const kpis = [
    { label: 'This Month Sales', value: '4', icon: Car, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Commission Earned', value: pkr(186000), icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Attendance Rate', value: '95%', icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Tasks Completed', value: `${tasks.filter(t => t.done).length}/${tasks.length}`, icon: ListChecks, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const salesTargetCurrent = 4;
  const salesTargetTotal = 6;
  const salesTargetPct = Math.round((salesTargetCurrent / salesTargetTotal) * 100);

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(prev => [...prev, { id: Date.now().toString(), text: newTask.trim(), done: false }]);
    setNewTask('');
    toast.success('Task added');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    toast.success('Task removed');
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">
          Welcome back, {user?.name || 'Team Member'} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          Position: Sales Executive • Department: Sales & Marketing
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="py-4">
              <CardContent className="flex items-center gap-3 px-4">
                <div className={cn('p-2.5 rounded-xl', kpi.bg)}>
                  <Icon className={cn('h-5 w-5', kpi.color)} />
                </div>
                <div className="min-w-0">
                  <p className="text-xl md:text-2xl font-bold truncate">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Performance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-emerald-600" />
              Monthly Performance
            </CardTitle>
            <CardDescription>Sales made vs target per month</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[280px] w-full">
              <BarChart data={monthlyPerformance} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="#f59e0b" radius={[4, 4, 0, 0]} opacity={0.4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Today's Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-amber-600" />
              Today&apos;s Tasks
            </CardTitle>
            <CardDescription>{tasks.filter(t => !t.done).length} remaining</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Add a task..."
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTask()}
                className="h-9"
              />
              <Button size="icon" onClick={addTask} className="h-9 w-9 shrink-0 bg-emerald-600 hover:bg-emerald-700">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
              {tasks.map((task) => (
                <div key={task.id} className={cn('flex items-center gap-3 p-2.5 rounded-lg border transition-colors', task.done && 'bg-muted/50 opacity-70')}>
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={cn('h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors', task.done ? 'bg-emerald-500 border-emerald-500' : 'border-muted-foreground/30 hover:border-emerald-500')}
                  >
                    {task.done && <CheckCircle className="h-3.5 w-3.5 text-white" />}
                  </button>
                  <span className={cn('text-sm flex-1', task.done && 'line-through text-muted-foreground')}>{task.text}</span>
                  <button onClick={() => removeTask(task.id)} className="text-muted-foreground hover:text-red-500 transition-colors shrink-0">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {tasks.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No tasks. Add one above!</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Your performance at a glance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Sales Target Progress</span>
                <span className="text-sm text-muted-foreground">{salesTargetCurrent}/{salesTargetTotal} ({salesTargetPct}%)</span>
              </div>
              <Progress value={salesTargetPct} className="h-3" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium">Customer Inquiries Pending</span>
              </div>
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">5</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium">Vehicles in Your Portfolio</span>
              </div>
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">12</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium">Customer Satisfaction</span>
              </div>
              <span className="text-sm font-medium text-emerald-700">4.8/5.0</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[280px] overflow-y-auto space-y-4 pr-1">
              {recentActivity.map((activity, idx) => {
                const Icon = activity.icon;
                return (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={cn('p-2 rounded-lg shrink-0', activity.color)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}