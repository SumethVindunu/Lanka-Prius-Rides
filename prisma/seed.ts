import { PrismaClient, ContentStatus } from '@prisma/client';
import {
	DEFAULT_DESTINATIONS,
	DEFAULT_FAQS,
	DEFAULT_SERVICES,
	DEFAULT_SITE_SETTINGS,
	DEFAULT_TOURS,
	DEFAULT_VEHICLES,
} from '../lib/default-data';

const prisma = new PrismaClient();

async function main() {
	console.log('Seeding Lanka Rides CMS database...');

	await prisma.siteSettings.upsert({
		where: { id: 'default' },
		update: {},
		create: {
			id: 'default',
			appName: DEFAULT_SITE_SETTINGS.appName,
			shortName: DEFAULT_SITE_SETTINGS.shortName,
			tagline: DEFAULT_SITE_SETTINGS.tagline,
			accentColor: DEFAULT_SITE_SETTINGS.accentColor,
			phonePrimary: DEFAULT_SITE_SETTINGS.phonePrimary,
			phoneSecondary: DEFAULT_SITE_SETTINGS.phoneSecondary,
			whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
			showWhatsappFloat: DEFAULT_SITE_SETTINGS.showWhatsappFloat,
			contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
			bookingsEmail: DEFAULT_SITE_SETTINGS.bookingsEmail,
			workingHours: DEFAULT_SITE_SETTINGS.workingHours,
			officeAddress: DEFAULT_SITE_SETTINGS.officeAddress,
			mapsUrl: DEFAULT_SITE_SETTINGS.mapsUrl,
			copyrightText: DEFAULT_SITE_SETTINGS.copyrightText,
			seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
			seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
			seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
			heroContent: DEFAULT_SITE_SETTINGS.heroContent,
			aboutContent: DEFAULT_SITE_SETTINGS.aboutContent,
			preFooterContent: DEFAULT_SITE_SETTINGS.preFooterContent,
		},
	});

	for (const vehicle of DEFAULT_VEHICLES) {
		await prisma.vehicle.upsert({
			where: { slug: vehicle.slug },
			update: {},
			create: {
				...vehicle,
				status: ContentStatus.PUBLISHED,
			},
		});
	}

	for (const service of DEFAULT_SERVICES) {
		await prisma.service.upsert({
			where: { slug: service.slug },
			update: {},
			create: {
				...service,
				status: ContentStatus.PUBLISHED,
			},
		});
	}

	for (const destination of DEFAULT_DESTINATIONS) {
		await prisma.destination.upsert({
			where: { slug: destination.slug },
			update: {},
			create: {
				...destination,
				status: ContentStatus.PUBLISHED,
			},
		});
	}

	for (const tour of DEFAULT_TOURS) {
		await prisma.tourPackage.upsert({
			where: { slug: tour.slug },
			update: {},
			create: {
				...tour,
				status: ContentStatus.PUBLISHED,
			},
		});
	}

	const existingFaqCount = await prisma.faqItem.count();
	if (existingFaqCount === 0) {
		await prisma.faqItem.createMany({
			data: DEFAULT_FAQS.map((faq) => ({
				...faq,
				status: ContentStatus.PUBLISHED,
			})),
		});
	}

	console.log('Seed complete.');
}

main()
	.catch((error) => {
		console.error('Seed failed:', error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
