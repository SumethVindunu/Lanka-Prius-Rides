import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const vehicleUpdateSchema = z.object({
	name: z.string().trim().min(1).max(100),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.regex(/^[a-z0-9-]+$/),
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
	featured: z.boolean(),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
	sortOrder: z.coerce.number().int(),
});

export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;

	try {
		const body = await request.json();
		const parsed = vehicleUpdateSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid vehicle data.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const updated = await prisma.vehicle.update({
			where: { id },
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

		return NextResponse.json({
			vehicle: {
				...updated,
				gallery: Array.isArray(updated.gallery) ? updated.gallery : [],
				features: Array.isArray(updated.features) ? updated.features : [],
			},
		});
	} catch {
		return NextResponse.json({ error: 'Failed to update vehicle.' }, { status: 500 });
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;

	try {
		await prisma.vehicle.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete vehicle.' }, { status: 500 });
	}
}
