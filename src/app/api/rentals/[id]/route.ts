import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, damageReport, lateFee, notes } = body;

    if (!status) {
      return NextResponse.json({ success: false, error: 'Status is required' }, { status: 400 });
    }

    const rental = await db.rentalBooking.findUnique({ where: { id } });
    if (!rental) {
      return NextResponse.json({ success: false, error: 'Rental not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = { status };
    if (damageReport !== undefined) updateData.damageReport = damageReport;
    if (lateFee !== undefined) updateData.lateFee = lateFee;
    if (notes !== undefined) updateData.notes = notes;

    // If status is 'active', update vehicle status
    if (status === 'active') {
      await db.vehicle.update({ where: { id: rental.vehicleId }, data: { status: 'rented' } });
    }
    if (status === 'completed' || status === 'cancelled') {
      await db.vehicle.update({ where: { id: rental.vehicleId }, data: { status: 'available' } });
    }

    const updated = await db.rentalBooking.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        vehicle: { select: { id: true, make: true, model: true, year: true, images: true } },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update rental error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update rental' }, { status: 500 });
  }
}