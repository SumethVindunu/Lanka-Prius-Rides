import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { hashPassword, requireAdminApi } from '@/lib/admin-auth';

const updateAccountSchema = z.object({
	name: z.string().trim().min(1).max(100).optional(),
	role: z.enum(['ADMIN', 'OWNER']).optional(),
	isActive: z.boolean().optional(),
	password: z.string().min(8, 'Password must be at least 8 characters.').optional(),
});

export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi({ ownerOnly: true });
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;

	try {
		const body = await request.json();
		const parsed = updateAccountSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
				{ status: 400 }
			);
		}

		if (id === auth.session.sub && parsed.data.isActive === false) {
			return NextResponse.json(
				{ error: 'You cannot deactivate your own active account.' },
				{ status: 400 }
			);
		}

		const data: Record<string, unknown> = {};
		if (parsed.data.name !== undefined) data.name = parsed.data.name;
		if (parsed.data.role !== undefined) data.role = parsed.data.role;
		if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
		if (parsed.data.password) data.passwordHash = hashPassword(parsed.data.password);

		const updated = await prisma.adminUser.update({
			where: { id },
			data,
			select: {
				id: true,
				email: true,
				name: true,
				role: true,
				isActive: true,
				createdAt: true,
			},
		});

		return NextResponse.json({ account: updated });
	} catch {
		return NextResponse.json({ error: 'Failed to update admin account.' }, { status: 500 });
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi({ ownerOnly: true });
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;
	if (id === auth.session.sub) {
		return NextResponse.json(
			{ error: 'You cannot delete your currently signed-in account.' },
			{ status: 400 }
		);
	}

	try {
		await prisma.adminUser.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete admin account.' }, { status: 500 });
	}
}
