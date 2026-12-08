import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const driverSchema = z.object({
	name: z.string().trim().min(1, 'Driver full name is required.').max(120),
	phone: z.string().trim().min(3, 'Phone / WhatsApp number is required.').max(60),
	email: z
		.string()
		.trim()
		.email('Valid email address is required.')
		.max(160)
		.nullable()
		.optional()
		.or(z.literal('')),
	licenseNumber: z.string().trim().max(80).nullable().optional(),
	nicNumber: z.string().trim().max(60).nullable().optional(),
	languages: z.string().trim().max(200).nullable().optional(),
	photoUrl: z.string().trim().max(1000).nullable().optional(),
	licenseImageUrl: z.string().trim().max(1000).nullable().optional(),
	notes: z.string().trim().max(2000).nullable().optional(),
	isActive: z.boolean().optional().default(true),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ drivers: [] });
	}

	try {
		const drivers = await prisma.driver.findMany({
			orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
		});
		return NextResponse.json({ drivers });
	} catch {
		return NextResponse.json({ error: 'Failed to load drivers.' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = driverSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid driver data.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const created = await prisma.driver.create({
			data: {
				name: d.name,
				phone: d.phone,
				email: d.email || null,
				licenseNumber: d.licenseNumber || null,
				nicNumber: d.nicNumber || null,
				languages: d.languages || 'English, Sinhala',
				photoUrl: d.photoUrl || null,
				licenseImageUrl: d.licenseImageUrl || null,
				notes: d.notes || null,
				isActive: d.isActive ?? true,
			},
		});

		return NextResponse.json({ driver: created }, { status: 201 });
	} catch (error) {
		console.error('Create driver error:', error);
		const msg = error instanceof Error ? error.message : 'Failed to create driver.';
		return NextResponse.json({ error: msg }, { status: 500 });
	}
}
