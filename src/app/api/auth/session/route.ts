import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('fm_session')?.value;

    if (!sessionId) {
      return NextResponse.json({ success: true, user: null });
    }

    const user = await db.user.findUnique({
      where: { id: sessionId },
      include: {
        customerProfile: true,
        dealerProfile: true,
        employeeProfile: true,
      },
    });

    if (!user || user.status !== 'active') {
      return NextResponse.json({ success: true, user: null });
    }

    const { password: _, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      user: {
        id: safeUser.id,
        email: safeUser.email,
        name: safeUser.name,
        role: safeUser.role,
        avatar: safeUser.avatar,
        phone: safeUser.phone,
        customerProfile: safeUser.customerProfile,
        dealerProfile: safeUser.dealerProfile,
        employeeProfile: safeUser.employeeProfile,
      },
    });
  } catch (error) {
    console.error('Session error:', error);
    return NextResponse.json({ success: true, user: null });
  }
}