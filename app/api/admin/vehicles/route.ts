import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllVehiclesAdmin } from '@/lib/transport-data';

const vehicleSchema = z.object({
	name: z.string().trim().min(1, 'Vehicle name is required.').max(100),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens.'),
	subtitle: z.string().trim().min(1).max(160),
	category: z.string().trim().min(1).max(60),
	ratePerKm: z.coerce.number().int().min(1).max(100000),
	currency: z.string().trim().default('LKR'),
	seats: z.coerce.number().int().min(1).max(60),
	luggage: z.coerce.number().int().min(0).max(60),
	rating: z.coerce.number().min(1).max(5),
	reviewCount: z.coerce.number().int().min(0).max(100000),
	description: z.string().trim().min(1).max(2000),
	imageUrl: z.string().trim().nullable().optional(),
	gallery: z.array(z.string().trim()).max(8).optional(),
	features: z.array(z.string().trim()).max(12).optional(),
	featured: z.boolean().default(true),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
	sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	const vehicles = await getAllVehiclesAdmin();
	return NextResponse.json({ vehicles });
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = vehicleSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid vehicle payload.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const existing = await prisma.vehicle.findUnique({ where: { slug: d.slug } });
		if (existing) {
			return NextResponse.json(
				{ error: 'A vehicle with this slug already exists.' },
				{ status: 409 }
			);
		}

		const created = await prisma.vehicle.create({
			data: {
				name: d.name,
				slug: d.slug,
				subtitle: d.subtitle,
				category: d.category,
				ratePerKm: d.ratePerKm,
				currency: d.currency,
				seats: d.seats,
				luggage: d.luggage,
				rating: d.rating,
				reviewCount: d.reviewCount,
				description: d.description,
				imageUrl: d.imageUrl || null,
				gallery: d.gallery ?? [],
				features: d.features ?? [],
				featured: d.featured,
				status: d.status,
				sortOrder: d.sortOrder,
			},
		});

		return NextResponse.json(
			{
				vehicle: {
					...created,
					gallery: Array.isArray(created.gallery) ? created.gallery : [],
					features: Array.isArray(created.features) ? created.features : [],
				},
			},
			{ status: 201 }
		);
	} catch {
		return NextResponse.json({ error: 'Failed to create vehicle.' }, { status: 500 });
	}
}
