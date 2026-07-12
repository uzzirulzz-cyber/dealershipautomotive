import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const month = searchParams.get('month'); // YYYY-MM
    const sessionUserId = request.cookies.get('fm_session')?.value;

    // If no employeeId, try to get from session
    let targetEmployeeId = employeeId;
    if (!targetEmployeeId && sessionUserId) {
      const profile = await db.employeeProfile.findUnique({ where: { userId: sessionUserId } });
      if (profile) targetEmployeeId = profile.id;
    }

    if (!targetEmployeeId) {
      return NextResponse.json({ success: false, error: 'Employee ID required' }, { status: 400 });
    }

    const where: Record<string, unknown> = { employeeId: targetEmployeeId };
    if (month) {
      const startDate = new Date(`${month}-01`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59);
      where.date = { gte: startDate, lte: endDate };
    }

    const attendance = await db.attendance.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    // Summary stats
    const summary = await db.attendance.groupBy({
      by: ['status'],
      where: { employeeId: targetEmployeeId },
      _count: true,
    });

    const summaryMap: Record<string, number> = {};
    for (const s of summary) {
      summaryMap[s.status] = s._count;
    }

    return NextResponse.json({
      success: true,
      data: attendance,
      summary: {
        present: summaryMap['present'] || 0,
        absent: summaryMap['absent'] || 0,
        half_day: summaryMap['half_day'] || 0,
        leave: summaryMap['leave'] || 0,
        holiday: summaryMap['holiday'] || 0,
        total: Object.values(summaryMap).reduce((a, b) => a + b, 0),
      },
    });
  } catch (error) {
    console.error('Attendance list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch attendance' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, employeeId, date, checkIn, checkOut, status, notes } = body;

    if (id) {
      // Update existing
      const updateData: Record<string, unknown> = {};
      if (checkIn !== undefined) updateData.checkIn = checkIn ? new Date(checkIn) : null;
      if (checkOut !== undefined) updateData.checkOut = checkOut ? new Date(checkOut) : null;
      if (status) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;

      const updated = await db.attendance.update({ where: { id }, data: updateData });
      return NextResponse.json({ success: true, data: updated });
    }

    // Create new
    if (!employeeId || !date) {
      return NextResponse.json({ success: false, error: 'Employee ID and date are required' }, { status: 400 });
    }

    const record = await db.attendance.upsert({
      where: { employeeId_date: { employeeId, date: new Date(date) } },
      create: {
        employeeId,
        date: new Date(date),
        checkIn: checkIn ? new Date(checkIn) : new Date(),
        checkOut: checkOut ? new Date(checkOut) : null,
        status: status || 'present',
        notes: notes || null,
      },
      update: {
        checkIn: checkIn ? new Date(checkIn) : undefined,
        checkOut: checkOut ? new Date(checkOut) : undefined,
        status: status || undefined,
        notes: notes !== undefined ? notes : undefined,
      },
    });

    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    console.error('Attendance update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update attendance' }, { status: 500 });
  }
}