import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalVehicles,
      availableVehicles,
      soldVehicles,
      rentedVehicles,
      totalUsers,
      activeCustomers,
      activeDealers,
      employees,
      totalRentals,
      activeRentals,
      pendingApprovals,
      completedOrders,
      pendingOrders,
      monthlyTransactions,
      lastMonthTransactions,
      completedRentals,
      lastMonthRentals,
    ] = await Promise.all([
      db.vehicle.count(),
      db.vehicle.count({ where: { status: 'available' } }),
      db.vehicle.count({ where: { status: 'sold' } }),
      db.vehicle.count({ where: { status: 'rented' } }),
      db.user.count(),
      db.user.count({ where: { role: 'customer', status: 'active' } }),
      db.user.count({ where: { role: 'dealer', status: 'active' } }),
      db.employeeProfile.count({ where: { status: 'active' } }),
      db.rentalBooking.count(),
      db.rentalBooking.count({ where: { status: 'active' } }),
      db.dealerProfile.count({ where: { status: 'pending' } }),
      db.purchaseOrder.count({ where: { status: 'completed' } }),
      db.purchaseOrder.count({ where: { status: 'pending' } }),
      db.transaction.aggregate({
        where: { type: 'credit', status: 'completed', createdAt: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { type: 'credit', status: 'completed', createdAt: { gte: lastMonth, lt: startOfMonth } },
        _sum: { amount: true },
      }),
      db.rentalBooking.count({ where: { status: { in: ['completed', 'active'] } } }),
      db.rentalBooking.count({ where: { status: { in: ['completed', 'active'] }, createdAt: { gte: lastMonth, lt: startOfMonth } } }),
    ]);

    // Total revenue from completed transactions
    const allRevenue = await db.transaction.aggregate({
      where: { type: 'credit', status: 'completed' },
      _sum: { amount: true },
    });

    const monthlyIncome = monthlyTransactions._sum.amount || 0;
    const lastMonthIncome = lastMonthTransactions._sum.amount || 0;
    const totalRevenue = allRevenue._sum.amount || 0;

    return NextResponse.json({
      success: true,
      data: {
        totalRevenue,
        monthlyIncome,
        totalRentals: completedRentals,
        totalVehicleSales: completedOrders,
        activeCustomers,
        activeDealers,
        employees,
        pendingApprovals,
        totalVehicles,
        availableVehicles,
        soldVehicles,
        rentedVehicles,
        activeRentals,
        pendingOrders,
        // Growth metrics
        revenueGrowth: lastMonthIncome > 0 ? (((monthlyIncome - lastMonthIncome) / lastMonthIncome) * 100).toFixed(1) : '0',
        rentalGrowth: lastMonthRentals > 0 ? (((completedRentals - lastMonthRentals) / lastMonthRentals) * 100).toFixed(1) : '0',
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch stats' }, { status: 500 });
  }
}