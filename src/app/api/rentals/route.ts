import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseVehicleImages(vehicle: { images?: string | null }) {
  if (!vehicle.images) return [];
  try { return JSON.parse(vehicle.images); } catch { return []; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');
    const dealerId = searchParams.get('dealerId');
    const sessionUserId = request.cookies.get('fm_session')?.value;

    const where: Record<string, unknown> = {};

    // Role-based filtering
    if (sessionUserId) {
      const currentUser = await db.user.findUnique({ where: { id: sessionUserId } });
      if (currentUser) {
        if (currentUser.role === 'customer') {
          where.userId = sessionUserId;
        } else if (currentUser.role === 'dealer') {
          const dealerProfile = await db.dealerProfile.findUnique({ where: { userId: sessionUserId } });
          if (dealerProfile) {
            where.vehicle = { dealerId: dealerProfile.id };
          }
        }
        // Admin sees all
      }
    }

    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (dealerId) {
      where.vehicle = { ...(where.vehicle as Record<string, unknown> || {}), dealerId };
    }

    const [rentals, total] = await Promise.all([
      db.rentalBooking.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
          vehicle: {
            select: {
              id: true, make: true, model: true, year: true, images: true,
              rentalPriceDaily: true, rentalPriceWeekly: true, rentalPriceMonthly: true,
              bodyType: true, color: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.rentalBooking.count({ where }),
    ]);

    const parsedRentals = rentals.map((r) => ({
      ...r,
      vehicle: r.vehicle ? { ...r.vehicle, images: parseVehicleImages(r.vehicle) } : undefined,
    }));

    return NextResponse.json({
      success: true,
      data: parsedRentals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Rentals list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch rentals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vehicleId, startDate, endDate, rentalType, withChauffeur, airportPickup, pickupLocation, returnLocation, notes } = body;

    const sessionUserId = request.cookies.get('fm_session')?.value;
    if (!sessionUserId) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    if (!vehicleId || !startDate || !endDate) {
      return NextResponse.json({ success: false, error: 'Vehicle, start date, and end date are required' }, { status: 400 });
    }

    const vehicle = await db.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || !vehicle.isRentalAvailable) {
      return NextResponse.json({ success: false, error: 'Vehicle is not available for rental' }, { status: 400 });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    let pricePerDay = vehicle.rentalPriceDaily || 5000;
    let totalPrice = pricePerDay * days;

    if (rentalType === 'weekly' && vehicle.rentalPriceWeekly) {
      const weeks = Math.ceil(days / 7);
      totalPrice = vehicle.rentalPriceWeekly * weeks;
    } else if (rentalType === 'monthly' && vehicle.rentalPriceMonthly) {
      const months = Math.max(1, Math.ceil(days / 30));
      totalPrice = vehicle.rentalPriceMonthly * months;
    }

    if (withChauffeur) totalPrice += 2000 * days;
    if (airportPickup) totalPrice += 1500;

    const securityDeposit = Math.round(totalPrice * 0.2);

    const rental = await db.rentalBooking.create({
      data: {
        userId: sessionUserId,
        vehicleId,
        startDate: start,
        endDate: end,
        rentalType: rentalType || 'daily',
        totalPrice,
        securityDeposit,
        withChauffeur: withChauffeur || false,
        airportPickup: airportPickup || false,
        pickupLocation: pickupLocation || null,
        returnLocation: returnLocation || null,
        notes: notes || null,
        status: 'pending',
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        vehicle: { select: { id: true, make: true, model: true, year: true } },
      },
    });

    return NextResponse.json({ success: true, data: rental }, { status: 201 });
  } catch (error) {
    console.error('Create rental error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create rental' }, { status: 500 });
  }
}