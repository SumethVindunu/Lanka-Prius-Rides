import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllDestinationsAdmin } from '@/lib/transport-data';

const destinationUpdateSchema = z.object({
	name: z.string().trim().min(1).max(120),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(120)
		.regex(/^[a-z0-9-]+$/),
	kicker: z.string().trim().min(1).max(100),
	tagline: z.string().trim().min(1).max(220),
	district: z.string().trim().min(1).max(160),
	rating: z.coerce.number().min(1).max(5),
	shortDescription: z.string().trim().min(1).max(1200),
	fullDescription: z.string().trim().max(4000).nullable().optional(),
	heroImageUrl: z.string().trim().nullable().optional(),
	gallery: z.array(z.string().trim()).max(10).default([]),
	activities: z
		.array(
			z.object({
				title: z.string().trim().min(1).max(120),
				category: z.string().trim().min(1).max(80),
			})
		)
		.max(20)
		.default([]),
	facts: z.object({
		fromAirport: z.string().trim().max(120),
		fromColombo: z.string().trim().max(120),
		weather: z.string().trim().max(120),
		bestTime: z.string().trim().max(120),
		elevation: z.string().trim().max(120),
	}),
	sidebarMeta: z.object({
		popularRoute: z.string().trim().max(160),
		suggestedDuration: z.string().trim().max(120),
		recommendedVehicle: z.string().trim().max(120),
		distanceFromCmb: z.string().trim().max(120),
	}),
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
		const parsed = destinationUpdateSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid destination update.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		await prisma.destination.update({
			where: { id },
			data: {
				name: d.name,
				slug: d.slug,
				kicker: d.kicker,
				tagline: d.tagline,
				district: d.district,
				rating: d.rating,
				shortDescription: d.shortDescription,
				fullDescription: d.fullDescription || null,
				heroImageUrl: d.heroImageUrl || null,
				gallery: d.gallery.filter(Boolean),
				activities: d.activities,
				facts: d.facts,
				sidebarMeta: d.sidebarMeta,
				featured: d.featured,
				status: d.status,
				sortOrder: d.sortOrder,
			},
		});

		const all = await getAllDestinationsAdmin();
		const mapped = all.find((item) => item.id === id);
		return NextResponse.json({ destination: mapped });
	} catch {
		return NextResponse.json({ error: 'Failed to update destination.' }, { status: 500 });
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
		await prisma.destination.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete destination.' }, { status: 500 });
	}
}
