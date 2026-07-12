import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

function parseVehicleIds(vehicleIds: string | null | undefined): string[] {
  if (!vehicleIds) return [];
  try { return JSON.parse(vehicleIds); } catch { return []; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    const where: Prisma.ShipmentWhereInput = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const [shipments, total] = await Promise.all([
      db.shipment.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.shipment.count({ where }),
    ]);

    const parsedShipments = shipments.map((s) => ({
      ...s,
      vehicleIds: parseVehicleIds(s.vehicleIds),
    }));

    return NextResponse.json({
      success: true,
      data: parsedShipments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Shipments list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch shipments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, country, vehicleIds, containerNo, trackingNo, shippingCompany, estimatedArrival, customsDuty, totalCost, notes } = body;

    const sessionUserId = request.cookies.get('fm_session')?.value;

    if (!type || !country) {
      return NextResponse.json({ success: false, error: 'Type and country are required' }, { status: 400 });
    }

    const shipment = await db.shipment.create({
      data: {
        type: type || 'import',
        country,
        vehicleIds: vehicleIds ? JSON.stringify(vehicleIds) : null,
        containerNo: containerNo || null,
        trackingNo: trackingNo || null,
        shippingCompany: shippingCompany || null,
        estimatedArrival: estimatedArrival ? new Date(estimatedArrival) : null,
        customsDuty: customsDuty || null,
        totalCost: totalCost || null,
        notes: notes || null,
        userId: sessionUserId || null,
        status: 'pending',
      },
    });

    return NextResponse.json({ success: true, data: shipment }, { status: 201 });
  } catch (error) {
    console.error('Create shipment error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create shipment' }, { status: 500 });
  }
}