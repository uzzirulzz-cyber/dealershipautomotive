import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};

    if (status) where.status = status;
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [dealers, total] = await Promise.all([
      db.dealerProfile.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true, status: true } },
          _count: {
            select: { vehicles: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.dealerProfile.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: dealers,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Dealers list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch dealers' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'ID and status are required' }, { status: 400 });
    }

    if (!['approved', 'rejected', 'suspended', 'pending'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    const dealer = await db.dealerProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!dealer) {
      return NextResponse.json({ success: false, error: 'Dealer not found' }, { status: 404 });
    }

    const updated = await db.dealerProfile.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true, status: true } },
        _count: { select: { vehicles: true } },
      },
    });

    // Also update user status based on dealer status
    if (status === 'rejected' || status === 'suspended') {
      await db.user.update({
        where: { id: dealer.userId },
        data: { status: status === 'rejected' ? 'suspended' : 'suspended' },
      });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update dealer error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update dealer' }, { status: 500 });
  }
}