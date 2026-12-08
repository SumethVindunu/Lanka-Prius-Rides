import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const faqUpdateSchema = z.object({
	question: z.string().trim().min(1).max(300),
	answer: z.string().trim().min(1).max(3000),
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
		const parsed = faqUpdateSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid FAQ update.' },
				{ status: 400 }
			);
		}

		const faq = await prisma.faqItem.update({
			where: { id },
			data: parsed.data,
		});
		return NextResponse.json({ faq });
	} catch {
		return NextResponse.json({ error: 'Failed to update FAQ.' }, { status: 500 });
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
		await prisma.faqItem.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete FAQ.' }, { status: 500 });
	}
}
