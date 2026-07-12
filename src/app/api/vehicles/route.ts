import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

function parseJSONField<T>(field: string | null | undefined): T | null {
  if (!field) return null;
  try {
    return JSON.parse(field) as T;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const make = searchParams.get('make');
    const model = searchParams.get('model');
    const yearMin = searchParams.get('yearMin');
    const yearMax = searchParams.get('yearMax');
    const category = searchParams.get('category');
    const bodyType = searchParams.get('bodyType');
    const fuelType = searchParams.get('fuelType');
    const transmission = searchParams.get('transmission');
    const priceMin = searchParams.get('priceMin');
    const priceMax = searchParams.get('priceMax');
    const search = searchParams.get('search');
    const isRental = searchParams.get('isRental');
    const isFeatured = searchParams.get('isFeatured');
    const sort = searchParams.get('sort') || 'newest';
    const dealerId = searchParams.get('dealerId');

    const where: Prisma.VehicleWhereInput = {};

    if (make) where.make = { contains: make, mode: 'insensitive' };
    if (model) where.model = { contains: model, mode: 'insensitive' };
    if (yearMin) where.year = { ...((where.year as Prisma.IntNullableFilter)?.gte ? { gte: parseInt(yearMin) } : {}), gte: parseInt(yearMin) };
    if (yearMax) where.year = { ...((where.year as Prisma.IntNullableFilter)?.lte ? { lte: parseInt(yearMax) } : {}), lte: parseInt(yearMax) };
    if (yearMin && yearMax) where.year = { gte: parseInt(yearMin), lte: parseInt(yearMax) };
    if (category) where.category = category;
    if (bodyType) where.bodyType = bodyType;
    if (fuelType) where.fuelType = fuelType;
    if (transmission) where.transmission = transmission;
    if (priceMin) where.price = { ...((where.price as Prisma.FloatNullableFilter)?.gte ? { gte: parseFloat(priceMin) } : {}), gte: parseFloat(priceMin) };
    if (priceMax) where.price = { ...((where.price as Prisma.FloatNullableFilter)?.lte ? { lte: parseFloat(priceMax) } : {}), lte: parseFloat(priceMax) };
    if (priceMin && priceMax) where.price = { gte: parseFloat(priceMin), lte: parseFloat(priceMax) };
    if (isRental === 'true') where.isRentalAvailable = true;
    if (isFeatured === 'true') where.isFeatured = true;
    if (dealerId) where.dealerId = dealerId;

    if (search) {
      where.OR = [
        { make: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { variant: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { engine: { contains: search, mode: 'insensitive' } },
      ];
    }

    let orderBy: Prisma.VehicleOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    else if (sort === 'price_desc') orderBy = { price: 'desc' };
    else if (sort === 'year_desc') orderBy = { year: 'desc' };
    else if (sort === 'year_asc') orderBy = { year: 'asc' };
    else if (sort === 'popular') orderBy = { viewsCount: 'desc' };

    const [vehicles, total] = await Promise.all([
      db.vehicle.findMany({
        where,
        include: {
          dealer: { select: { id: true, companyName: true, rating: true, city: true } },
          _count: { select: { reviews: true, wishlistItems: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.vehicle.count({ where }),
    ]);

    const parsedVehicles = vehicles.map((v) => ({
      ...v,
      images: parseJSONField<string[]>(v.images),
      features: parseJSONField<string[]>(v.features),
      specifications: parseJSONField<Record<string, string>>(v.specifications),
      serviceHistory: parseJSONField<string[]>(v.serviceHistory),
    }));

    return NextResponse.json({
      success: true,
      data: parsedVehicles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Vehicles list error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch vehicles' },
      { status: 500 }
    );
  }
}