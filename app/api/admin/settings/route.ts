import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { getSiteSettings } from '@/lib/site-settings';
import { getEmailSettingsView } from '@/lib/mail-settings';

const heroSchema = z.object({
	kicker: z.string().trim().max(120),
	headline: z.string().trim().min(1).max(200),
	subtext: z.string().trim().max(500),
	primaryCtaLabel: z.string().trim().max(60),
	primaryCtaHref: z.string().trim().max(200),
	secondaryCtaLabel: z.string().trim().max(60),
	secondaryCtaHref: z.string().trim().max(200),
	heroImageUrl: z.string().trim().max(500),
});

const aboutSchema = z.object({
	heroKicker: z.string().trim().max(120),
	heroHeadline: z.string().trim().max(200),
	storyTitle: z.string().trim().max(160),
	storyIntro: z.string().trim().max(1200),
	hospitalityTitle: z.string().trim().max(160),
	hospitalityBody: z.string().trim().max(1200),
	visionKicker: z.string().trim().max(120),
	visionTitle: z.string().trim().max(160),
	visionParagraph1: z.string().trim().max(1200),
	visionParagraph2: z.string().trim().max(1200),
	storyImages: z.array(z.string().trim()).max(6),
	visionImages: z.array(z.string().trim()).max(6),
});

const preFooterSchema = z.object({
	headline: z.string().trim().max(200),
	description: z.string().trim().max(500),
	primaryCtaLabel: z.string().trim().max(60),
	secondaryCtaLabel: z.string().trim().max(60),
});

const siteSettingsSchema = z.object({
	appName: z.string().trim().min(1, 'App Name is required.').max(100),
	shortName: z.string().trim().min(1, 'Short Name is required.').max(60),
	tagline: z.string().trim().max(160),
	logoLightUrl: z.string().trim().nullable().optional(),
	logoDarkUrl: z.string().trim().nullable().optional(),
	faviconUrl: z.string().trim().nullable().optional(),
	accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Accent color must be a 6-digit hex color.'),
	phonePrimary: z.string().trim().min(1).max(60),
	phoneSecondary: z.string().trim().nullable().optional(),
	whatsappNumber: z.string().trim().nullable().optional(),
	showWhatsappFloat: z.boolean(),
	contactEmail: z.string().email('Valid contact email is required.'),
	bookingsEmail: z.string().trim().nullable().optional(),
	workingHours: z.string().trim().max(100),
	officeAddress: z.string().trim().max(250),
	mapsUrl: z.string().trim().nullable().optional(),
	instagramUrl: z.string().trim().nullable().optional(),
	facebookUrl: z.string().trim().nullable().optional(),
	linkedinUrl: z.string().trim().nullable().optional(),
	copyrightText: z.string().trim().max(200),
	seoTitle: z.string().trim().min(1).max(160),
	seoDescription: z.string().trim().max(350),
	seoKeywords: z.array(z.string().trim()).max(25),
	heroContent: heroSchema,
	aboutContent: aboutSchema,
	preFooterContent: preFooterSchema,
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	const [settings, emailSettings] = await Promise.all([
		getSiteSettings(),
		getEmailSettingsView(),
	]);

	return NextResponse.json({ settings, emailSettings });
}

export async function PUT(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json(
			{ error: 'Neon DATABASE_URL is not configured yet in .env.' },
			{ status: 503 }
		);
	}

	try {
		const body = await request.json();
		const parsed = siteSettingsSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid settings payload.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		await prisma.siteSettings.upsert({
			where: { id: 'default' },
			update: {
				appName: d.appName,
				shortName: d.shortName,
				tagline: d.tagline,
				logoLightUrl: d.logoLightUrl || null,
				logoDarkUrl: d.logoDarkUrl || null,
				faviconUrl: d.faviconUrl || null,
				accentColor: d.accentColor,
				phonePrimary: d.phonePrimary,
				phoneSecondary: d.phoneSecondary || null,
				whatsappNumber: d.whatsappNumber || null,
				showWhatsappFloat: d.showWhatsappFloat,
				contactEmail: d.contactEmail,
				bookingsEmail: d.bookingsEmail || null,
				workingHours: d.workingHours,
				officeAddress: d.officeAddress,
				mapsUrl: d.mapsUrl || null,
				instagramUrl: d.instagramUrl || null,
				facebookUrl: d.facebookUrl || null,
				linkedinUrl: d.linkedinUrl || null,
				copyrightText: d.copyrightText,
				seoTitle: d.seoTitle,
				seoDescription: d.seoDescription,
				seoKeywords: d.seoKeywords,
				heroContent: d.heroContent,
				aboutContent: d.aboutContent,
				preFooterContent: d.preFooterContent,
				updatedBy: auth.session.email,
			},
			create: {
				id: 'default',
				appName: d.appName,
				shortName: d.shortName,
				tagline: d.tagline,
				logoLightUrl: d.logoLightUrl || null,
				logoDarkUrl: d.logoDarkUrl || null,
				faviconUrl: d.faviconUrl || null,
				accentColor: d.accentColor,
				phonePrimary: d.phonePrimary,
				phoneSecondary: d.phoneSecondary || null,
				whatsappNumber: d.whatsappNumber || null,
				showWhatsappFloat: d.showWhatsappFloat,
				contactEmail: d.contactEmail,
				bookingsEmail: d.bookingsEmail || null,
				workingHours: d.workingHours,
				officeAddress: d.officeAddress,
				mapsUrl: d.mapsUrl || null,
				instagramUrl: d.instagramUrl || null,
				facebookUrl: d.facebookUrl || null,
				linkedinUrl: d.linkedinUrl || null,
				copyrightText: d.copyrightText,
				seoTitle: d.seoTitle,
				seoDescription: d.seoDescription,
				seoKeywords: d.seoKeywords,
				heroContent: d.heroContent,
				aboutContent: d.aboutContent,
				preFooterContent: d.preFooterContent,
				updatedBy: auth.session.email,
			},
		});

		const updated = await getSiteSettings();
		return NextResponse.json({ settings: updated });
	} catch {
		return NextResponse.json({ error: 'Failed to save site settings.' }, { status: 500 });
	}
}
