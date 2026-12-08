import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllDestinationsAdmin } from '@/lib/transport-data';

const destinationSchema = z.object({
	name: z.string().trim().min(1, 'Name is required.').max(120),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(120)
		.regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens.'),
	kicker: z.string().trim().min(1).max(100),
	tagline: z.string().trim().min(1).max(220),
	district: z.string().trim().min(1).max(160),
	rating: z.coerce.number().min(1).max(5).default(4.9),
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
	featured: z.boolean().default(false),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
	sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	const destinations = await getAllDestinationsAdmin();
	return NextResponse.json({ destinations });
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = destinationSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid destination payload.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const existing = await prisma.destination.findUnique({ where: { slug: d.slug } });
		if (existing) {
			return NextResponse.json(
				{ error: 'A destination with this slug already exists.' },
				{ status: 409 }
			);
		}

		const created = await prisma.destination.create({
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
		const mapped = all.find((item) => item.id === created.id);
		return NextResponse.json({ destination: mapped ?? created }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create destination.' }, { status: 500 });
	}
}
