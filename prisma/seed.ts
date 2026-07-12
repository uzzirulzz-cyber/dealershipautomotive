import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Vehicle and content images are stored locally in /public/vehicles, /public/news, /public/logos

async function main() {
  console.log('🌱 Seeding Friends Motor database...');

  // Clean existing data (order matters for foreign keys)
  console.log('Cleaning existing data...');
  const tables = [
    'Transaction', 'Attendance', 'PayrollRecord', 'LeaveRequest',
    'LoginLog', 'Notification', 'SupportTicket', 'Wishlist',
    'VehicleReview', 'RentalBooking', 'PurchaseOrder', 'Inquiry',
    'Shipment', 'NewsArticle', 'Testimonial', 'InsurancePartner',
    'Branch', 'CompanySetting', 'EmployeeProfile', 'DealerProfile',
    'CustomerProfile', 'Vehicle', 'User', 'Account', 'Session',
  ];
  for (const t of tables) {
    try {
      // @ts-expect-error dynamic table access
      await prisma[t].deleteMany();
    } catch {}
  }

  // ======== USERS ========
  console.log('Creating users...');
  const hashedPassword = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@friendsmotor.pk',
      password: hashedPassword,
      name: 'Ahmed Khan',
      phone: '+92-300-1234567',
      role: 'admin',
      status: 'active',
      emailVerified: new Date(),
    },
  });

  const dealer = await prisma.user.create({
    data: {
      email: 'dealer@friendsmotor.pk',
      password: hashedPassword,
      name: 'Bilal Sheikh',
      phone: '+92-321-9876543',
      role: 'dealer',
      status: 'active',
      emailVerified: new Date(),
    },
  });

  const employee = await prisma.user.create({
    data: {
      email: 'employee@friendsmotor.pk',
      password: hashedPassword,
      name: 'Usman Ali',
      phone: '+92-333-5551234',
      role: 'employee',
      status: 'active',
      emailVerified: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: 'customer@test.com',
      password: hashedPassword,
      name: 'Sara Ahmed',
      phone: '+92-345-7778899',
      role: 'customer',
      status: 'active',
      emailVerified: new Date(),
    },
  });

  // Extra users for data richness
  const customer2 = await prisma.user.create({
    data: {
      email: 'hassan@gmail.com',
      password: hashedPassword,
      name: 'Hassan Raza',
      phone: '+92-312-1112233',
      role: 'customer',
      status: 'active',
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      email: 'fatima@yahoo.com',
      password: hashedPassword,
      name: 'Fatima Noor',
      phone: '+92-321-4445566',
      role: 'customer',
      status: 'active',
    },
  });

  // ======== PROFILES ========
  console.log('Creating profiles...');

  await prisma.customerProfile.create({
    data: {
      userId: customer.id,
      cnic: '35202-1234567-1',
      address: 'House 12, Block D, DHA Phase 6',
      city: 'Karachi',
      country: 'Pakistan',
      occupation: 'Software Engineer',
      kycVerified: true,
      loyaltyPoints: 2500,
      totalPurchases: 2,
      totalRentals: 3,
    },
  });

  await prisma.customerProfile.create({
    data: {
      userId: customer2.id,
      city: 'Lahore',
      country: 'Pakistan',
      occupation: 'Business Owner',
      kycVerified: true,
      loyaltyPoints: 1200,
      totalPurchases: 1,
      totalRentals: 1,
    },
  });

  await prisma.customerProfile.create({
    data: {
      userId: customer3.id,
      city: 'Islamabad',
      country: 'Pakistan',
      occupation: 'Doctor',
      kycVerified: false,
      loyaltyPoints: 500,
    },
  });

  const dealerProfile = await prisma.dealerProfile.create({
    data: {
      userId: dealer.id,
      companyName: 'Sheikh Auto Gallery',
      businessReg: 'BR-2024-7890',
      taxNumber: 'NTN-1234567-8',
      address: 'Plot 45, Khalid Bin Waleed Road',
      city: 'Karachi',
      country: 'Pakistan',
      phone: '+92-321-9876543',
      website: 'https://sheikhauto.pk',
      commissionRate: 5.0,
      totalSales: 28,
      totalRevenue: 45000000,
      rating: 4.7,
      status: 'approved',
    },
  });

  const employeeProfile = await prisma.employeeProfile.create({
    data: {
      userId: employee.id,
      employeeId: 'FM-001',
      department: 'sales',
      position: 'Senior Sales Executive',
      salary: 120000,
      joiningDate: new Date('2022-03-15'),
      status: 'active',
      performanceScore: 87,
      totalSales: 45,
      commissionEarned: 580000,
    },
  });

  // Extra employees
  const emp2 = await prisma.user.create({
    data: {
      email: 'ali.hr@friendsmotor.pk',
      password: hashedPassword,
      name: 'Ali Hussain',
      phone: '+92-334-6667788',
      role: 'employee',
      status: 'active',
    },
  });

  const emp2Profile = await prisma.employeeProfile.create({
    data: {
      userId: emp2.id,
      employeeId: 'FM-002',
      department: 'hr',
      position: 'HR Manager',
      salary: 150000,
      joiningDate: new Date('2021-06-01'),
      status: 'active',
      performanceScore: 92,
      totalSales: 0,
      commissionEarned: 0,
    },
  });

  const emp3 = await prisma.user.create({
    data: {
      email: 'kiran.finance@friendsmotor.pk',
      password: hashedPassword,
      name: 'Kiran Fatima',
      phone: '+92-301-9990011',
      role: 'employee',
      status: 'active',
    },
  });

  const emp3Profile = await prisma.employeeProfile.create({
    data: {
      userId: emp3.id,
      employeeId: 'FM-003',
      department: 'finance',
      position: 'Accounts Manager',
      salary: 130000,
      joiningDate: new Date('2022-01-10'),
      status: 'active',
      performanceScore: 90,
      totalSales: 0,
      commissionEarned: 0,
    },
  });

  // ======== VEHICLES (35 vehicles) ========
  console.log('Creating vehicles...');

  const vehicleData = [
    // NEW SEDANS
    {
      make: 'Toyota', model: 'Corolla', year: 2024, variant: 'XLi MT',
      bodyType: 'sedan', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '1.6L 4-Cylinder DOHC', engineCapacity: '1298cc',
      color: 'White', interiorColor: 'Black',
      vin: 'JTDBR32E460000001', registrationNo: 'KHI-ABC-1234', registrationCity: 'Karachi',
      price: 5299000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 8000, rentalPriceWeekly: 48000, rentalPriceMonthly: 160000,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-corolla-2024-white.png']),
      features: JSON.stringify(['Power Steering', 'AC', 'Power Windows', 'Central Locking', 'Airbags', 'ABS']),
      specifications: JSON.stringify({ 'Horsepower': '121 hp', 'Torque': '153 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '42L', 'Mileage (City)': '12 km/L', 'Mileage (Highway)': '16 km/L' }),
      description: 'Brand new Toyota Corolla XLi 2024 in pristine white. Zero meter, unregistered with complete factory warranty. Features the reliable 1.6L engine with excellent fuel economy.',
      viewsCount: 342, inquiriesCount: 18,
    },
    {
      make: 'Toyota', model: 'Corolla', year: 2024, variant: 'GLi CVT',
      bodyType: 'sedan', category: 'new', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '1.6L 4-Cylinder DOHC', engineCapacity: '1298cc',
      color: 'Silver', interiorColor: 'Beige',
      vin: 'JTDBR32E460000002', registrationNo: 'LHE-DEF-5678', registrationCity: 'Lahore',
      price: 5899000, isFeatured: true, isAvailable: true, isRentalAvailable: false,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-corolla-gli-2024-silver.png']),
      features: JSON.stringify(['Power Steering', 'Climate Control', 'Cruise Control', 'Touchscreen', 'Rear Camera', 'Smart Key', 'Push Start', 'Airbags', 'ABS', 'VSC']),
      specifications: JSON.stringify({ 'Horsepower': '121 hp', 'Torque': '153 Nm', 'Top Speed': '185 km/h', 'Fuel Tank': '42L', 'Mileage (City)': '13 km/L', 'Mileage (Highway)': '17 km/L' }),
      description: 'Top-of-the-line Toyota Corolla GLi 2024 with CVT transmission. Silver metallic with beige interior. Loaded with modern features and safety technology.',
      viewsCount: 567, inquiriesCount: 29,
    },
    {
      make: 'Honda', model: 'Civic', year: 2024, variant: 'Oriel MT',
      bodyType: 'sedan', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '1.5L VTEC Turbo', engineCapacity: '1498cc',
      color: 'Blue', interiorColor: 'Black',
      vin: 'SHHFK8G04MU000003', registrationNo: 'ISB-GHI-9012', registrationCity: 'Islamabad',
      price: 8499000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 12000, rentalPriceWeekly: 72000, rentalPriceMonthly: 240000,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/honda-civic-2024-blue.png']),
      features: JSON.stringify(['Turbo Engine', 'Sport Mode', 'LaneWatch Camera', 'Push Button Start', 'Dual Zone AC', 'Alloy Wheels', 'LED Headlights', 'Moonroof', 'Honda Sensing']),
      specifications: JSON.stringify({ 'Horsepower': '174 hp', 'Torque': '240 Nm', 'Top Speed': '200 km/h', 'Fuel Tank': '47L', 'Mileage (City)': '11 km/L', 'Mileage (Highway)': '15 km/L' }),
      description: 'The all-new Honda Civic 2024 Oriel with the legendary 1.5L VTEC Turbo engine. A perfect blend of performance, luxury, and safety. Rally Blue with premium black interior.',
      viewsCount: 891, inquiriesCount: 42,
    },
    {
      make: 'Honda', model: 'City', year: 2024, variant: '1.5L Aspire',
      bodyType: 'sedan', category: 'new', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '1.5L i-VTEC', engineCapacity: '1498cc',
      color: 'Red', interiorColor: 'Black',
      vin: 'SHHFK6G08NU000004', registrationNo: 'KHI-JKL-3456', registrationCity: 'Karachi',
      price: 4899000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/honda-city-2024-red.png']),
      features: JSON.stringify(['i-VTEC Engine', 'Paddle Shifters', 'Touchscreen Display', 'Rear Camera', 'Push Start', 'LED Tail Lights', 'Alloy Wheels']),
      specifications: JSON.stringify({ 'Horsepower': '119 hp', 'Torque': '145 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '40L', 'Mileage (City)': '14 km/L', 'Mileage (Highway)': '18 km/L' }),
      description: 'Honda City Aspire 1.5L 2024 in Radiant Red. The most fuel-efficient sedan in its class with premium features and Honda reliability.',
      viewsCount: 234, inquiriesCount: 15,
    },
    // USED SEDANS
    {
      make: 'Toyota', model: 'Corolla', year: 2021, variant: 'Altis Grande 1.8 CVT',
      bodyType: 'sedan', category: 'used', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '1.8L 2ZR-FAE', engineCapacity: '1798cc',
      color: 'Black', interiorColor: 'Beige',
      vin: 'JTDBR32E470000005', registrationNo: 'KHI-MNO-7890', registrationCity: 'Karachi',
      price: 6200000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 7000, rentalPriceWeekly: 42000,
      mileage: 28000, dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-corolla-altis-2021-black.png']),
      features: JSON.stringify(['Leather Seats', 'Sunroof', 'Navigation', 'JBL Sound System', 'Smart Entry', 'LED Headlights', 'Fog Lights', 'Rear Spoiler']),
      specifications: JSON.stringify({ 'Horsepower': '138 hp', 'Torque': '173 Nm', 'Top Speed': '195 km/h', 'Fuel Tank': '55L', 'Mileage (City)': '11 km/L', 'Mileage (Highway)': '15 km/L' }),
      description: 'Well-maintained 2021 Corolla Altis Grande in Midnight Black. Single owner, complete service history, all original paint. Comes with sunroof and premium JBL audio.',
      viewsCount: 456, inquiriesCount: 22,
    },
    {
      make: 'Suzuki', model: 'Alto', year: 2023, variant: 'VXR',
      bodyType: 'hatchback', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '660cc R06A', engineCapacity: '660cc',
      color: 'White', interiorColor: 'Black',
      vin: 'TSMAZC11S0000006', registrationNo: 'LHE-PQR-1234', registrationCity: 'Lahore',
      price: 2299000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/suzuki-alto-2023-white.png']),
      features: JSON.stringify(['AC', 'Power Steering', 'Airbags', 'ABS', 'Speaker System']),
      specifications: JSON.stringify({ 'Horsepower': '39 hp', 'Torque': '56 Nm', 'Top Speed': '130 km/h', 'Fuel Tank': '27L', 'Mileage (City)': '18 km/L', 'Mileage (Highway)': '24 km/L' }),
      description: 'The most economical car in Pakistan. Brand new Suzuki Alto VXR 2023, perfect for city driving. Zero meter with company warranty.',
      viewsCount: 178, inquiriesCount: 9,
    },
    {
      make: 'Suzuki', model: 'Cultus', year: 2023, variant: 'VXR',
      bodyType: 'hatchback', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '1.0L K10B', engineCapacity: '998cc',
      color: 'Silver', interiorColor: 'Black',
      vin: 'TSMAZC22S0000007', registrationNo: 'KHI-STU-5678', registrationCity: 'Karachi',
      price: 3199000, isFeatured: false, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 4000, rentalPriceWeekly: 24000,
      status: 'available',
      images: JSON.stringify(['/vehicles/suzuki-cultus-2023-silver.png']),
      features: JSON.stringify(['AC', 'Power Steering', 'Power Windows', 'Central Locking', 'Airbags']),
      specifications: JSON.stringify({ 'Horsepower': '67 hp', 'Torque': '90 Nm', 'Top Speed': '155 km/h', 'Fuel Tank': '35L', 'Mileage (City)': '16 km/L', 'Mileage (Highway)': '21 km/L' }),
      description: 'Suzuki Cultus VXR 2023 in Silver. A great family hatchback with spacious interior and excellent fuel economy.',
      viewsCount: 145, inquiriesCount: 8,
    },
    // LUXURY
    {
      make: 'Mercedes-Benz', model: 'C-Class', year: 2023, variant: 'C200 AMG Line',
      bodyType: 'sedan', category: 'luxury', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '2.0L Turbo M264', engineCapacity: '1991cc',
      color: 'Obsidian Black', interiorColor: 'Macchiato Beige',
      vin: 'W1KZF8DB1RA000008', registrationNo: 'KHI-VWX-9012', registrationCity: 'Karachi',
      price: 28000000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 35000, rentalPriceWeekly: 210000, rentalPriceMonthly: 600000,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/mercedes-c200-2023-black.png']),
      features: JSON.stringify(['AMG Line Package', 'MBUX Infotainment', 'Burmester Sound', '360 Camera', 'Heated Seats', 'Ambient Lighting', 'Digital Cockpit', 'Panoramic Sunroof', 'Active Braking']),
      specifications: JSON.stringify({ 'Horsepower': '258 hp', 'Torque': '370 Nm', 'Top Speed': '250 km/h', 'Fuel Tank': '66L', '0-100 km/h': '6.6s', 'Mileage (City)': '9 km/L', 'Mileage (Highway)': '14 km/L' }),
      description: 'Mercedes C200 AMG Line 2023 in Obsidian Black. Full option with MBUX, Burmester surround sound, and panoramic sunroof. A statement of luxury and performance.',
      viewsCount: 1234, inquiriesCount: 56,
    },
    {
      make: 'BMW', model: '3 Series', year: 2022, variant: '320i M Sport',
      bodyType: 'sedan', category: 'luxury', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '2.0L TwinPower Turbo', engineCapacity: '1998cc',
      color: 'Mineral White', interiorColor: 'Cognac',
      vin: 'WBA8E9G51NA000009', registrationNo: 'LHE-YZA-3456', registrationCity: 'Lahore',
      price: 26500000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 30000, rentalPriceWeekly: 180000,
      mileage: 15000, dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/bmw-320i-2022-white.png']),
      features: JSON.stringify(['M Sport Package', 'iDrive 8', 'Harman Kardon', 'Head-Up Display', 'M Sport Steering', 'Adaptive M Suspension', 'M Sport Brakes', 'Parking Assistant']),
      specifications: JSON.stringify({ 'Horsepower': '258 hp', 'Torque': '400 Nm', 'Top Speed': '250 km/h', 'Fuel Tank': '59L', '0-100 km/h': '6.2s', 'Mileage (City)': '10 km/L', 'Mileage (Highway):': '15 km/L' }),
      description: 'BMW 320i M Sport 2022 in Mineral White. An absolute head-turner with the M Sport package. Low mileage, single owner, full BMW service history.',
      viewsCount: 987, inquiriesCount: 44,
    },
    {
      make: 'Toyota', model: 'Land Cruiser', year: 2023, variant: 'V8 ZX',
      bodyType: 'suv', category: 'luxury', condition: 'excellent',
      transmission: 'automatic', fuelType: 'diesel',
      engine: '4.0L V6 1VD-FTV', engineCapacity: '3956cc',
      color: 'Super White', interiorColor: 'Black',
      vin: 'JTEBU9FJ2000010', registrationNo: 'KHI-BCD-7890', registrationCity: 'Karachi',
      price: 78000000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 50000, rentalPriceWeekly: 300000, rentalPriceMonthly: 900000,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-land-cruiser-v8-2023.png']),
      features: JSON.stringify(['4WD', 'KDSS Suspension', 'Multi-Terrain Monitor', 'Crawl Control', 'JBL Audio', '4-Zone Climate', 'Electric Seats', 'Cool Box', 'Rear Entertainment']),
      specifications: JSON.stringify({ 'Horsepower': '278 hp', 'Torque': '650 Nm', 'Top Speed': '220 km/h', 'Fuel Tank': '93L', 'Mileage (City)': '7 km/L', 'Mileage (Highway)': '10 km/L' }),
      description: 'The king of Pakistani roads. Toyota Land Cruiser V8 ZX 2023 in Super White. Full option with every luxury feature imaginable.',
      viewsCount: 2456, inquiriesCount: 78,
    },
    // SUVS
    {
      make: 'Hyundai', model: 'Tucson', year: 2024, variant: 'GLS FWD',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '2.0L Nu MPi', engineCapacity: '1999cc',
      color: 'Amazon Gray', interiorColor: 'Black',
      vin: 'TMAHY81FSK0011', registrationNo: 'ISB-EFG-1234', registrationCity: 'Islamabad',
      price: 9699000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 10000, rentalPriceWeekly: 60000,
      status: 'available',
      images: JSON.stringify(['/vehicles/hyundai-tucson-2024-gray.png']),
      features: JSON.stringify(['Panoramic Sunroof', '10.25-inch Touchscreen', 'Apple CarPlay', 'Android Auto', 'LED Headlights', 'Smart Key', 'Bluelink Connected']),
      specifications: JSON.stringify({ 'Horsepower': '156 hp', 'Torque': '192 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '62L', 'Mileage (City)': '10 km/L', 'Mileage (Highway):': '14 km/L' }),
      description: 'Hyundai Tucson GLS 2024 in stunning Amazon Gray. A modern SUV with cutting-edge technology, panoramic sunroof, and sophisticated design.',
      viewsCount: 678, inquiriesCount: 31,
    },
    {
      make: 'Kia', model: 'Sportage', year: 2024, variant: 'Alpha',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '2.0L Nu MPi', engineCapacity: '1999cc',
      color: 'Gravity Gold', interiorColor: 'Black',
      vin: 'KNAKM81F2R0012', registrationNo: 'KHI-HIJ-5678', registrationCity: 'Karachi',
      price: 9299000, isFeatured: true, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/kia-sportage-2024-gold.png']),
      features: JSON.stringify(['Dual Panoramic Display', 'Wireless Charging', 'Ventilated Seats', '360 Camera', 'Smart Cruise Control', 'Blind Spot Monitor']),
      specifications: JSON.stringify({ 'Horsepower': '156 hp', 'Torque': '192 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '62L', 'Mileage (City)': '10 km/L', 'Mileage (Highway)': '14 km/L' }),
      description: 'Kia Sportage Alpha 2024 in Gravity Gold. Bold design meets cutting-edge technology. Features dual panoramic displays and advanced ADAS.',
      viewsCount: 534, inquiriesCount: 25,
    },
    {
      make: 'Toyota', model: 'Yaris', year: 2024, variant: 'ATIV X 1.5',
      bodyType: 'sedan', category: 'new', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '1.5L 1NR-FE', engineCapacity: '1496cc',
      color: 'Gray', interiorColor: 'Black',
      vin: 'NHP130R0AG0013', registrationNo: 'LHE-KLM-9012', registrationCity: 'Lahore',
      price: 5199000, isFeatured: false, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 6000, rentalPriceWeekly: 36000,
      status: 'available',
      images: JSON.stringify(['/vehicles/toyota-yaris-2024-gray.png']),
      features: JSON.stringify(['Toyota Safety Sense', 'Pre-Collision System', 'Lane Departure Alert', 'Auto High Beams', '7 Airbags', 'Touchscreen', 'Rear Camera']),
      specifications: JSON.stringify({ 'Horsepower': '107 hp', 'Torque': '140 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '42L', 'Mileage (City)': '14 km/L', 'Mileage (Highway)': '18 km/L' }),
      description: 'Toyota Yaris ATIV X 1.5 2024 in Metallic Gray. Packed with Toyota Safety Sense and 7 airbags. The safest sedan in its segment.',
      viewsCount: 321, inquiriesCount: 16,
    },
    // IMPORTED
    {
      make: 'Toyota', model: 'Corolla', year: 2023, variant: 'Fielder Hybrid 1.8',
      bodyType: 'wagon', category: 'imported', condition: 'excellent',
      transmission: 'cvt', fuelType: 'hybrid',
      engine: '1.8L 2ZR-FXE Hybrid', engineCapacity: '1798cc',
      color: 'White Pearl', interiorColor: 'Gray',
      vin: 'NDE174W0BH0014', registrationNo: 'KHI-NOP-3456', registrationCity: 'Karachi',
      price: 7500000, isFeatured: true, isAvailable: true, isRentalAvailable: false,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-fielder-hybrid-2023.png']),
      features: JSON.stringify(['Hybrid Synergy Drive', 'Eco Mode', 'EV Mode', 'LED Headlights', 'SFTDA', 'Smart Key', 'Push Start', 'Toyota Safety Sense', 'Adaptive Cruise']),
      specifications: JSON.stringify({ 'Horsepower': '98 hp (engine) + 72 hp (motor)', 'Torque': '142 Nm + 163 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '50L', 'Mileage (City)': '22 km/L', 'Mileage (Highway)': '28 km/L' }),
      description: 'Japanese imported Toyota Corolla Fielder Hybrid 2023. Grade X with Toyota Safety Sense. Incredible fuel economy of 22-28 km/L. Fully documented and customs cleared.',
      viewsCount: 765, inquiriesCount: 35,
    },
    {
      make: 'Honda', model: 'Vezel', year: 2023, variant: 'Hybrid Z',
      bodyType: 'suv', category: 'imported', condition: 'excellent',
      transmission: 'cvt', fuelType: 'hybrid',
      engine: '1.5L LEB-H5 Hybrid', engineCapacity: '1496cc',
      color: 'Platinum White', interiorColor: 'Black',
      vin: 'RU4H400001KH0015', registrationNo: 'ISB-QRS-7890', registrationCity: 'Islamabad',
      price: 9800000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 15000, rentalPriceWeekly: 90000,
      dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/honda-vezel-hybrid-2023.png']),
      features: JSON.stringify(['Honda Sensing Suite', 'Electric Parking Brake', 'Auto Brake Hold', 'Lane Keep Assist', 'Adaptive Cruise', 'Collision Mitigation', 'Sensing Camera']),
      specifications: JSON.stringify({ 'Horsepower': '152 hp (combined)', 'Torque': '315 Nm', 'Top Speed': '175 km/h', 'Fuel Tank': '40L', 'Mileage (City)': '20 km/L', 'Mileage (Highway)': '26 km/L' }),
      description: 'Honda Vezel Hybrid Z 2023, imported from Japan. Premium crossover with Honda Sensing safety suite. Excellent fuel economy and low mileage.',
      viewsCount: 890, inquiriesCount: 40,
    },
    {
      make: 'Toyota', model: 'Aqua', year: 2022, variant: 'G',
      bodyType: 'hatchback', category: 'imported', condition: 'good',
      transmission: 'cvt', fuelType: 'hybrid',
      engine: '1.5L 1NZ-FXE Hybrid', engineCapacity: '1496cc',
      color: 'Light Blue', interiorColor: 'Gray',
      vin: 'NHP110R05H0016', registrationNo: 'KHI-TUV-1234', registrationCity: 'Karachi',
      price: 4500000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      mileage: 35000, dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-aqua-2022-blue.png']),
      features: JSON.stringify(['Hybrid System', 'Eco/Power Mode', 'LED Tail Lights', 'Push Start', 'Keyless Entry', 'Display Audio', 'Rear Camera']),
      specifications: JSON.stringify({ 'Horsepower': '74 hp + 61 hp (motor)', 'Torque': '111 Nm', 'Top Speed': '160 km/h', 'Fuel Tank': '36L', 'Mileage (City)': '25 km/L', 'Mileage (Highway)': '32 km/L' }),
      description: 'Toyota Aqua G 2022 from Japan. The ultimate hybrid hatchback with 25+ km/L fuel economy. Very economical for daily city commute.',
      viewsCount: 432, inquiriesCount: 20,
    },
    // MORE USED CARS
    {
      make: 'Suzuki', model: 'Swift', year: 2022, variant: 'GLX',
      bodyType: 'hatchback', category: 'used', condition: 'good',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '1.2L K12M', engineCapacity: '1197cc',
      color: 'Red', interiorColor: 'Black',
      vin: 'TSMMAB71S00017', registrationNo: 'LHE-WXY-5678', registrationCity: 'Lahore',
      price: 3600000, isFeatured: false, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 3500, rentalPriceWeekly: 21000,
      mileage: 22000, status: 'available',
      images: JSON.stringify(['/vehicles/suzuki-swift-2022-red.png']),
      features: JSON.stringify(['Automatic Transmission', 'AC', 'Power Steering', 'Power Windows', 'Central Locking', 'Airbags', 'ABS']),
      specifications: JSON.stringify({ 'Horsepower': '83 hp', 'Torque': '113 Nm', 'Top Speed': '165 km/h', 'Fuel Tank': '37L', 'Mileage (City)': '14 km/L', 'Mileage (Highway)': '18 km/L' }),
      description: 'Suzuki Swift GLX 2022 in Radiant Red. Sporty hatchback with automatic transmission. Low mileage, well maintained by single owner.',
      viewsCount: 267, inquiriesCount: 13,
    },
    {
      make: 'Toyota', model: 'Hilux', year: 2023, variant: 'Revo V 4x4 AT',
      bodyType: 'pickup', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'diesel',
      engine: '2.8L 1GD-FTV', engineCapacity: '2755cc',
      color: 'Super White', interiorColor: 'Black',
      vin: 'MR0T29E900P0018', registrationNo: 'ISB-ZAB-9012', registrationCity: 'Islamabad',
      price: 12499000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 15000, rentalPriceWeekly: 90000,
      status: 'available',
      images: JSON.stringify(['/vehicles/toyota-hilux-revo-2023.png']),
      features: JSON.stringify(['4WD', 'Limited Slip Differential', 'Downhill Assist', 'Multi-Info Display', 'Cruise Control', 'Toyota Safety Sense', '7 Airbags']),
      specifications: JSON.stringify({ 'Horsepower': '204 hp', 'Torque': '500 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '80L', 'Mileage (City)': '8 km/L', 'Mileage (Highway)': '12 km/L' }),
      description: 'The indestructible Toyota Hilux Revo V 4x4 2023. Perfect for off-road adventures and heavy-duty work. 2.8L diesel engine with 500Nm torque.',
      viewsCount: 567, inquiriesCount: 28,
    },
    {
      make: 'Suzuki', model: 'Bolan', year: 2023, variant: 'Cargo VX',
      bodyType: 'van', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '796cc F8B', engineCapacity: '796cc',
      color: 'White', interiorColor: 'Gray',
      vin: 'TSMMBB71S00019', registrationNo: 'KHI-CDE-3456', registrationCity: 'Karachi',
      price: 1750000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/suzuki-bolan-2023.png']),
      features: JSON.stringify(['High Roof', 'Side Windows', 'AC', 'Cargo Barrier']),
      specifications: JSON.stringify({ 'Horsepower': '37 hp', 'Torque': '59 Nm', 'Top Speed': '100 km/h', 'Fuel Tank': '36L', 'Payload': '750 kg' }),
      description: 'Suzuki Bolan Cargo 2023. The most popular commercial van in Pakistan. Ideal for small businesses and cargo transport.',
      viewsCount: 89, inquiriesCount: 5,
    },
    {
      make: 'Honda', model: 'BR-V', year: 2023, variant: 'S MT',
      bodyType: 'mpv', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '1.5L L15Z1', engineCapacity: '1498cc',
      color: 'Lunar Silver', interiorColor: 'Black',
      vin: 'SHHFK7G05NU0020', registrationNo: 'LHE-FGH-7890', registrationCity: 'Lahore',
      price: 4299000, isFeatured: false, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 5000, rentalPriceWeekly: 30000,
      status: 'available',
      images: JSON.stringify(['/vehicles/honda-brv-2023.png']),
      features: JSON.stringify(['7-Seater', 'Touchscreen Display', 'Rear Camera', 'Fog Lights', 'Rear Wiper', 'Roof Rails']),
      specifications: JSON.stringify({ 'Horsepower': '119 hp', 'Torque': '145 Nm', 'Top Speed': '170 km/h', 'Fuel Tank': '42L', 'Mileage (City)': '12 km/L', 'Mileage (Highway)': '16 km/L' }),
      description: 'Honda BR-V S 2023 in Lunar Silver. A spacious 7-seater MPV perfect for families. Honda reliability with 3 rows of seating.',
      viewsCount: 198, inquiriesCount: 11,
    },
    // More used/variety
    {
      make: 'Toyota', model: 'Corolla', year: 2020, variant: 'XLI 1.3',
      bodyType: 'sedan', category: 'used', condition: 'good',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '1.3L 1NR-FE', engineCapacity: '1329cc',
      color: 'White', interiorColor: 'Gray',
      vin: 'JTDBR32E4800021', registrationNo: 'KHI-IJK-1234', registrationCity: 'Karachi',
      price: 4800000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      mileage: 45000, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-corolla-2020-xli.png']),
      features: JSON.stringify(['AC', 'Power Steering', 'Power Windows', 'Central Locking', 'Airbags', 'ABS']),
      specifications: JSON.stringify({ 'Horsepower': '99 hp', 'Torque': '128 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '42L', 'Mileage (City)': '13 km/L', 'Mileage (Highway)': '17 km/L' }),
      description: 'Toyota Corolla XLI 2020 in White. A reliable daily driver with moderate mileage. Well maintained with original parts.',
      viewsCount: 345, inquiriesCount: 17,
    },
    {
      make: 'Daihatsu', model: 'Mira', year: 2021, variant: 'e:S X',
      bodyType: 'hatchback', category: 'imported', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '660cc KF', engineCapacity: '660cc',
      color: 'Orange', interiorColor: 'Black',
      vin: 'MRAAZS71FJ0022', registrationNo: 'KHI-LMN-5678', registrationCity: 'Karachi',
      price: 3200000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      mileage: 12000, dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/daihatsu-mira-2021-orange.png']),
      features: JSON.stringify(['Eco IDLE', 'LED Package', 'Smart Key', 'Push Start', 'Display Audio', 'Rear Camera']),
      specifications: JSON.stringify({ 'Horsepower': '52 hp', 'Torque': '60 Nm', 'Top Speed': '140 km/h', 'Fuel Tank': '30L', 'Mileage (City)': '22 km/L', 'Mileage (Highway)': '28 km/L' }),
      description: 'Daihatsu Mira e:S X 2021 imported from Japan. Ultra-fuel-efficient 660cc Kei car. Very low mileage, excellent condition.',
      viewsCount: 312, inquiriesCount: 15,
    },
    {
      make: 'Toyota', model: 'Fortuner', year: 2023, variant: 'Sigma 4 4x2 AT',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'diesel',
      engine: '2.8L 1GD-FTV', engineCapacity: '2755cc',
      color: 'Attitude Black', interiorColor: 'Black',
      vin: 'MR0BZ39G30023', registrationNo: 'ISB-OPQ-9012', registrationCity: 'Islamabad',
      price: 13999000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 20000, rentalPriceWeekly: 120000, rentalPriceMonthly: 350000,
      status: 'available',
      images: JSON.stringify(['/vehicles/toyota-fortuner-2023-black.png']),
      features: JSON.stringify(['RWD', 'KDSS', 'Multi-Terrain Select', 'Toyota Safety Sense', '9-inch Touchscreen', 'JBL Audio', 'Wireless Charger']),
      specifications: JSON.stringify({ 'Horsepower': '204 hp', 'Torque': '500 Nm', 'Top Speed': '200 km/h', 'Fuel Tank': '80L', 'Mileage (City)': '9 km/L', 'Mileage (Highway)': '13 km/L' }),
      description: 'Toyota Fortuner Sigma 4 2023 in Attitude Black. A premium SUV that commands respect on every road. Toyota Safety Sense included.',
      viewsCount: 756, inquiriesCount: 33,
    },
    {
      make: 'Honda', model: 'HR-V', year: 2024, variant: 'VTi',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '1.5L L15Z1', engineCapacity: '1498cc',
      color: 'Platinum White', interiorColor: 'Black',
      vin: '2HKRW2H50RH0024', registrationNo: 'KHI-RST-3456', registrationCity: 'Karachi',
      price: 8499000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/honda-hrv-2024-white.png']),
      features: JSON.stringify(['Honda Sensing', 'Remote Engine Start', 'Electric Parking Brake', 'Auto Brake Hold', 'LaneWatch', 'Touchscreen Display']),
      specifications: JSON.stringify({ 'Horsepower': '119 hp', 'Torque': '145 Nm', 'Top Speed': '175 km/h', 'Fuel Tank': '40L', 'Mileage (City)': '12 km/L', 'Mileage (Highway)': '16 km/L' }),
      description: 'Honda HR-V VTi 2024 in Platinum White. A stylish compact SUV loaded with Honda Sensing technology. Perfect for urban explorers.',
      viewsCount: 423, inquiriesCount: 19,
    },
    {
      make: 'MG', model: 'HS', year: 2024, variant: 'Essence',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '1.5L Turbo', engineCapacity: '1490cc',
      color: 'Red', interiorColor: 'Black',
      vin: 'LSJW54F36R0025', registrationNo: 'LHE-UVW-7890', registrationCity: 'Lahore',
      price: 7199000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/mg-hs-2024-red.png']),
      features: JSON.stringify(['360 Camera', 'Panoramic Sunroof', '10.1-inch Touchscreen', 'Wireless Charging', 'Heated Seats', '6 Airbags', 'Traction Control']),
      specifications: JSON.stringify({ 'Horsepower': '162 hp', 'Torque': '250 Nm', 'Top Speed': '185 km/h', 'Fuel Tank': '55L', 'Mileage (City)': '10 km/L', 'Mileage (Highway)': '14 km/L' }),
      description: 'MG HS Essence 2024 in Red. Premium Chinese SUV with European design. Packed with features at an unbeatable price point.',
      viewsCount: 345, inquiriesCount: 16,
    },
    {
      make: 'Proton', model: 'X70', year: 2024, variant: 'Executive FWD',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '1.5L Turbo', engineCapacity: '1477cc',
      color: 'Cquence Red', interiorColor: 'Black',
      vin: 'MADJC36B30026', registrationNo: 'KHI-XYZ-1234', registrationCity: 'Karachi',
      price: 7199000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/proton-x70-2024-red.png']),
      features: JSON.stringify(['NAPD Navigation', 'Voice Command', '360 Camera', 'ADAS', '8-inch Touchscreen', 'LED Headlights', 'Electric Tailgate']),
      specifications: JSON.stringify({ 'Horsepower': '177 hp', 'Torque': '255 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '55L', 'Mileage (City)': '10 km/L', 'Mileage (Highway)': '14 km/L' }),
      description: 'Proton X70 Executive 2024. Malaysian-built premium SUV with Geely technology. Comes with ADAS, 360 camera, and electric tailgate.',
      viewsCount: 287, inquiriesCount: 14,
    },
    {
      make: 'Changan', model: 'Oshan X7', year: 2024, variant: 'FutureSense',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'petrol',
      engine: '1.5L Turbo', engineCapacity: '1499cc',
      color: 'Blue', interiorColor: 'Black/Red',
      vin: 'LS4ASE2F70027', registrationNo: 'ISB-ABC-5678', registrationCity: 'Islamabad',
      price: 7399000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/changan-oshan-x7-2024.png']),
      features: JSON.stringify(['Dual Panoramic Screens', 'PM2.5 Air Purifier', 'Sony Audio', 'Heated/Ventilated Seats', 'Auto Park Assist', '540 Camera']),
      specifications: JSON.stringify({ 'Horsepower': '185 hp', 'Torque': '300 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '60L', 'Mileage (City)': '10 km/L', 'Mileage (Highway)': '14 km/L' }),
      description: 'Changan Oshan X7 FutureSense 2024 in Blue. Premium Chinese SUV with futuristic dual-screen interior and Sony audio system.',
      viewsCount: 256, inquiriesCount: 12,
    },
    {
      make: 'Toyota', model: 'Prius', year: 2022, variant: 'Hybrid A',
      bodyType: 'sedan', category: 'imported', condition: 'excellent',
      transmission: 'cvt', fuelType: 'hybrid',
      engine: '1.8L 2ZR-FXE', engineCapacity: '1798cc',
      color: 'White', interiorColor: 'Black',
      vin: 'JTDKN3DU5A0028', registrationNo: 'KHI-DEF-9012', registrationCity: 'Karachi',
      price: 8200000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      mileage: 20000, dealerId: dealerProfile.id, status: 'available',
      images: JSON.stringify(['/vehicles/toyota-prius-2022-hybrid.png']),
      features: JSON.stringify(['Hybrid Synergy Drive', 'Solar Roof', 'Head-Up Display', 'JBL Audio', 'LED Headlights', 'Adaptive Cruise', 'Lane Keep Assist']),
      specifications: JSON.stringify({ 'Horsepower': '98 hp + 82 hp (motor)', 'Torque': '142 Nm + 207 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '43L', 'Mileage (City)': '25 km/L', 'Mileage (Highway)': '30 km/L' }),
      description: 'Toyota Prius Hybrid 2022 from Japan. The pioneer of hybrid technology with incredible 25-30 km/L fuel economy. Solar roof model.',
      viewsCount: 389, inquiriesCount: 18,
    },
    {
      make: 'Suzuki', model: 'Wagon R', year: 2023, variant: 'VXR',
      bodyType: 'hatchback', category: 'new', condition: 'excellent',
      transmission: 'manual', fuelType: 'petrol',
      engine: '1.0L K10B', engineCapacity: '998cc',
      color: 'White', interiorColor: 'Beige',
      vin: 'TSMAZD11S00029', registrationNo: 'LHE-GHI-3456', registrationCity: 'Lahore',
      price: 2899000, isFeatured: false, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 3000, rentalPriceWeekly: 18000,
      status: 'available',
      images: JSON.stringify(['/vehicles/suzuki-wagon-r-2023.png']),
      features: JSON.stringify(['AC', 'Power Steering', 'Power Windows', 'Central Locking', 'Airbags', 'ABS']),
      specifications: JSON.stringify({ 'Horsepower': '67 hp', 'Torque': '90 Nm', 'Top Speed': '150 km/h', 'Fuel Tank': '35L', 'Mileage (City)': '17 km/L', 'Mileage (Highway)': '22 km/L' }),
      description: 'Suzuki Wagon R VXR 2023 in White. Tall-boy design with spacious headroom. Very economical for city driving.',
      viewsCount: 156, inquiriesCount: 8,
    },
    {
      make: 'DFSK', model: 'Glory 580 Pro', year: 2024, variant: '2.0T CVT',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'cvt', fuelType: 'petrol',
      engine: '2.0L Turbo', engineCapacity: '1975cc',
      color: 'Gray', interiorColor: 'Black',
      vin: 'LGKC52E06N0030', registrationNo: 'KHI-JKL-7890', registrationCity: 'Karachi',
      price: 7499000, isFeatured: false, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/dfsk-glory-580-2024.png']),
      features: JSON.stringify(['7-Seater', 'Panoramic Sunroof', 'Electric Tailgate', '10-inch Touchscreen', '360 Camera', 'Heated Seats', 'Auto Climate']),
      specifications: JSON.stringify({ 'Horsepower': '197 hp', 'Torque': '310 Nm', 'Top Speed': '190 km/h', 'Fuel Tank': '58L', 'Mileage (City)': '9 km/L', 'Mileage (Highway)': '13 km/L' }),
      description: 'DFSK Glory 580 Pro 2024. A 7-seater SUV with premium features at a competitive price. 2.0L turbo engine with ample power.',
      viewsCount: 198, inquiriesCount: 10,
    },
    {
      make: 'BYD', model: 'Atto 3', year: 2024, variant: 'Premium',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'automatic', fuelType: 'electric',
      engine: '150kW Electric Motor', engineCapacity: '60.48 kWh',
      color: 'Sailing Blue', interiorColor: 'Black/Blue',
      vin: 'LGXCE2E840031', registrationNo: 'ISB-MNO-1234', registrationCity: 'Islamabad',
      price: 9200000, isFeatured: true, isAvailable: true, isRentalAvailable: false,
      status: 'available',
      images: JSON.stringify(['/vehicles/byd-atto-3-2024-electric.png']),
      features: JSON.stringify(['Blade Battery', '420km Range', 'Fast Charging (0-80% in 45min)', '15.6-inch Rotating Screen', 'Vehicle-to-Load', 'ADAS', '360 Camera']),
      specifications: JSON.stringify({ 'Horsepower': '204 hp', 'Torque': '310 Nm', 'Top Speed': '160 km/h', 'Battery': '60.48 kWh', 'Range': '420 km (WLTP)', 'Charging': 'DC 80kW' }),
      description: 'BYD Atto 3 2024 - Pakistan\'s most advanced electric SUV. Revolutionary Blade Battery technology with 420km range. Experience the future of driving.',
      viewsCount: 1567, inquiriesCount: 65,
    },
    {
      make: 'Toyota', model: 'Corolla Cross', year: 2024, variant: '1.8L HEV',
      bodyType: 'suv', category: 'new', condition: 'excellent',
      transmission: 'e-cvt', fuelType: 'hybrid',
      engine: '1.8L 2ZR-FXE Hybrid', engineCapacity: '1798cc',
      color: 'Emotional Red', interiorColor: 'Black',
      vin: 'NDE184W0BG0032', registrationNo: 'KHI-PQR-5678', registrationCity: 'Karachi',
      price: 9799000, isFeatured: true, isAvailable: true, isRentalAvailable: true,
      rentalPriceDaily: 10000, rentalPriceWeekly: 60000,
      status: 'available',
      images: JSON.stringify(['/vehicles/toyota-corolla-cross-hev-2024.png']),
      features: JSON.stringify(['Hybrid Synergy Drive', 'Toyota Safety Sense', 'E-Four AWD', 'Panoramic View Monitor', '9-inch Touchscreen', 'Wireless Charger']),
      specifications: JSON.stringify({ 'Horsepower': '98 hp + 72 hp (motor)', 'Torque': '142 Nm + 163 Nm', 'Top Speed': '180 km/h', 'Fuel Tank': '50L', 'Mileage (City)': '21 km/L', 'Mileage (Highway)': '25 km/L' }),
      description: 'Toyota Corolla Cross Hybrid 2024. The perfect family hybrid SUV with 21-25 km/L fuel economy. Toyota Safety Sense and AWD available.',
      viewsCount: 890, inquiriesCount: 41,
    },
  ];

  const createdVehicles = [];
  for (const v of vehicleData) {
    const vehicle = await prisma.vehicle.create({ data: v });
    createdVehicles.push(vehicle);
  }
  console.log(`Created ${createdVehicles.length} vehicles`);

  // Mark some as sold
  await prisma.vehicle.update({ where: { id: createdVehicles[4].id }, data: { status: 'sold', isAvailable: false } });
  await prisma.vehicle.update({ where: { id: createdVehicles[8].id }, data: { status: 'sold', isAvailable: false } });

  // ======== REVIEWS ========
  console.log('Creating reviews...');
  const reviewData = [
    { userId: customer.id, vehicleId: createdVehicles[0].id, rating: 5, comment: 'Excellent car! Brand new condition, very smooth driving experience. Friends Motor made the purchase process very easy.' },
    { userId: customer2.id, vehicleId: createdVehicles[2].id, rating: 4, comment: 'Honda Civic 2024 is amazing. The turbo engine is powerful. Only wish the price was a bit lower.' },
    { userId: customer3.id, vehicleId: createdVehicles[14].id, rating: 5, comment: 'Incredible fuel economy! Getting 25+ km/L in the city. Best decision to buy a hybrid.' },
    { userId: customer.id, vehicleId: createdVehicles[7].id, rating: 5, comment: 'Mercedes C200 is a dream car. The AMG package looks stunning. Friends Motor provided excellent after-sales support.' },
    { userId: customer2.id, vehicleId: createdVehicles[10].id, rating: 4, comment: 'Tucson is a great SUV. Panoramic sunroof is a nice touch. Good value for money.' },
  ];
  for (const r of reviewData) {
    await prisma.vehicleReview.create({ data: r });
  }

  // ======== RENTAL BOOKINGS ========
  console.log('Creating rental bookings...');
  const now = new Date();
  const rentalData = [
    {
      userId: customer.id, vehicleId: createdVehicles[0].id,
      startDate: new Date(now.getTime() - 15 * 86400000), endDate: new Date(now.getTime() - 10 * 86400000),
      rentalType: 'weekly', totalPrice: 48000, securityDeposit: 9600,
      status: 'completed', withChauffeur: false, airportPickup: false,
    },
    {
      userId: customer2.id, vehicleId: createdVehicles[2].id,
      startDate: new Date(now.getTime() - 7 * 86400000), endDate: new Date(now.getTime() - 3 * 86400000),
      rentalType: 'daily', totalPrice: 48000, securityDeposit: 9600,
      status: 'completed', withChauffeur: true, airportPickup: true,
    },
    {
      userId: customer.id, vehicleId: createdVehicles[7].id,
      startDate: new Date(now.getTime() - 5 * 86400000), endDate: new Date(now.getTime() - 1 * 86400000),
      rentalType: 'weekly', totalPrice: 210000, securityDeposit: 42000,
      status: 'completed', withChauffeur: true, airportPickup: false,
    },
    {
      userId: customer3.id, vehicleId: createdVehicles[10].id,
      startDate: new Date(now.getTime() + 1 * 86400000), endDate: new Date(now.getTime() + 5 * 86400000),
      rentalType: 'daily', totalPrice: 40000, securityDeposit: 8000,
      status: 'confirmed', withChauffeur: false, airportPickup: true,
    },
    {
      userId: customer.id, vehicleId: createdVehicles[12].id,
      startDate: new Date(now.getTime() + 2 * 86400000), endDate: new Date(now.getTime() + 6 * 86400000),
      rentalType: 'daily', totalPrice: 24000, securityDeposit: 4800,
      status: 'pending', withChauffeur: false, airportPickup: false,
    },
    {
      userId: customer2.id, vehicleId: createdVehicles[15].id,
      startDate: new Date(now.getTime() - 3 * 86400000), endDate: new Date(now.getTime() + 4 * 86400000),
      rentalType: 'monthly', totalPrice: 350000, securityDeposit: 70000,
      status: 'active', withChauffeur: false, airportPickup: false,
    },
  ];
  const createdRentals = [];
  for (const r of rentalData) {
    const rental = await prisma.rentalBooking.create({ data: r });
    createdRentals.push(rental);
  }

  // ======== PURCHASE ORDERS ========
  console.log('Creating purchase orders...');
  const orderData = [
    {
      userId: customer.id, vehicleId: createdVehicles[4].id,
      employeeId: employee.id, orderType: 'purchase', status: 'completed',
      totalPrice: 6150000, paymentMethod: 'bank_transfer', paymentStatus: 'paid',
      discount: 50000, tax: 183000, commission: 124000,
      completedAt: new Date(now.getTime() - 20 * 86400000),
    },
    {
      userId: customer2.id, vehicleId: createdVehicles[8].id,
      employeeId: employee.id, orderType: 'purchase', status: 'completed',
      totalPrice: 26200000, paymentMethod: 'bank_transfer', paymentStatus: 'paid',
      discount: 300000, tax: 777000, commission: 524000,
      completedAt: new Date(now.getTime() - 10 * 86400000),
    },
    {
      userId: customer3.id, vehicleId: createdVehicles[2].id,
      employeeId: employee.id, orderType: 'purchase', status: 'processing',
      totalPrice: 8499000, paymentMethod: 'bank_transfer', paymentStatus: 'partial',
      discount: 0, tax: 254970, commission: 169980,
    },
    {
      userId: customer.id, vehicleId: createdVehicles[14].id,
      employeeId: employee.id, orderType: 'purchase', status: 'approved',
      totalPrice: 7500000, paymentMethod: 'online', paymentStatus: 'pending',
      discount: 100000, tax: 222000, commission: 148000,
    },
  ];
  for (const o of orderData) {
    await prisma.purchaseOrder.create({ data: o });
  }

  // ======== INQUIRIES ========
  console.log('Creating inquiries...');
  const inquiryData = [
    { userId: customer.id, vehicleId: createdVehicles[0].id, name: 'Sara Ahmed', email: 'customer@test.com', phone: '+92-345-7778899', subject: 'Test Drive Request - Corolla 2024', message: 'I would like to schedule a test drive for the Toyota Corolla 2024 XLi. Available this Saturday afternoon.', type: 'test_drive', status: 'resolved', priority: 'medium', response: 'Your test drive has been confirmed for Saturday at 2:00 PM. Please bring your CNIC.' },
    { userId: customer2.id, vehicleId: createdVehicles[7].id, name: 'Hassan Raza', email: 'hassan@gmail.com', phone: '+92-312-1112233', subject: 'Financing Options - Mercedes C200', message: 'I am interested in the Mercedes C200. Can you provide financing options and installment plans?', type: 'purchase', status: 'in_progress', priority: 'high', response: null },
    { userId: customer3.id, vehicleId: createdVehicles[31].id, name: 'Fatima Noor', email: 'fatima@yahoo.com', phone: '+92-321-4445566', subject: 'Charging Infrastructure - BYD Atto 3', message: 'What charging options are available for the BYD Atto 3 in Islamabad? Is home installation supported?', type: 'general', status: 'open', priority: 'medium' },
    { name: 'Mohammad Ali', email: 'ali@hotmail.com', phone: '+92-300-2223344', subject: 'Bulk Purchase Inquiry', message: 'We are looking to purchase 5 vehicles for our company fleet. Can we get corporate pricing?', type: 'purchase', status: 'open', priority: 'high' },
    { name: 'Zainab Khan', email: 'zainab@gmail.com', phone: '+92-333-5556677', subject: 'Import Vehicle Inquiry', message: 'Can you import a Toyota Premio 2024 from Japan? What would be the total cost including duties?', type: 'import', status: 'open', priority: 'medium' },
    { name: 'Tariq Mehmood', email: 'tariq@yahoo.com', subject: 'Trade-in Evaluation', message: 'I have a 2019 Honda Civic which I would like to trade in for a new model. Can you evaluate it?', type: 'trade_in', status: 'open', priority: 'low' },
  ];
  for (const i of inquiryData) {
    await prisma.inquiry.create({ data: i });
  }

  // ======== TRANSACTIONS ========
  console.log('Creating transactions...');
  const transactionData = [
    // Revenue transactions
    { userId: customer.id, referenceId: orderData[0].vehicleId, referenceType: 'purchase', type: 'credit', amount: 6150000, method: 'bank_transfer', status: 'completed', description: 'Toyota Corolla Altis 2021 - Purchase Payment', createdAt: new Date(now.getTime() - 20 * 86400000) },
    { userId: customer2.id, referenceId: orderData[1].vehicleId, referenceType: 'purchase', type: 'credit', amount: 26200000, method: 'bank_transfer', status: 'completed', description: 'BMW 320i M Sport 2022 - Purchase Payment', createdAt: new Date(now.getTime() - 10 * 86400000) },
    { userId: customer.id, referenceType: 'rental', type: 'credit', amount: 48000, method: 'card', status: 'completed', description: 'Toyota Corolla 2024 - Weekly Rental', createdAt: new Date(now.getTime() - 10 * 86400000) },
    { userId: customer2.id, referenceType: 'rental', type: 'credit', amount: 48000, method: 'cash', status: 'completed', description: 'Honda Civic 2024 - 4-Day Rental with Chauffeur', createdAt: new Date(now.getTime() - 3 * 86400000) },
    { userId: customer.id, referenceType: 'rental', type: 'credit', amount: 210000, method: 'card', status: 'completed', description: 'Mercedes C200 - Weekly Rental with Chauffeur', createdAt: new Date(now.getTime() - 1 * 86400000) },
    { userId: customer2.id, referenceType: 'rental', type: 'credit', amount: 350000, method: 'bank_transfer', status: 'completed', description: 'Toyota Fortuner - Monthly Rental', createdAt: new Date(now.getTime() - 3 * 86400000) },
    { referenceType: 'commission', type: 'credit', amount: 648000, method: 'bank_transfer', status: 'completed', description: 'Sales Commission - Monthly', createdAt: new Date(now.getTime() - 15 * 86400000) },
    { referenceType: 'commission', type: 'credit', amount: 580000, method: 'bank_transfer', status: 'completed', description: 'Sales Commission - Previous Month', createdAt: new Date(now.getTime() - 45 * 86400000) },
    // Expense transactions
    { referenceType: 'payroll', type: 'debit', amount: 120000, method: 'bank_transfer', status: 'completed', description: 'Salary - Usman Ali (Sales)', createdAt: new Date(now.getTime() - 5 * 86400000) },
    { referenceType: 'payroll', type: 'debit', amount: 150000, method: 'bank_transfer', status: 'completed', description: 'Salary - Ali Hussain (HR)', createdAt: new Date(now.getTime() - 5 * 86400000) },
    { referenceType: 'payroll', type: 'debit', amount: 130000, method: 'bank_transfer', status: 'completed', description: 'Salary - Kiran Fatima (Finance)', createdAt: new Date(now.getTime() - 5 * 86400000) },
    { referenceType: 'payroll', type: 'debit', amount: 400000, method: 'bank_transfer', status: 'completed', description: 'Staff Salaries - Previous Month', createdAt: new Date(now.getTime() - 35 * 86400000) },
    { referenceType: 'refund', type: 'debit', amount: 25000, method: 'bank_transfer', status: 'completed', description: 'Rental Refund - Booking Cancellation', createdAt: new Date(now.getTime() - 25 * 86400000) },
    { referenceType: 'import', type: 'debit', amount: 2500000, method: 'bank_transfer', status: 'completed', description: 'Import Duty - Container from Japan', createdAt: new Date(now.getTime() - 40 * 86400000) },
    { referenceType: 'import', type: 'debit', amount: 800000, method: 'bank_transfer', status: 'completed', description: 'Shipping Cost - Vehicle Import', createdAt: new Date(now.getTime() - 40 * 86400000) },
    { referenceType: 'commission', type: 'debit', amount: 225000, method: 'bank_transfer', status: 'completed', description: 'Dealer Commission Payment - Sheikh Auto', createdAt: new Date(now.getTime() - 20 * 86400000) },
    // More revenue for chart data spread
    { userId: customer.id, referenceType: 'purchase', type: 'credit', amount: 3200000, method: 'bank_transfer', status: 'completed', description: 'Vehicle Purchase - 2 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 15) },
    { userId: customer2.id, referenceType: 'purchase', type: 'credit', amount: 5800000, method: 'bank_transfer', status: 'completed', description: 'Vehicle Purchase - 3 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 3, 10) },
    { userId: customer3.id, referenceType: 'purchase', type: 'credit', amount: 9200000, method: 'card', status: 'completed', description: 'Vehicle Purchase - 4 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 4, 20) },
    { referenceType: 'rental', type: 'credit', amount: 180000, method: 'cash', status: 'completed', description: 'Rental Income - 2 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 25) },
    { referenceType: 'rental', type: 'credit', amount: 250000, method: 'card', status: 'completed', description: 'Rental Income - 3 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 3, 18) },
    { referenceType: 'rental', type: 'credit', amount: 150000, method: 'cash', status: 'completed', description: 'Rental Income - 5 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 5, 12) },
    { referenceType: 'commission', type: 'credit', amount: 320000, method: 'bank_transfer', status: 'completed', description: 'Sales Commission - 3 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 3, 28) },
    { referenceType: 'commission', type: 'credit', amount: 280000, method: 'bank_transfer', status: 'completed', description: 'Sales Commission - 5 months ago', createdAt: new Date(now.getFullYear(), now.getMonth() - 5, 28) },
  ];
  for (const t of transactionData) {
    await prisma.transaction.create({ data: t });
  }

  // ======== ATTENDANCE ========
  console.log('Creating attendance records...');
  const employees = [employeeProfile, emp2Profile, emp3Profile];
  const statuses: Array<'present' | 'absent' | 'half_day' | 'leave'> = ['present', 'present', 'present', 'present', 'present', 'present', 'half_day', 'leave', 'present', 'present'];

  for (const emp of employees) {
    for (let d = 30; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const checkInHour = 8 + Math.floor(Math.random() * 2);
      const checkInMin = Math.floor(Math.random() * 30);
      const checkOutHour = 17 + Math.floor(Math.random() * 2);
      const checkOutMin = Math.floor(Math.random() * 30);

      await prisma.attendance.create({
        data: {
          employeeId: emp.id,
          date,
          checkIn: new Date(date.getFullYear(), date.getMonth(), date.getDate(), checkInHour, checkInMin),
          checkOut: status !== 'absent' ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), checkOutHour, checkOutMin) : null,
          status,
        },
      });
    }
  }

  // ======== PAYROLL ========
  console.log('Creating payroll records...');
  for (const emp of employees) {
    for (let m = 5; m >= 0; m--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const monthStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      const isCurrentMonth = m === 0;

      await prisma.payrollRecord.create({
        data: {
          employeeId: emp.id,
          month: monthStr,
          basicSalary: emp.salary,
          allowances: 20000 + Math.floor(Math.random() * 15000),
          deductions: 5000 + Math.floor(Math.random() * 5000),
          commission: emp.department === 'sales' ? 50000 + Math.floor(Math.random() * 100000) : 0,
          bonus: Math.random() > 0.7 ? 20000 + Math.floor(Math.random() * 30000) : 0,
          tax: Math.round(emp.salary * 0.05),
          netSalary: 0, // Will be calculated
          status: isCurrentMonth ? 'pending' : 'paid',
          paidAt: isCurrentMonth ? null : new Date(monthDate.getFullYear(), monthDate.getMonth(), 28),
        },
      });
    }
  }

  // ======== TESTIMONIALS ========
  console.log('Creating testimonials...');
  await prisma.testimonial.createMany({
    data: [
      { name: 'Ahmed Rashid', role: 'Business Owner', content: 'Bought a Toyota Corolla from Friends Motor. The entire process was transparent and professional. Highly recommended!', rating: 5, featured: true, avatar: null },
      { name: 'Nadia Hussain', role: 'IT Professional', content: 'Rented a Honda Civic for my wedding. The car was in perfect condition and the chauffeur was very professional. Amazing service!', rating: 5, featured: true, avatar: null },
      { name: 'Kamran Shah', role: 'Doctor', content: 'Purchased my third car from Friends Motor. Their after-sales service is exceptional. They truly care about customer satisfaction.', rating: 4, featured: true, avatar: null },
      { name: 'Ayesha Malik', role: 'Teacher', content: 'Got my first car - a Suzuki Alto - from here. The team was patient and helpful throughout. Great experience for a first-time buyer!', rating: 5, featured: false, avatar: null },
    ],
  });

  // ======== NEWS ARTICLES ========
  console.log('Creating news articles...');
  await prisma.newsArticle.createMany({
    data: [
      { title: 'Toyota Corolla 2024 Launched in Pakistan', slug: 'toyota-corolla-2024-pakistan-launch', excerpt: 'Indus Motor Company launches the all-new 12th generation Corolla with enhanced features and safety.', content: 'The all-new Toyota Corolla 2024 has been officially launched in Pakistan with significant updates including Toyota Safety Sense, improved fuel efficiency, and a refreshed design. The new model is available in multiple variants starting from PKR 5.3 million.', image: '/news/corolla-2024-launch.png', author: 'Admin', published: true },
      { title: 'BYD Atto 3 Electric SUV Now Available', slug: 'byd-atto-3-electric-suv-pakistan', excerpt: 'BYD launches its first electric SUV in Pakistan with 420km range and fast charging capability.', content: 'Chinese auto giant BYD has officially launched the Atto 3 electric SUV in Pakistan. The vehicle features the revolutionary Blade Battery technology offering 420km range on a single charge. DC fast charging can charge from 0-80% in just 45 minutes.', image: '/news/byd-atto-3-news.png', author: 'Admin', published: true },
      { title: 'New Auto Policy 2024-2029 Announced', slug: 'auto-policy-2024-pakistan', excerpt: 'Government announces new automotive policy with incentives for EV manufacturing and local parts production.', content: 'The Government of Pakistan has announced a comprehensive Auto Policy 2024-2029 that includes significant incentives for electric vehicle manufacturing, localization of auto parts, and technology transfer. The policy aims to make Pakistan a regional hub for automotive manufacturing.', image: '/news/auto-policy-2024.png', author: 'Admin', published: true },
      { title: 'Friends Motor Wins Best Dealership Award', slug: 'friends-motor-best-dealership-2024', excerpt: 'Friends Motor Private Limited receives the Best Automotive Dealership Award 2024 for exceptional customer service.', content: 'Friends Motor Private Limited has been awarded the Best Automotive Dealership Award 2024 by the Pakistan Automotive Manufacturers Association. The award recognizes the company\'s commitment to customer satisfaction, transparent pricing, and after-sales excellence.', image: '/news/award-2024.png', author: 'Admin', published: true },
    ],
  });

  // ======== INSURANCE PARTNERS ========
  console.log('Creating insurance partners...');
  await prisma.insurancePartner.createMany({
    data: [
      { name: 'Jubilee Insurance', logo: '/logos/jubilee-insurance.png', website: 'https://jubileelife.com', contact: '+92-21-111-888-888', plans: JSON.stringify([{ name: 'Basic', coverage: 'Third Party', price: '15,000' }, { name: 'Comprehensive', coverage: 'Full Coverage', price: '45,000' }, { name: 'Premium', coverage: 'Zero Depreciation', price: '75,000' }]), status: 'active' },
      { name: 'EFU Life Insurance', logo: '/logos/efu-insurance.png', website: 'https://efu.com.pk', contact: '+92-21-99200033', plans: JSON.stringify([{ name: 'Standard', coverage: 'Third Party + Theft', price: '18,000' }, { name: 'Premium', coverage: 'Comprehensive', price: '50,000' }]), status: 'active' },
      { name: 'Adamjee Insurance', logo: '/logos/adamjee-insurance.png', website: 'https://adamjee.com', contact: '+92-21-99214041', plans: JSON.stringify([{ name: 'Auto Guard', coverage: 'Comprehensive', price: '42,000' }]), status: 'active' },
    ],
  });

  // ======== BRANCHES ========
  console.log('Creating branches...');
  await prisma.branch.createMany({
    data: [
      { name: 'Head Office - Karachi', address: 'Plot 15, Block 9, Clifton', city: 'Karachi', phone: '+92-21-35871234', email: 'karachi@friendsmotor.pk', isMain: true, status: 'active' },
      { name: 'Lahore Branch', address: '47-A, MM Alam Road, Gulberg III', city: 'Lahore', phone: '+92-42-35761234', email: 'lahore@friendsmotor.pk', isMain: false, status: 'active' },
      { name: 'Islamabad Branch', address: 'Shop 12, Jinnah Avenue, Blue Area', city: 'Islamabad', phone: '+92-51-2871234', email: 'islamabad@friendsmotor.pk', isMain: false, status: 'active' },
      { name: 'Peshawar Branch', address: 'University Road, Hayatabad Phase 5', city: 'Peshawar', phone: '+92-91-5871234', email: 'peshawar@friendsmotor.pk', isMain: false, status: 'active' },
    ],
  });

  // ======== SHIPMENTS ========
  console.log('Creating shipments...');
  await prisma.shipment.createMany({
    data: [
      { type: 'import', status: 'delivered', country: 'Japan', vehicleIds: JSON.stringify([createdVehicles[14].id, createdVehicles[16].id]), containerNo: 'MSKU-2847391', trackingNo: 'TRK-JP-2024-001', shippingCompany: 'Maersk', estimatedArrival: new Date(now.getTime() - 60 * 86400000), actualArrival: new Date(now.getTime() - 55 * 86400000), customsDuty: 2500000, totalCost: 4200000, notes: 'Container with Toyota vehicles from Osaka port.' },
      { type: 'import', status: 'in_transit', country: 'Japan', vehicleIds: JSON.stringify([createdVehicles[13].id]), containerNo: 'MSKU-2950382', trackingNo: 'TRK-JP-2024-002', shippingCompany: 'Maersk', estimatedArrival: new Date(now.getTime() + 15 * 86400000), customsDuty: 1800000, totalCost: 3200000, notes: 'Honda Vezel Hybrid from Yokohama port.' },
      { type: 'import', status: 'shipped', country: 'China', vehicleIds: JSON.stringify([createdVehicles[30].id]), containerNo: 'COSCO-7834291', trackingNo: 'TRK-CN-2024-003', shippingCompany: 'COSCO', estimatedArrival: new Date(now.getTime() + 30 * 86400000), customsDuty: 1500000, totalCost: 2800000, notes: 'BYD Atto 3 from Shanghai port.' },
      { type: 'export', status: 'pending', country: 'Afghanistan', vehicleIds: JSON.stringify([createdVehicles[5].id]), trackingNo: 'TRK-AF-2024-001', shippingCompany: 'Road Transport', estimatedArrival: new Date(now.getTime() + 10 * 86400000), totalCost: 150000, notes: 'Suzuki Alto export to Kabul via Torkham border.' },
    ],
  });

  // ======== COMPANY SETTINGS ========
  console.log('Creating company settings...');
  await prisma.companySetting.createMany({
    data: [
      { key: 'company_name', value: 'Friends Motor Private Limited' },
      { key: 'company_tagline', value: 'Your Trusted Automotive Partner Since 2010' },
      { key: 'company_phone', value: '+92-21-35871234' },
      { key: 'company_email', value: 'info@friendsmotor.pk' },
      { key: 'company_address', value: 'Plot 15, Block 9, Clifton, Karachi, Pakistan' },
      { key: 'currency', value: 'PKR' },
      { key: 'default_commission_rate', value: '5' },
      { key: 'rental_security_deposit_percent', value: '20' },
      { key: 'tax_rate', value: '3' },
    ],
  });

  // ======== NOTIFICATIONS ========
  console.log('Creating notifications...');
  await prisma.notification.createMany({
    data: [
      { userId: customer.id, title: 'Rental Confirmed', message: 'Your rental for Hyundai Tucson has been confirmed for the upcoming dates.', type: 'success', read: false, link: '' },
      { userId: customer.id, title: 'New Vehicle Available', message: 'A new BYD Atto 3 Electric SUV is now available. Check it out!', type: 'promotion', read: false, link: '' },
      { userId: admin.id, title: 'New Dealer Application', message: 'A new dealer has registered and is awaiting approval.', type: 'info', read: false, link: '' },
      { userId: dealer.id, title: 'Vehicle Inquiry', message: 'You have a new inquiry for Mercedes C200 AMG Line.', type: 'info', read: false, link: '' },
      { userId: employee.id, title: 'Sale Completed', message: 'Congratulations! Your sale of BMW 320i has been completed.', type: 'success', read: true, link: '' },
    ],
  });

  // ======== WISHLISTS ========
  console.log('Creating wishlists...');
  await prisma.wishlist.createMany({
    data: [
      { userId: customer.id, vehicleId: createdVehicles[2].id },
      { userId: customer.id, vehicleId: createdVehicles[7].id },
      { userId: customer.id, vehicleId: createdVehicles[30].id },
      { userId: customer2.id, vehicleId: createdVehicles[8].id },
      { userId: customer3.id, vehicleId: createdVehicles[10].id },
      { userId: customer3.id, vehicleId: createdVehicles[31].id },
    ],
  });

  console.log('✅ Seed completed successfully!');
  console.log(`\n📊 Summary:`);
  console.log(`   Users: 7 (1 admin, 1 dealer, 3 employees, 3 customers)`);
  console.log(`   Vehicles: ${createdVehicles.length}`);
  console.log(`   All passwords: password123`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });