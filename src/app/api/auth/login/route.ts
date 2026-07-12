import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email },
      include: {
        customerProfile: true,
        dealerProfile: true,
        employeeProfile: true,
      },
    });

    if (!user || !user.password) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (user.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Account is not active. Please contact support.' },
        { status: 403 }
      );
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Create a login log
    await db.loginLog.create({
      data: {
        userId: user.id,
        device: request.headers.get('user-agent') || 'Unknown',
      },
    });

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json({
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

    // Set a simple cookie for session tracking
    response.cookies.set('fm_session', safeUser.id, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}