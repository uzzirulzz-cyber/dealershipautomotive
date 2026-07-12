import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const employees = await db.employeeProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true, status: true } },
        _count: {
          select: { attendance: true, leaveRequests: true, payrollRecords: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ success: true, data: employees });
  } catch (error) {
    console.error('Employees list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch employees' }, { status: 500 });
  }
}