import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { hashPassword, requireAdminApi } from '@/lib/admin-auth';

const createAccountSchema = z.object({
	email: z.string().email('Valid email is required.'),
	name: z.string().trim().min(1, 'Name is required.').max(100),
	password: z.string().min(8, 'Password must be at least 8 characters.'),
	role: z.enum(['ADMIN', 'OWNER']).default('ADMIN'),
});

export async function GET() {
	const auth = await requireAdminApi({ ownerOnly: true });
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ accounts: [] });
	}

	try {
		const accounts = await prisma.adminUser.findMany({
			orderBy: { createdAt: 'desc' },
			select: {
				id: true,
				email: true,
				name: true,
				role: true,
				isActive: true,
				createdAt: true,
			},
		});
		return NextResponse.json({ accounts });
	} catch {
		return NextResponse.json({ error: 'Failed to load admin accounts.' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi({ ownerOnly: true });
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json(
			{ error: 'Neon DATABASE_URL is not configured yet.' },
			{ status: 503 }
		);
	}

	try {
		const body = await request.json();
		const parsed = createAccountSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid account input.' },
				{ status: 400 }
			);
		}

		const normalizedEmail = parsed.data.email.trim().toLowerCase();
		const existing = await prisma.adminUser.findUnique({ where: { email: normalizedEmail } });
		if (existing) {
			return NextResponse.json(
				{ error: 'An admin account with this email already exists.' },
				{ status: 409 }
			);
		}

		const created = await prisma.adminUser.create({
			data: {
				email: normalizedEmail,
				name: parsed.data.name,
				passwordHash: hashPassword(parsed.data.password),
				role: parsed.data.role,
				isActive: true,
			},
			select: {
				id: true,
				email: true,
				name: true,
				role: true,
				isActive: true,
				createdAt: true,
			},
		});

		return NextResponse.json({ account: created }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create admin account.' }, { status: 500 });
	}
}
