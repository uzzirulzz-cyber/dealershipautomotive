import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const now = new Date();
    const months: { name: string; revenue: number; sales: number; rentals: number }[] = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const startDate = new Date(date.getFullYear(), date.getMonth(), 1);
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
      const monthName = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      const [revenueResult, sales, rentals] = await Promise.all([
        db.transaction.aggregate({
          where: {
            type: 'credit',
            status: 'completed',
            createdAt: { gte: startDate, lte: endDate },
          },
          _sum: { amount: true },
        }),
        db.purchaseOrder.count({
          where: { status: 'completed', completedAt: { gte: startDate, lte: endDate } },
        }),
        db.rentalBooking.count({
          where: { status: { in: ['completed', 'active'] }, createdAt: { gte: startDate, lte: endDate } },
        }),
      ]);

      months.push({
        name: monthName,
        revenue: revenueResult._sum.amount || 0,
        sales,
        rentals,
      });
    }

    return NextResponse.json({ success: true, data: months });
  } catch (error) {
    console.error('Chart data error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch chart data' }, { status: 500 });
  }
}