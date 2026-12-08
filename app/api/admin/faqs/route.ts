import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getAllFaqsAdmin } from '@/lib/transport-data';

const faqSchema = z.object({
	question: z.string().trim().min(1, 'Question is required.').max(300),
	answer: z.string().trim().min(1, 'Answer is required.').max(3000),
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
	sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	const faqs = await getAllFaqsAdmin();
	return NextResponse.json({ faqs });
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = faqSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid FAQ payload.' },
				{ status: 400 }
			);
		}

		const faq = await prisma.faqItem.create({ data: parsed.data });
		return NextResponse.json({ faq }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create FAQ.' }, { status: 500 });
	}
}
