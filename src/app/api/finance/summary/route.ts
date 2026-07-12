import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all'; // all, month, quarter, year

    let dateFilter: Date | undefined;
    const now = new Date();

    if (period === 'month') {
      dateFilter = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'quarter') {
      dateFilter = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    } else if (period === 'year') {
      dateFilter = new Date(now.getFullYear(), 0, 1);
    }

    const baseWhere = dateFilter ? { createdAt: { gte: dateFilter } } : {};

    const [revenueResult, expenseResult] = await Promise.all([
      db.transaction.aggregate({
        where: { ...baseWhere, type: 'credit', status: 'completed' },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { ...baseWhere, type: 'debit', status: 'completed' },
        _sum: { amount: true },
      }),
    ]);

    const revenue = revenueResult._sum.amount || 0;
    const expenses = expenseResult._sum.amount || 0;
    const profit = revenue - expenses;

    // Breakdown by reference type
    const typeBreakdown = await db.transaction.groupBy({
      by: ['referenceType', 'type'],
      where: { ...baseWhere, status: 'completed', referenceType: { not: null } },
      _sum: { amount: true },
    });

    const breakdown: Record<string, { income: number; expense: number }> = {};
    for (const item of typeBreakdown) {
      const key = item.referenceType || 'other';
      if (!breakdown[key]) breakdown[key] = { income: 0, expense: 0 };
      if (item.type === 'credit') breakdown[key].income += item._sum.amount || 0;
      else breakdown[key].expense += item._sum.amount || 0;
    }

    // Payment method breakdown
    const methodBreakdown = await db.transaction.groupBy({
      by: ['method', 'type'],
      where: { ...baseWhere, status: 'completed' },
      _sum: { amount: true },
    });

    const methods: Record<string, { income: number; expense: number }> = {};
    for (const item of methodBreakdown) {
      if (!methods[item.method]) methods[item.method] = { income: 0, expense: 0 };
      if (item.type === 'credit') methods[item.method].income += item._sum.amount || 0;
      else methods[item.method].expense += item._sum.amount || 0;
    }

    return NextResponse.json({
      success: true,
      data: {
        revenue,
        expenses,
        profit,
        profitMargin: revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0',
        breakdown,
        paymentMethods: methods,
      },
    });
  } catch (error) {
    console.error('Finance summary error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch finance summary' }, { status: 500 });
  }
}