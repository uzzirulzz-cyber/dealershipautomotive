# Task ID: 5 - Customer Storefront UI

## Agent: Frontend Storefront Builder

## Task
Build all 5 customer-facing storefront components for the Friends Motor automotive marketplace.

## Files Created/Modified

### 1. `src/components/storefront/storefront-home.tsx`
- **14 comprehensive sections** on the main landing page:
  - (a) Hero Banner with gradient emerald background, search bar (make/model/price), CTA buttons
  - (b) Stats Bar: 500+ Vehicles, 200+ Customers, 50+ Dealers, 10+ Years
  - (c) Vehicle Categories Grid: 12 category cards with icons and counts
  - (d) Featured Vehicles Carousel: horizontal scrollable with navigation arrows
  - (e) Latest Arrivals: 4-6 compact vehicle cards grid
  - (f) Rental Offers: vehicles with rental pricing and "Book Now" buttons
  - (g) Luxury Collection: amber-accented premium section
  - (h) Budget-Friendly Section: vehicles under 3M PKR
  - (i) Finance Calculator: interactive sliders for loan amount, rate, tenure with real-time EMI
  - (j) Testimonials: 3 customer reviews with star ratings (API + fallback)
  - (k) Insurance Partners: Jubilee, EFU, Adamjee, State Life, Pak Qatar
  - (l) Company Achievements: 4 award cards
  - (m) Automotive News: 3 news article cards
  - (n) Contact/Inquiry Form: POSTs to `/api/inquiries`
- Data fetching from `/api/vehicles` with various query params
- PKR currency formatting throughout
- Responsive design with mobile-first approach

### 2. `src/components/storefront/vehicle-listing.tsx`
- **Search/Filter Bar**: search input, sort dropdown, collapsible filter panel
- **8 filter types**: category, make, body type, fuel type, transmission, year range, price range
- Active filters display with individual clear buttons + "Clear all"
- Results count display
- Vehicle grid (1-4 columns responsive) with:
  - Image with condition/featured/rental badges
  - Wishlist heart button with toggle
  - Price, mileage, fuel, transmission, registration city
- Pagination with smart page number display
- Loading skeletons and empty states
- Applies `viewParams` from navigation for pre-filtered listing

### 3. `src/components/storefront/vehicle-detail.tsx`
- **Image Gallery**: main large image + clickable thumbnail row
- **Vehicle Title**: Year Make Model Variant with category/condition badges
- **Price**: large formatted price with estimated EMI
- **Quick Specs Bar**: 6 specs in a 3-column grid (mileage, engine, transmission, fuel, color, year)
- **Tabs Section**:
  - Overview: description, VIN, registration info, ownership history
  - Specifications: key-value table with fallback defaults
  - Features: badge grid with check icons
  - Reviews: list + "Write Review" form with star rating
- **Action Buttons**: Buy Now, Test Drive, Reserve, Wishlist (toggle), Share (copy link), Compare
- **Rental Availability** card with daily/weekly/monthly prices
- **Dealer Info** card with company name and rating
- **EMI Calculator**: inline with sliders
- **Inquiry Form**: name, email, phone, message → POST to `/api/inquiries`
- **Similar Vehicles**: 4 vehicles from same category/bodyType
- Loading skeleton and 404 states

### 4. `src/components/storefront/rental-page.tsx`
- **4 Rental Plan Cards**: Daily, Weekly, Monthly, Corporate with click-to-select
- **Available Vehicles Grid**: vehicles with `isRentalAvailable=true`, showing rental prices
- **Booking Form** with:
  - Vehicle select dropdown
  - Pickup/Return date inputs with validation
  - Rental type select
  - Chauffeur toggle (+PKR 2,000/day)
  - Airport pickup toggle (+PKR 3,000)
  - Pickup location input
  - Real-time price calculation summary
  - Security deposit (20%)
  - POSTs to `/api/rentals`
- **How It Works**: 4-step process (Browse → Book → Pickup → Enjoy)
- **Rental Requirements**: license, age, deposit, documents info cards

### 5. `src/components/storefront/customer-dashboard.tsx`
- **Auth Gate**: shows login prompt if not authenticated
- **Welcome Card** with user avatar, name, loyalty points
- **Stats Cards**: Purchases, Rentals, Wishlist, Points
- **7 Tabs**:
  - My Vehicles: purchase order table with status/payment badges
  - Rentals: rental history table with status badges
  - Wishlist: vehicle card grid with remove button
  - Payments: transaction table with credit/debit coloring
  - Documents: empty state placeholder
  - Support: empty state with "Create Ticket" button
  - Profile: edit form (name, email, phone, address) + account info sidebar
- Fetches from `/api/sales`, `/api/rentals`, `/api/finance/transactions`
- Loading skeletons for all tabs

## Technical Details
- All components use `'use client'` directive
- shadcn/ui components used: Card, Button, Input, Select, Badge, Tabs, Slider, Skeleton, Separator, Avatar, Table, Switch, Textarea
- Lucide React icons throughout
- Emerald green primary, amber accent color scheme
- PKR currency formatting: `new Intl.NumberFormat('en-PK').format(price)`
- Toast notifications via sonner
- Responsive: mobile-first with sm/md/lg/xl breakpoints
- Navigation via `useNavigationStore` (navigate/goBack)
- No blue/indigo colors used
- Vehicle images/spectifications/features parsed from JSON strings

## Status
✅ All 5 files complete and linting clean (no storefront-specific errors)