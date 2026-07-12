'use client';

import { useState } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Bell,
  MessageSquare,
  Tag,
  TrendingDown,
  CalendarCheck,
  CreditCard,
  CheckCheck,
  X,
  ArrowRight,
  Car,
  Wrench,
  FileText,
  Star,
  AlertCircle,
  ChevronRight,
  Reply,
  ThumbsUp,
  Package,
} from 'lucide-react';

/* ── Types ── */
interface NotificationItem {
  id: string;
  type: 'message' | 'offer' | 'price_drop' | 'booking' | 'payment' | 'system';
  title: string;
  description: string;
  timeAgo: string;
  isRead: boolean;
  actionLabel?: string;
  actionView?: string;
  avatarName?: string;
  avatarInitials?: string;
}

type NotificationFilter = 'all' | 'message' | 'offer' | 'price_drop' | 'booking' | 'payment';

/* ── Demo Data ── */
const demoNotifications: NotificationItem[] = [
  {
    id: 'n1',
    type: 'message',
    title: 'New message from Ahmed Raza',
    description: 'Is the Honda Civic 2024 still available? I\'d like to schedule a test drive.',
    timeAgo: '2 min ago',
    isRead: false,
    actionLabel: 'Reply',
    actionView: 'chat',
    avatarName: 'Ahmed Raza',
    avatarInitials: 'AR',
  },
  {
    id: 'n2',
    type: 'price_drop',
    title: 'Price dropped on Toyota Corolla 2023',
    description: 'The price has been reduced from PKR 5,899,000 to PKR 5,499,000. Save PKR 400,000!',
    timeAgo: '15 min ago',
    isRead: false,
    actionLabel: 'View',
    actionView: 'vehicle-detail',
    avatarInitials: 'TC',
  },
  {
    id: 'n3',
    type: 'offer',
    title: 'New offer on Mercedes C200 2023',
    description: 'Hassan Sheikh has made an offer of PKR 18,500,000 for your listed vehicle.',
    timeAgo: '1 hour ago',
    isRead: false,
    actionLabel: 'Accept',
    actionView: 'customer-dashboard',
    avatarName: 'Hassan Sheikh',
    avatarInitials: 'HS',
  },
  {
    id: 'n4',
    type: 'booking',
    title: 'Test drive confirmed for Saturday',
    description: 'Your test drive for Honda Civic Turbo RS is confirmed. 10:00 AM at DHA showroom.',
    timeAgo: '2 hours ago',
    isRead: false,
    actionLabel: 'View',
    actionView: 'customer-dashboard',
    avatarInitials: 'HC',
  },
  {
    id: 'n5',
    type: 'payment',
    title: 'Payment received - PKR 50,000',
    description: 'Security deposit for Toyota Yaris rental has been received and confirmed.',
    timeAgo: '3 hours ago',
    isRead: true,
    actionLabel: 'View',
    actionView: 'customer-wallet',
    avatarInitials: 'FM',
  },
  {
    id: 'n6',
    type: 'message',
    title: 'Usman Motors sent you a message',
    description: 'We have 5 new Toyota Yaris units arriving next week. Interested in pre-booking?',
    timeAgo: '5 hours ago',
    isRead: true,
    actionLabel: 'Reply',
    actionView: 'chat',
    avatarName: 'Usman Motors',
    avatarInitials: 'UM',
  },
  {
    id: 'n7',
    type: 'offer',
    title: 'Counter-offer received',
    description: 'Fatima Khan countered your offer on BMW 3 Series with PKR 15,200,000.',
    timeAgo: 'Yesterday',
    isRead: true,
    actionLabel: 'View',
    actionView: 'customer-dashboard',
    avatarName: 'Fatima Khan',
    avatarInitials: 'FK',
  },
  {
    id: 'n8',
    type: 'price_drop',
    title: 'Suzuki Alto VXR price reduced',
    description: 'Good news! The Suzuki Alto VXR 2024 price dropped to PKR 2,399,000.',
    timeAgo: 'Yesterday',
    isRead: true,
    actionLabel: 'View',
    actionView: 'vehicle-detail',
    avatarInitials: 'SA',
  },
  {
    id: 'n9',
    type: 'booking',
    title: 'Service appointment reminder',
    description: 'Your car service at Ali Auto Services is scheduled for tomorrow at 9:00 AM.',
    timeAgo: 'Yesterday',
    isRead: true,
    actionLabel: 'View',
    actionView: 'customer-services',
    avatarInitials: 'AA',
  },
  {
    id: 'n10',
    type: 'payment',
    title: 'Rental payment processed',
    description: 'PKR 45,000 has been charged for your 3-day Honda City rental (completed).',
    timeAgo: '2 days ago',
    isRead: true,
    actionLabel: 'View',
    actionView: 'customer-wallet',
    avatarInitials: 'FM',
  },
  {
    id: 'n11',
    type: 'message',
    title: 'Ayesha Siddiqui liked your listing',
    description: 'Your Toyota Corolla XLi 2023 listing received a new inquiry.',
    timeAgo: '2 days ago',
    isRead: true,
    actionLabel: 'View',
    actionView: 'customer-dashboard',
    avatarName: 'Ayesha Siddiqui',
    avatarInitials: 'AS',
  },
  {
    id: 'n12',
    type: 'booking',
    title: 'Insurance policy renewal reminder',
    description: 'Your vehicle insurance with Jubilee Insurance expires in 15 days. Renew now.',
    timeAgo: '3 days ago',
    isRead: true,
    actionLabel: 'Renew',
    actionView: 'customer-services',
    avatarInitials: 'JI',
  },
];

