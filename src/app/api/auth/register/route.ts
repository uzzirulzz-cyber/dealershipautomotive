import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, phone, role } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Email already registered' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userRole = role === 'dealer' ? 'dealer' : 'customer';

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: userRole,
        status: 'active',
      },
    });

    if (userRole === 'dealer') {
      await db.dealerProfile.create({
        data: {
          userId: user.id,
          companyName: `${name}'s Motors`,
          status: 'pending',
        },
      });
    } else {
      await db.customerProfile.create({
        data: {
          userId: user.id,
          city: 'Karachi',
          country: 'Pakistan',
        },
      });
    }

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: safeUser.id,
          email: safeUser.email,
          name: safeUser.name,
          role: safeUser.role,
          avatar: safeUser.avatar,
          phone: safeUser.phone,
        },
      },
      { status: 201 }
    );

    response.cookies.set('fm_session', safeUser.id, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}