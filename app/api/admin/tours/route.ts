import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllToursAdmin } from '@/lib/transport-data';

const tourSchema = z.object({
	title: z.string().trim().min(1, 'Tour title is required.').max(140),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(140)
		.regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens.'),
	routeLabel: z.string().trim().min(1).max(140),
	vehicleLabel: z.string().trim().min(1).max(120),
	duration: z.string().trim().min(1).max(120),
	priceLabel: z.string().trim().max(100).nullable().optional(),
	summary: z.string().trim().min(1).max(1500),
	imageUrl: z.string().trim().nullable().optional(),
	destinationSlug: z.string().trim().max(120).nullable().optional(),
	showInPreFooter: z.boolean().default(false),
	featured: z.boolean().default(true),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
	sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	const tours = await getAllToursAdmin();
	return NextResponse.json({ tours });
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = tourSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid tour payload.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const existing = await prisma.tourPackage.findUnique({ where: { slug: d.slug } });
		if (existing) {
			return NextResponse.json({ error: 'A tour with this slug already exists.' }, { status: 409 });
		}

		const tour = await prisma.tourPackage.create({
			data: {
				title: d.title,
				slug: d.slug,
				routeLabel: d.routeLabel,
				vehicleLabel: d.vehicleLabel,
				duration: d.duration,
				priceLabel: d.priceLabel || null,
				summary: d.summary,
				imageUrl: d.imageUrl || null,
				destinationSlug: d.destinationSlug || null,
				showInPreFooter: d.showInPreFooter,
				featured: d.featured,
				status: d.status,
				sortOrder: d.sortOrder,
			},
		});

		return NextResponse.json({ tour }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create tour package.' }, { status: 500 });
	}
}
