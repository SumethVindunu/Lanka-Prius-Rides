import { prisma, isDatabaseConfigured } from './prisma';
import {
	DEFAULT_SITE_SETTINGS,
	type AboutContentConfig,
	type HeroContentConfig,
	type PreFooterContentConfig,
} from './default-data';

export interface SiteSettingsData {
	id: string;
	appName: string;
	shortName: string;
	tagline: string;
	logoLightUrl: string | null;
	logoDarkUrl: string | null;
	faviconUrl: string | null;
	accentColor: string;
	phonePrimary: string;
	phoneSecondary: string | null;
	whatsappNumber: string | null;
	showWhatsappFloat: boolean;
	contactEmail: string;
	bookingsEmail: string | null;
	workingHours: string;
	officeAddress: string;
	mapsUrl: string | null;
	instagramUrl: string | null;
	facebookUrl: string | null;
	linkedinUrl: string | null;
	copyrightText: string;
	seoTitle: string;
	seoDescription: string;
	seoKeywords: string[];
	heroContent: HeroContentConfig;
	aboutContent: AboutContentConfig;
	preFooterContent: PreFooterContentConfig;
}

function asRecord(val: unknown): Record<string, unknown> {
	return val && typeof val === 'object' && !Array.isArray(val)
		? (val as Record<string, unknown>)
		: {};
}

function asStringArray(val: unknown, fallback: string[]): string[] {
	if (!Array.isArray(val)) return fallback;
	return val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function mergeHeroContent(raw: unknown): HeroContentConfig {
	const obj = asRecord(raw);
	const def = DEFAULT_SITE_SETTINGS.heroContent;
	return {
		kicker: typeof obj.kicker === 'string' ? obj.kicker : def.kicker,
		headline: typeof obj.headline === 'string' ? obj.headline : def.headline,
		subtext: typeof obj.subtext === 'string' ? obj.subtext : def.subtext,
		primaryCtaLabel:
			typeof obj.primaryCtaLabel === 'string' ? obj.primaryCtaLabel : def.primaryCtaLabel,
		primaryCtaHref:
			typeof obj.primaryCtaHref === 'string' ? obj.primaryCtaHref : def.primaryCtaHref,
		secondaryCtaLabel:
			typeof obj.secondaryCtaLabel === 'string' ? obj.secondaryCtaLabel : def.secondaryCtaLabel,
		secondaryCtaHref:
			typeof obj.secondaryCtaHref === 'string' ? obj.secondaryCtaHref : def.secondaryCtaHref,
		heroImageUrl: typeof obj.heroImageUrl === 'string' ? obj.heroImageUrl : def.heroImageUrl,
	};
}

function mergeAboutContent(raw: unknown): AboutContentConfig {
	const obj = asRecord(raw);
	const def = DEFAULT_SITE_SETTINGS.aboutContent;
	return {
		heroKicker: typeof obj.heroKicker === 'string' ? obj.heroKicker : def.heroKicker,
		heroHeadline: typeof obj.heroHeadline === 'string' ? obj.heroHeadline : def.heroHeadline,
		storyTitle: typeof obj.storyTitle === 'string' ? obj.storyTitle : def.storyTitle,
		storyIntro: typeof obj.storyIntro === 'string' ? obj.storyIntro : def.storyIntro,
		hospitalityTitle:
			typeof obj.hospitalityTitle === 'string' ? obj.hospitalityTitle : def.hospitalityTitle,
		hospitalityBody:
			typeof obj.hospitalityBody === 'string' ? obj.hospitalityBody : def.hospitalityBody,
		visionKicker: typeof obj.visionKicker === 'string' ? obj.visionKicker : def.visionKicker,
		visionTitle: typeof obj.visionTitle === 'string' ? obj.visionTitle : def.visionTitle,
		visionParagraph1:
			typeof obj.visionParagraph1 === 'string' ? obj.visionParagraph1 : def.visionParagraph1,
		visionParagraph2:
			typeof obj.visionParagraph2 === 'string' ? obj.visionParagraph2 : def.visionParagraph2,
		storyImages: asStringArray(obj.storyImages, def.storyImages),
		visionImages: asStringArray(obj.visionImages, def.visionImages),
	};
}

function mergePreFooterContent(raw: unknown): PreFooterContentConfig {
	const obj = asRecord(raw);
	const def = DEFAULT_SITE_SETTINGS.preFooterContent;
	return {
		headline: typeof obj.headline === 'string' ? obj.headline : def.headline,
		description: typeof obj.description === 'string' ? obj.description : def.description,
		primaryCtaLabel:
			typeof obj.primaryCtaLabel === 'string' ? obj.primaryCtaLabel : def.primaryCtaLabel,
		secondaryCtaLabel:
			typeof obj.secondaryCtaLabel === 'string' ? obj.secondaryCtaLabel : def.secondaryCtaLabel,
	};
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
	if (!isDatabaseConfigured()) {
		return { ...DEFAULT_SITE_SETTINGS };
	}

	try {
		const row = await prisma.siteSettings.findUnique({
			where: { id: 'default' },
		});

		if (!row) {
			return { ...DEFAULT_SITE_SETTINGS };
		}

		return {
			id: row.id,
			appName: row.appName || DEFAULT_SITE_SETTINGS.appName,
			shortName: row.shortName || DEFAULT_SITE_SETTINGS.shortName,
			tagline: row.tagline || DEFAULT_SITE_SETTINGS.tagline,
			logoLightUrl: row.logoLightUrl || null,
			logoDarkUrl: row.logoDarkUrl || null,
			faviconUrl: row.faviconUrl || null,
			accentColor: /^#[0-9a-fA-F]{6}$/.test(row.accentColor)
				? row.accentColor
				: DEFAULT_SITE_SETTINGS.accentColor,
			phonePrimary: row.phonePrimary || DEFAULT_SITE_SETTINGS.phonePrimary,
			phoneSecondary: row.phoneSecondary,
			whatsappNumber: row.whatsappNumber,
			showWhatsappFloat: row.showWhatsappFloat,
			contactEmail: row.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
			bookingsEmail: row.bookingsEmail,
			workingHours: row.workingHours || DEFAULT_SITE_SETTINGS.workingHours,
			officeAddress: row.officeAddress || DEFAULT_SITE_SETTINGS.officeAddress,
			mapsUrl: row.mapsUrl || DEFAULT_SITE_SETTINGS.mapsUrl,
			instagramUrl: row.instagramUrl || '',
			facebookUrl: row.facebookUrl || '',
			linkedinUrl: row.linkedinUrl || '',
			copyrightText: row.copyrightText || DEFAULT_SITE_SETTINGS.copyrightText,
			seoTitle: row.seoTitle || DEFAULT_SITE_SETTINGS.seoTitle,
			seoDescription: row.seoDescription || DEFAULT_SITE_SETTINGS.seoDescription,
			seoKeywords: asStringArray(row.seoKeywords, DEFAULT_SITE_SETTINGS.seoKeywords),
			heroContent: mergeHeroContent(row.heroContent),
			aboutContent: mergeAboutContent(row.aboutContent),
			preFooterContent: mergePreFooterContent(row.preFooterContent),
		};
	} catch {
		return { ...DEFAULT_SITE_SETTINGS };
	}
}
