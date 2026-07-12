export type AppView =
  | 'storefront'
  | 'vehicle-listing'
  | 'vehicle-detail'
  | 'vehicle-sell'
  | 'services'
  | 'service-detail'
  | 'rentals'
  | 'chat'
  | 'subscriptions'
  // Customer Dashboard tabs
  | 'customer-dashboard'
  | 'customer-listings'
  | 'customer-saved'
  | 'customer-inbox'
  | 'customer-notifications'
  | 'customer-profile'
  | 'customer-reviews'
  | 'customer-services'
  | 'customer-wallet'
  | 'customer-purchases'
  | 'customer-analytics'
  | 'customer-seller'
  // Admin
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-vehicles'
  | 'admin-rentals'
  | 'admin-sales'
  | 'admin-finance'
  | 'admin-crm'
  | 'admin-reports'
  | 'admin-settings'
  | 'admin-import-export'
  | 'admin-employees'
  | 'admin-services'
  | 'admin-bookings'
  | 'admin-payments'
  | 'admin-advertisements'
  | 'admin-coupons'
  // Dealer
  | 'dealer-dashboard'
  | 'dealer-inventory'
  | 'dealer-sales'
  | 'dealer-rentals'
  | 'dealer-team'
  | 'dealer-leads'
  // Employee
  | 'employee-dashboard'
  | 'employee-attendance'
  | 'employee-leave'
  | 'employee-payroll';

export interface NavigationState {
  currentView: AppView;
  viewParams: Record<string, string>;
  previousView: AppView | null;
  navigate: (view: AppView, params?: Record<string, string>) => void;
  goBack: () => void;
}

export interface AuthState {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    phone?: string;
    avatar?: string;
  } | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  setUser: (user: AuthState['user']) => void;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  variant?: string;
  bodyType: string;
  category: string;
  condition: string;
  transmission: string;
  fuelType: string;
  engine?: string;
  engineCapacity?: string;
  mileage?: number;
  color?: string;
  interiorColor?: string;
  vin: string;
  chassisNo?: string;
  registrationNo?: string;
  registrationCity?: string;
  registrationStatus: string;
  ownershipHistory?: string;
  price: number;
  negotiatedPrice?: number;
  currency: string;
  isFeatured: boolean;
  isAvailable: boolean;
  isRentalAvailable: boolean;
  rentalPriceDaily?: number;
  rentalPriceWeekly?: number;
  rentalPriceMonthly?: number;
  dealerId?: string;
  status: string;
  images?: string | string[];
  features?: string | string[];
  specifications?: string | Record<string, string>;
  inspectionReport?: string;
  serviceHistory?: string;
  warrantyDetails?: string;
  description?: string;
  viewsCount: number;
  inquiriesCount: number;
  createdAt: string;
  updatedAt: string;
  dealer?: {
    id: string;
    companyName: string;
    rating: number;
  };
  _count?: {
    reviews: number;
    wishlistItems: number;
  };
}

export interface RentalBooking {
  id: string;
  userId: string;
  vehicleId: string;
  startDate: string;
  endDate: string;
  rentalType: string;
  totalPrice: number;
  securityDeposit: number;
  status: string;
  withChauffeur: boolean;
  airportPickup: boolean;
  pickupLocation?: string;
  returnLocation?: string;
  vehicle?: Vehicle;
  user?: { id: string; name: string; email: string; phone?: string };
}

export interface ServiceListing {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  priceType: string;
  location: string;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  gallery?: string[];
  workingHours?: string;
  phone?: string;
  isVerified: boolean;
  isFeatured: boolean;
}

export interface DashboardStats {
  totalRevenue: number;
  totalRentals: number;
  totalVehicleSales: number;
  activeCustomers: number;
  activeDealers: number;
  employees: number;
  monthlyIncome: number;
  pendingApprovals: number;
  totalVehicles: number;
  availableVehicles: number;
  soldVehicles: number;
  rentedVehicles: number;
}

export interface ChartData {
  name: string;
  revenue: number;
  sales: number;
  rentals: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'voice';
  timestamp: string;
  isRead: boolean;
  sender?: { id: string; name: string; avatar?: string };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  status: string;
  createdAt: string;
  referenceId?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  duration: string;
  features: string[];
  maxListings: number;
  isPopular?: boolean;
}

export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  serviceTitle: string;
  date: string;
  time: string;
  status: string;
  price: number;
  location: string;
  notes?: string;
}