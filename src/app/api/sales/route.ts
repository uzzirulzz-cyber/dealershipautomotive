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
    const paymentStatus = searchParams.get('paymentStatus');
    const orderType = searchParams.get('orderType');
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
      }
    }

    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (orderType) where.orderType = orderType;
    if (dealerId) {
      where.vehicle = { ...(where.vehicle as Record<string, unknown> || {}), dealerId };
    }

    const [orders, total] = await Promise.all([
      db.purchaseOrder.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
          employee: { select: { id: true, name: true, employeeProfile: { select: { position: true, department: true } } } },
          vehicle: {
            select: {
              id: true, make: true, model: true, year: true, variant: true,
              color: true, images: true, bodyType: true, price: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.purchaseOrder.count({ where }),
    ]);

    const parsedOrders = orders.map((o) => ({
      ...o,
      vehicle: o.vehicle ? { ...o.vehicle, images: parseVehicleImages(o.vehicle) } : undefined,
    }));

    return NextResponse.json({
      success: true,
      data: parsedOrders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Sales list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sales' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vehicleId, paymentMethod, notes, tradeInVehicle, tradeInValue } = body;

    const sessionUserId = request.cookies.get('fm_session')?.value;
    if (!sessionUserId) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    if (!vehicleId) {
      return NextResponse.json({ success: false, error: 'Vehicle is required' }, { status: 400 });
    }

    const vehicle = await db.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      return NextResponse.json({ success: false, error: 'Vehicle not found' }, { status: 404 });
    }

    if (!vehicle.isAvailable) {
      return NextResponse.json({ success: false, error: 'Vehicle is not available' }, { status: 400 });
    }

    const totalPrice = vehicle.negotiatedPrice || vehicle.price;
    const discount = tradeInValue ? Math.min(tradeInValue, totalPrice * 0.3) : 0;
    const tax = Math.round((totalPrice - discount) * 0.03);
    const commission = Math.round(totalPrice * 0.02);

    // Find an available sales employee
    const salesEmployee = await db.employeeProfile.findFirst({
      where: { department: 'sales', status: 'active' },
      include: { user: true },
    });

    const order = await db.purchaseOrder.create({
      data: {
        userId: sessionUserId,
        vehicleId,
        employeeId: salesEmployee?.userId || null,
        orderType: tradeInVehicle ? 'trade_in' : 'purchase',
        status: 'pending',
        totalPrice: totalPrice - discount + tax,
        paymentMethod: paymentMethod || null,
        paymentStatus: 'pending',
        discount,
        tax,
        commission,
        tradeInValue: tradeInValue || null,
        tradeInVehicle: tradeInVehicle || null,
        notes: notes || null,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        vehicle: { select: { id: true, make: true, model: true, year: true } },
      },
    });

    // Update vehicle status
    await db.vehicle.update({
      where: { id: vehicleId },
      data: { status: 'reserved' },
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}