import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllServicesAdmin } from '@/lib/transport-data';

const serviceSchema = z.object({
	title: z.string().trim().min(1, 'Title is required.').max(120),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(120)
		.regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens.'),
	summary: z.string().trim().min(1).max(1000),
	icon: z.string().trim().default('plane'),
	isHighlighted: z.boolean().default(false),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
	sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	const services = await getAllServicesAdmin();
	return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = serviceSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid service payload.' },
				{ status: 400 }
			);
		}

		const existing = await prisma.service.findUnique({ where: { slug: parsed.data.slug } });
		if (existing) {
			return NextResponse.json({ error: 'A service with this slug already exists.' }, { status: 409 });
		}

		const service = await prisma.service.create({ data: parsed.data });
		return NextResponse.json({ service }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create service.' }, { status: 500 });
	}
}
