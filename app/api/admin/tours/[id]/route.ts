import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const tourUpdateSchema = z.object({
	title: z.string().trim().min(1).max(140),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(140)
		.regex(/^[a-z0-9-]+$/),
	routeLabel: z.string().trim().min(1).max(140),
	vehicleLabel: z.string().trim().min(1).max(120),
	duration: z.string().trim().min(1).max(120),
	priceLabel: z.string().trim().max(100).nullable().optional(),
	summary: z.string().trim().min(1).max(1500),
	imageUrl: z.string().trim().nullable().optional(),
	destinationSlug: z.string().trim().max(120).nullable().optional(),
	showInPreFooter: z.boolean(),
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
		const parsed = tourUpdateSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid tour update.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const tour = await prisma.tourPackage.update({
			where: { id },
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

		return NextResponse.json({ tour });
	} catch {
		return NextResponse.json({ error: 'Failed to update tour package.' }, { status: 500 });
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
		await prisma.tourPackage.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete tour package.' }, { status: 500 });
	}
}
