'use client';

import { useNavigationStore } from '@/stores/navigation';
import { useAuthStore } from '@/stores/auth';
import { useEffect, useState } from 'react';

// Storefront (V2 - Dark Luxury)
import StorefrontHomeV2 from '@/components/storefront/storefront-home-v2';
import VehicleListingV2 from '@/components/storefront/vehicle-listing-v2';
import VehicleDetailV2 from '@/components/storefront/vehicle-detail-v2';
import VehicleSellPage from '@/components/storefront/vehicle-sell-page';
import ServicesPage from '@/components/storefront/services-page';
import ChatPage from '@/components/storefront/chat-page';
import RentalPage from '@/components/storefront/rental-page';

// Customer Dashboard V2
import CustomerDashboardV2 from '@/components/storefront/customer-dashboard-v2';

// Auth
import AuthModal from '@/components/shared/auth-modal';

// Admin
import AdminDashboard from '@/components/admin/admin-dashboard';
import AdminUsers from '@/components/admin/admin-users';
import AdminVehicles from '@/components/admin/admin-vehicles';
import AdminRentals from '@/components/admin/admin-rentals';
import AdminSales from '@/components/admin/admin-sales';
import AdminFinance from '@/components/admin/admin-finance';
import AdminCRM from '@/components/admin/admin-crm';
import AdminReports from '@/components/admin/admin-reports';
import AdminSettings from '@/components/admin/admin-settings';
import AdminImportExport from '@/components/admin/admin-import-export';
import AdminEmployees from '@/components/admin/admin-employees';

// Dealer
import DealerDashboard from '@/components/dealer/dealer-dashboard';
import DealerInventory from '@/components/dealer/dealer-inventory';
import DealerSales from '@/components/dealer/dealer-sales';
import DealerRentals from '@/components/dealer/dealer-rentals';

// Employee
import EmployeeDashboard from '@/components/employee/employee-dashboard';
import EmployeeAttendance from '@/components/employee/employee-attendance';
import EmployeeLeave from '@/components/employee/employee-leave';
import EmployeePayroll from '@/components/employee/employee-payroll';

// Shared
import AppHeader from '@/components/shared/app-header';
import AppFooter from '@/components/shared/app-footer';
import AdminSidebar from '@/components/shared/admin-sidebar';
import DealerSidebar from '@/components/shared/dealer-sidebar';
import EmployeeSidebar from '@/components/shared/employee-sidebar';

const viewComponents: Record<string, React.ComponentType> = {
  // Storefront
  storefront: StorefrontHomeV2,
  'vehicle-listing': VehicleListingV2,
  'vehicle-detail': VehicleDetailV2,
  'vehicle-sell': VehicleSellPage,
  services: ServicesPage,
  rentals: RentalPage,
  chat: ChatPage,
  // Customer Dashboard tabs (all use the same V2 component with tab param)
  'customer-dashboard': CustomerDashboardV2,
  'customer-listings': CustomerDashboardV2,
  'customer-saved': CustomerDashboardV2,
  'customer-inbox': CustomerDashboardV2,
  'customer-notifications': CustomerDashboardV2,
  'customer-profile': CustomerDashboardV2,
  'customer-reviews': CustomerDashboardV2,
  'customer-services': CustomerDashboardV2,
  'customer-wallet': CustomerDashboardV2,
  'customer-purchases': CustomerDashboardV2,
  'customer-analytics': CustomerDashboardV2,
  'customer-seller': CustomerDashboardV2,
  // Admin
  'admin-dashboard': AdminDashboard,
  'admin-users': AdminUsers,
  'admin-vehicles': AdminVehicles,
  'admin-rentals': AdminRentals,
  'admin-sales': AdminSales,
  'admin-finance': AdminFinance,
  'admin-crm': AdminCRM,
  'admin-reports': AdminReports,
  'admin-settings': AdminSettings,
  'admin-import-export': AdminImportExport,
  'admin-employees': AdminEmployees,
  // Dealer
  'dealer-dashboard': DealerDashboard,
  'dealer-inventory': DealerInventory,
  'dealer-sales': DealerSales,
  'dealer-rentals': DealerRentals,
  // Employee
  'employee-dashboard': EmployeeDashboard,
  'employee-attendance': EmployeeAttendance,
  'employee-leave': EmployeeLeave,
  'employee-payroll': EmployeePayroll,
};

function AppRouter() {
  const { currentView } = useNavigationStore();
  const { user, setUser } = useAuthStore();
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, [setUser]);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isDealer = user?.role === 'dealer';
  const isEmployee = user?.role === 'employee';
  const isPortal = isAdmin || isDealer || isEmployee;
  const showAdminSidebar = currentView.startsWith('admin-');
  const showDealerSidebar = currentView.startsWith('dealer-');
  const showEmployeeSidebar = currentView.startsWith('employee-');
  const showSidebar = isPortal && (showAdminSidebar || showDealerSidebar || showEmployeeSidebar);
  const isFullscreenView = ['chat'].includes(currentView);

  const ViewComponent = viewComponents[currentView] || StorefrontHomeV2;

  return (
    <div className="min-h-screen flex flex-col">
      {!isFullscreenView && (
        <AppHeader
          onLoginClick={() => { setAuthMode('login'); setShowAuth(true); }}
          onRegisterClick={() => { setAuthMode('register'); setShowAuth(true); }}
        />
      )}

      {showSidebar ? (
        <div className="flex-1 flex">
          {showAdminSidebar && <AdminSidebar />}
          {showDealerSidebar && <DealerSidebar />}
          {showEmployeeSidebar && <EmployeeSidebar />}
          <main className="flex-1 overflow-auto">
            <ViewComponent key={currentView} />
          </main>
        </div>
      ) : (
        <main className="flex-1">
          <ViewComponent key={currentView} />
        </main>
      )}

      {!isFullscreenView && <AppFooter />}

      <AuthModal
        open={showAuth}
        onOpenChange={setShowAuth}
        defaultMode={authMode}
      />
    </div>
  );
}

export default function Home() {
  return <AppRouter />;
}