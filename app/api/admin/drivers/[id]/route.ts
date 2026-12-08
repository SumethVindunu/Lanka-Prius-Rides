import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const updateDriverSchema = z.object({
	name: z.string().trim().min(1, 'Driver full name is required.').max(120).optional(),
	phone: z.string().trim().min(3, 'Phone / WhatsApp number is required.').max(60).optional(),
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
	isActive: z.boolean().optional(),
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
		const parsed = updateDriverSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid driver update.' },
				{ status: 400 }
			);
		}

		const existing = await prisma.driver.findUnique({ where: { id } });
		if (!existing) {
			return NextResponse.json({ error: 'Driver not found.' }, { status: 404 });
		}

		const d = parsed.data;
		const updated = await prisma.driver.update({
			where: { id },
			data: {
				name: d.name ?? existing.name,
				phone: d.phone ?? existing.phone,
				email: d.email !== undefined ? d.email || null : existing.email,
				licenseNumber:
					d.licenseNumber !== undefined ? d.licenseNumber || null : existing.licenseNumber,
				nicNumber: d.nicNumber !== undefined ? d.nicNumber || null : existing.nicNumber,
				languages: d.languages !== undefined ? d.languages || null : existing.languages,
				photoUrl: d.photoUrl !== undefined ? d.photoUrl || null : existing.photoUrl,
				licenseImageUrl:
					d.licenseImageUrl !== undefined ? d.licenseImageUrl || null : existing.licenseImageUrl,
				notes: d.notes !== undefined ? d.notes || null : existing.notes,
				isActive: d.isActive ?? existing.isActive,
			},
		});

		return NextResponse.json({ driver: updated });
	} catch {
		return NextResponse.json({ error: 'Failed to update driver.' }, { status: 500 });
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
		await prisma.driver.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete driver.' }, { status: 500 });
	}
}
