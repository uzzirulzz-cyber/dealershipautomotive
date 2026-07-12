import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const priority = searchParams.get('priority');

    const where: Prisma.InquiryWhereInput = {};

    if (status) where.status = status;
    if (type) where.type = type;
    if (priority) where.priority = priority;

    const [inquiries, total] = await Promise.all([
      db.inquiry.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
          vehicle: { select: { id: true, make: true, model: true, year: true, images: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.inquiry.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: inquiries,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Inquiries list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inquiries' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message, type, vehicleId, priority } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, error: 'Name, email, subject, and message are required' },
        { status: 400 }
      );
    }

    const sessionUserId = request.cookies.get('fm_session')?.value;

    const inquiry = await db.inquiry.create({
      data: {
        userId: sessionUserId || null,
        vehicleId: vehicleId || null,
        name,
        email,
        phone: phone || null,
        subject,
        message,
        type: type || 'general',
        priority: priority || 'medium',
        status: 'open',
      },
    });

    // Increment vehicle inquiry count if linked
    if (vehicleId) {
      await db.vehicle.update({
        where: { id: vehicleId },
        data: { inquiriesCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true, data: inquiry }, { status: 201 });
  } catch (error) {
    console.error('Create inquiry error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create inquiry' }, { status: 500 });
  }
}