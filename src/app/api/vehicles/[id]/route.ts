import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJSONField<T>(field: string | null | undefined): T | null {
  if (!field) return null;
  try {
    return JSON.parse(field) as T;
  } catch {
    return null;
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const vehicle = await db.vehicle.findUnique({
      where: { id },
      include: {
        dealer: { select: { id: true, companyName: true, rating: true, city: true, phone: true, address: true } },
        _count: { select: { reviews: true, wishlistItems: true, inquiries: true } },
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        { success: false, error: 'Vehicle not found' },
        { status: 404 }
      );
    }

    // Increment view count
    await db.vehicle.update({
      where: { id },
      data: { viewsCount: { increment: 1 } },
    });

    const parsedVehicle = {
      ...vehicle,
      images: parseJSONField<string[]>(vehicle.images),
      features: parseJSONField<string[]>(vehicle.features),
      specifications: parseJSONField<Record<string, string>>(vehicle.specifications),
      serviceHistory: parseJSONField<string[]>(vehicle.serviceHistory),
      viewsCount: vehicle.viewsCount + 1,
    };

    return NextResponse.json({ success: true, data: parsedVehicle });
  } catch (error) {
    console.error('Vehicle detail error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicle' },
      { status: 500 }
    );
  }
}