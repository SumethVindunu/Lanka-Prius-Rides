import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { encryptSmtpPassword, getEmailSettingsView } from '@/lib/mail-settings';

const emailSettingsSchema = z.object({
	smtpEmail: z.string().trim().max(160),
	smtpPassword: z.string().optional(),
	clearPassword: z.boolean().optional(),
	companyName: z.string().trim().min(1).max(120),
	senderName: z.string().trim().min(1).max(120),
	senderRole: z.string().trim().min(1).max(120),
	officePhone: z.string().trim().max(60).optional(),
	mobilePhone: z.string().trim().max(60).optional(),
	websiteUrl: z.string().trim().max(250).optional(),
});

export async function PUT(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json(
			{ error: 'Neon DATABASE_URL is not configured yet.' },
			{ status: 503 }
		);
	}

	try {
		const body = await request.json();
		const parsed = emailSettingsSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid email settings.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		const passwordPatch: { smtpPasswordEnc?: string | null } = {};
		if (d.clearPassword) {
			passwordPatch.smtpPasswordEnc = null;
		} else if (d.smtpPassword && d.smtpPassword.trim().length > 0) {
			passwordPatch.smtpPasswordEnc = encryptSmtpPassword(d.smtpPassword.trim());
		}

		await prisma.emailSettings.upsert({
			where: { id: 'default' },
			update: {
				smtpEmail: d.smtpEmail || null,
				...passwordPatch,
				companyName: d.companyName,
				senderName: d.senderName,
				senderRole: d.senderRole,
				officePhone: d.officePhone || null,
				mobilePhone: d.mobilePhone || null,
				websiteUrl: d.websiteUrl || null,
				updatedBy: auth.session.email,
			},
			create: {
				id: 'default',
				smtpEmail: d.smtpEmail || null,
				smtpPasswordEnc: passwordPatch.smtpPasswordEnc ?? null,
				companyName: d.companyName,
				senderName: d.senderName,
				senderRole: d.senderRole,
				officePhone: d.officePhone || null,
				mobilePhone: d.mobilePhone || null,
				websiteUrl: d.websiteUrl || null,
				updatedBy: auth.session.email,
			},
		});

		const emailSettings = await getEmailSettingsView();
		return NextResponse.json({ emailSettings });
	} catch {
		return NextResponse.json({ error: 'Failed to save SMTP settings.' }, { status: 500 });
	}
}
