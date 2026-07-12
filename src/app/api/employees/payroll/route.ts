import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const month = searchParams.get('month');
    const status = searchParams.get('status');
    const sessionUserId = request.cookies.get('fm_session')?.value;

    let targetEmployeeId = employeeId;
    if (!targetEmployeeId && sessionUserId) {
      const profile = await db.employeeProfile.findUnique({ where: { userId: sessionUserId } });
      if (profile) targetEmployeeId = profile.id;
    }

    const where: Record<string, unknown> = {};
    if (targetEmployeeId) where.employeeId = targetEmployeeId;
    if (month) where.month = month;
    if (status) where.status = status;

    const payroll = await db.payrollRecord.findMany({
      where,
      include: {
        employee: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } },
          },
        },
      },
      orderBy: { month: 'desc' },
    });

    return NextResponse.json({ success: true, data: payroll });
  } catch (error) {
    console.error('Payroll list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch payroll' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, allowances, deductions, commission, bonus, tax } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Payroll ID is required' }, { status: 400 });
    }

    const record = await db.payrollRecord.findUnique({ where: { id } });
    if (!record) {
      return NextResponse.json({ success: false, error: 'Payroll record not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (status === 'paid') updateData.paidAt = new Date();
    if (allowances !== undefined) updateData.allowances = allowances;
    if (deductions !== undefined) updateData.deductions = deductions;
    if (commission !== undefined) updateData.commission = commission;
    if (bonus !== undefined) updateData.bonus = bonus;
    if (tax !== undefined) updateData.tax = tax;

    // Recalculate net salary
    const newAllowances = allowances !== undefined ? allowances : record.allowances;
    const newDeductions = deductions !== undefined ? deductions : record.deductions;
    const newCommission = commission !== undefined ? commission : record.commission;
    const newBonus = bonus !== undefined ? bonus : record.bonus;
    const newTax = tax !== undefined ? tax : record.tax;

    updateData.netSalary = record.basicSalary + newAllowances + newCommission + newBonus - newDeductions - newTax;

    const updated = await db.payrollRecord.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Payroll update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update payroll' }, { status: 500 });
  }
}