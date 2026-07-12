'use client';

import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Car,
  CalendarCheck,
  ShoppingCart,
  DollarSign,
  HeadphonesIcon,
  BarChart3,
  Settings,
  Globe,
  UserCog,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', view: 'admin-dashboard' },
  { icon: Users, label: 'Users', view: 'admin-users' },
  { icon: Car, label: 'Vehicles', view: 'admin-vehicles' },
  { icon: CalendarCheck, label: 'Rentals', view: 'admin-rentals' },
  { icon: ShoppingCart, label: 'Sales', view: 'admin-sales' },
  { icon: DollarSign, label: 'Finance', view: 'admin-finance' },
  { icon: HeadphonesIcon, label: 'CRM', view: 'admin-crm' },
  { icon: BarChart3, label: 'Reports', view: 'admin-reports' },
  { icon: Globe, label: 'Import/Export', view: 'admin-import-export' },
  { icon: UserCog, label: 'Employees', view: 'admin-employees' },
  { icon: Settings, label: 'Settings', view: 'admin-settings' },
];

export default function AdminSidebar() {
  const { currentView, navigate } = useNavigationStore();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 h-[calc(100vh-4rem)] sticky top-16',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="space-y-1 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => navigate(item.view as any)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center py-3 border-t hover:bg-sidebar-accent/50 transition-colors"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}