/* ── Icon & Color helpers ── */
function getNotificationIcon(type: NotificationItem['type']) {
  switch (type) {
    case 'message': return <MessageSquare className="h-4 w-4" />;
    case 'offer': return <Tag className="h-4 w-4" />;
    case 'price_drop': return <TrendingDown className="h-4 w-4" />;
    case 'booking': return <CalendarCheck className="h-4 w-4" />;
    case 'payment': return <CreditCard className="h-4 w-4" />;
    case 'system': return <AlertCircle className="h-4 w-4" />;
    default: return <Bell className="h-4 w-4" />;
  }
}

function getNotificationIconBg(type: NotificationItem['type']) {
  switch (type) {
    case 'message': return 'bg-blue-500/15 text-blue-400';
    case 'offer': return 'bg-amber-500/15 text-amber-400';
    case 'price_drop': return 'bg-emerald-500/15 text-emerald-400';
    case 'booking': return 'bg-purple-500/15 text-purple-400';
    case 'payment': return 'bg-cyan-500/15 text-cyan-400';
    case 'system': return 'bg-red-500/15 text-red-400';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getAvatarGradient(initials: string) {
  const gradients = [
    'from-blue-500 to-blue-700',
    'from-blue-400 to-indigo-600',
    'from-cyan-500 to-blue-600',
    'from-blue-600 to-purple-600',
    'from-sky-500 to-blue-700',
    'from-blue-500 to-cyan-600',
  ];
  let hash = 0;
  for (let i = 0; i < initials.length; i++) hash = initials.charCodeAt(i) + ((hash << 5) - hash);
  return gradients[Math.abs(hash) % gradients.length];
}

const filterTabs: { value: NotificationFilter; label: string; count: number }[] = [
  { value: 'all', label: 'All', count: 12 },
  { value: 'message', label: 'Messages', count: 3 },
  { value: 'offer', label: 'Offers', count: 2 },
  { value: 'price_drop', label: 'Price Drops', count: 2 },
  { value: 'booking', label: 'Bookings', count: 3 },
  { value: 'payment', label: 'Payments', count: 2 },
];

/* ── Notification Item Component ── */
function NotificationRow({
  notification,
  onAction,
  onDismiss,
}: {
  notification: NotificationItem;
  onAction: (n: NotificationItem) => void;
  onDismiss: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={cn(
        'group relative flex items-start gap-3 px-4 py-3 transition-all duration-200',
        !notification.isRead ? 'bg-primary/[0.04]' : 'hover:bg-white/[0.02]'
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Unread dot */}
      {!notification.isRead && (
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary" />
      )}

      {/* Icon */}
      <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5', getNotificationIconBg(notification.type))}>
        {getNotificationIcon(notification.type)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm leading-snug', !notification.isRead ? 'font-semibold' : 'font-medium text-foreground/90')}>
          {notification.title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.description}</p>

        <div className="flex items-center gap-3 mt-1.5">
          <span className="text-[11px] text-muted-foreground/70">{notification.timeAgo}</span>
          {notification.actionLabel && (
            <button
              onClick={(e) => { e.stopPropagation(); onAction(notification); }}
              className="text-[11px] text-primary font-medium hover:text-primary/80 transition-colors flex items-center gap-0.5"
            >
              {notification.actionLabel}
              <ChevronRight className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      </div>

      {/* Avatar (for some types) */}
      {notification.avatarInitials && (
        <Avatar className="h-8 w-8 shrink-0 mt-0.5">
          <AvatarFallback
            className={cn(
              'bg-gradient-to-br text-white text-[11px] font-semibold',
              getAvatarGradient(notification.avatarInitials)
            )}
          >
            {notification.avatarInitials}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Dismiss on hover */}
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(notification.id); }}
        className={cn(
          'absolute right-2 top-2 h-6 w-6 rounded-full flex items-center justify-center transition-all duration-200',
          hovered
            ? 'opacity-100 bg-muted/80 hover:bg-muted text-muted-foreground'
            : 'opacity-0'
        )}
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ── Main Notifications Panel ── */
export default function NotificationsPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { navigate } = useNavigationStore();
  const [notifications, setNotifications] = useState<NotificationItem[]>(demoNotifications);
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filteredNotifications = activeFilter === 'all'
    ? notifications
    : notifications.filter((n) => n.type === activeFilter);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAction = (notification: NotificationItem) => {
    if (notification.actionView) {
      navigate(notification.actionView as any);
    }
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
        onClick={() => onOpenChange(false)}
      />

      {/* Panel */}
      <div className="fixed right-2 sm:right-4 top-14 sm:top-16 z-50 w-[360px] sm:w-[400px] max-h-[80vh] glass-strong rounded-2xl shadow-2xl shadow-black/30 border border-border/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={handleMarkAllRead}
            className="text-xs text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-1"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-3 pt-2 pb-0">
          <Tabs value={activeFilter} onValueChange={(v) => setActiveFilter(v as NotificationFilter)}>
            <TabsList className="w-full h-auto bg-transparent p-0 gap-0.5 flex-wrap">
              {filterTabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="flex-1 min-w-0 px-1.5 py-1.5 text-[11px] rounded-lg data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:shadow-none h-auto font-medium"
                >
                  <span className="truncate">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <Separator className="opacity-50" />

        {/* Notification List */}
        <ScrollArea className="flex-1 max-h-96">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <div className="w-14 h-14 rounded-full glass-card flex items-center justify-center mb-3">
                <Bell className="h-7 w-7 opacity-30" />
              </div>
              <p className="text-sm font-medium">No notifications</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                {activeFilter === 'all'
                  ? 'You\'re all caught up!'
                  : `No ${activeFilter.replace('_', ' ')} notifications`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/20">
              {filteredNotifications.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onAction={handleAction}
                  onDismiss={handleDismiss}
                />
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <Separator className="opacity-50" />
        <div className="px-4 py-2.5">
          <Button
            variant="ghost"
            className="w-full h-8 text-xs text-primary hover:text-primary/80 hover:bg-primary/5 font-medium"
            onClick={() => {
              navigate('customer-notifications');
              onOpenChange(false);
            }}
          >
            View All Notifications
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </div>
    </>
  );
}