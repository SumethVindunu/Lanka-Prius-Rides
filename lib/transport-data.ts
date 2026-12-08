import { ContentStatus } from '@prisma/client';
import { prisma, isDatabaseConfigured } from './prisma';
import {
	DEFAULT_DESTINATIONS,
	DEFAULT_FAQS,
	DEFAULT_SERVICES,
	DEFAULT_TOURS,
	DEFAULT_VEHICLES,
	type DestinationActivity,
	type DestinationFacts,
	type DestinationSidebarMeta,
} from './default-data';

export interface VehicleRecord {
	id: string;
	name: string;
	slug: string;
	subtitle: string;
	category: string;
	ratePerKm: number;
	currency: string;
	seats: number;
	luggage: number;
	rating: number;
	reviewCount: number;
	description: string;
	imageUrl: string | null;
	gallery: string[];
	features: string[];
	featured: boolean;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}

export interface ServiceRecord {
	id: string;
	title: string;
	slug: string;
	summary: string;
	icon: string;
	isHighlighted: boolean;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}

export interface DestinationRecord {
	id: string;
	name: string;
	slug: string;
	kicker: string;
	tagline: string;
	district: string;
	rating: number;
	shortDescription: string;
	fullDescription: string | null;
	heroImageUrl: string | null;
	gallery: string[];
	activities: DestinationActivity[];
	facts: DestinationFacts;
	sidebarMeta: DestinationSidebarMeta;
	featured: boolean;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}

export interface TourPackageRecord {
	id: string;
	title: string;
	slug: string;
	routeLabel: string;
	vehicleLabel: string;
	duration: string;
	priceLabel: string | null;
	summary: string;
	imageUrl: string | null;
	destinationSlug: string | null;
	showInPreFooter: boolean;
	featured: boolean;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}

export interface FaqRecord {
	id: string;
	question: string;
	answer: string;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}

function asStringArray(val: unknown): string[] {
	if (!Array.isArray(val)) return [];
	return val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
}

function parseActivities(val: unknown): DestinationActivity[] {
	if (!Array.isArray(val)) return [];
	return val
		.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
		.map((item) => ({
			title: typeof item.title === 'string' ? item.title : '',
			category: typeof item.category === 'string' ? item.category : 'Activity',
		}))
		.filter((item) => item.title.trim().length > 0);
}

function parseFacts(val: unknown): DestinationFacts {
	const obj = val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
	return {
		fromAirport: typeof obj.fromAirport === 'string' ? obj.fromAirport : '3 – 4 hrs',
		fromColombo: typeof obj.fromColombo === 'string' ? obj.fromColombo : '3 hrs',
		weather: typeof obj.weather === 'string' ? obj.weather : '24°C – 30°C',
		bestTime: typeof obj.bestTime === 'string' ? obj.bestTime : 'Year-round',
		elevation: typeof obj.elevation === 'string' ? obj.elevation : 'Sea level',
	};
}

function parseSidebarMeta(val: unknown): DestinationSidebarMeta {
	const obj = val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
	return {
		popularRoute: typeof obj.popularRoute === 'string' ? obj.popularRoute : 'Colombo → Destination',
		suggestedDuration: typeof obj.suggestedDuration === 'string' ? obj.suggestedDuration : '2 Days',
		recommendedVehicle:
			typeof obj.recommendedVehicle === 'string' ? obj.recommendedVehicle : 'Comfort Sedan or SUV',
		distanceFromCmb: typeof obj.distanceFromCmb === 'string' ? obj.distanceFromCmb : '150 km',
	};
}

function fallbackVehicles(): VehicleRecord[] {
	return DEFAULT_VEHICLES.map((v, idx) => ({
		id: `fallback-vehicle-${idx + 1}`,
		...v,
		imageUrl: null,
		gallery: [],
		status: 'PUBLISHED',
	}));
}

function fallbackServices(): ServiceRecord[] {
	return DEFAULT_SERVICES.map((s, idx) => ({
		id: `fallback-service-${idx + 1}`,
		...s,
		status: 'PUBLISHED',
	}));
}

function fallbackDestinations(): DestinationRecord[] {
	return DEFAULT_DESTINATIONS.map((d, idx) => ({
		id: `fallback-dest-${idx + 1}`,
		...d,
		heroImageUrl: null,
		gallery: [],
		status: 'PUBLISHED',
	}));
}

function fallbackTours(): TourPackageRecord[] {
	return DEFAULT_TOURS.map((t, idx) => ({
		id: `fallback-tour-${idx + 1}`,
		...t,
		imageUrl: null,
		status: 'PUBLISHED',
	}));
}

function fallbackFaqs(): FaqRecord[] {
	return DEFAULT_FAQS.map((f, idx) => ({
		id: `fallback-faq-${idx + 1}`,
		...f,
		status: 'PUBLISHED',
	}));
}

export async function getPublishedVehicles(): Promise<VehicleRecord[]> {
	if (!isDatabaseConfigured()) return fallbackVehicles();
	try {
		const rows = await prisma.vehicle.findMany({
			where: { status: ContentStatus.PUBLISHED },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		if (rows.length === 0) return fallbackVehicles();
		return rows.map((r) => ({
			id: r.id,
			name: r.name,
			slug: r.slug,
			subtitle: r.subtitle,
			category: r.category,
			ratePerKm: r.ratePerKm,
			currency: r.currency,
			seats: r.seats,
			luggage: r.luggage,
			rating: r.rating,
			reviewCount: r.reviewCount,
			description: r.description,
			imageUrl: r.imageUrl,
			gallery: asStringArray(r.gallery),
			features: asStringArray(r.features),
			featured: r.featured,
			status: r.status,
			sortOrder: r.sortOrder,
		}));
	} catch {
		return fallbackVehicles();
	}
}

export async function getAllVehiclesAdmin(): Promise<VehicleRecord[]> {
	if (!isDatabaseConfigured()) return fallbackVehicles();
	try {
		const rows = await prisma.vehicle.findMany({
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		return rows.map((r) => ({
			id: r.id,
			name: r.name,
			slug: r.slug,
			subtitle: r.subtitle,
			category: r.category,
			ratePerKm: r.ratePerKm,
			currency: r.currency,
			seats: r.seats,
			luggage: r.luggage,
			rating: r.rating,
			reviewCount: r.reviewCount,
			description: r.description,
			imageUrl: r.imageUrl,
			gallery: asStringArray(r.gallery),
			features: asStringArray(r.features),
			featured: r.featured,
			status: r.status,
			sortOrder: r.sortOrder,
		}));
	} catch {
		return [];
	}
}

export async function getPublishedServices(): Promise<ServiceRecord[]> {
	if (!isDatabaseConfigured()) return fallbackServices();
	try {
		const rows = await prisma.service.findMany({
			where: { status: ContentStatus.PUBLISHED },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		if (rows.length === 0) return fallbackServices();
		return rows;
	} catch {
		return fallbackServices();
	}
}

export async function getAllServicesAdmin(): Promise<ServiceRecord[]> {
	if (!isDatabaseConfigured()) return fallbackServices();
	try {
		return await prisma.service.findMany({
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
	} catch {
		return [];
	}
}

function mapDestinationRow(r: {
	id: string;
	name: string;
	slug: string;
	kicker: string;
	tagline: string;
	district: string;
	rating: number;
	shortDescription: string;
	fullDescription: string | null;
	heroImageUrl: string | null;
	gallery: unknown;
	activities: unknown;
	facts: unknown;
	sidebarMeta: unknown;
	featured: boolean;
	status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
	sortOrder: number;
}): DestinationRecord {
	return {
		id: r.id,
		name: r.name,
		slug: r.slug,
		kicker: r.kicker,
		tagline: r.tagline,
		district: r.district,
		rating: r.rating,
		shortDescription: r.shortDescription,
		fullDescription: r.fullDescription,
		heroImageUrl: r.heroImageUrl,
		gallery: asStringArray(r.gallery),
		activities: parseActivities(r.activities),
		facts: parseFacts(r.facts),
		sidebarMeta: parseSidebarMeta(r.sidebarMeta),
		featured: r.featured,
		status: r.status,
		sortOrder: r.sortOrder,
	};
}

export async function getPublishedDestinations(): Promise<DestinationRecord[]> {
	if (!isDatabaseConfigured()) return fallbackDestinations();
	try {
		const rows = await prisma.destination.findMany({
			where: { status: ContentStatus.PUBLISHED },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		if (rows.length === 0) return fallbackDestinations();
		return rows.map(mapDestinationRow);
	} catch {
		return fallbackDestinations();
	}
}

export async function getDestinationBySlug(slug: string): Promise<DestinationRecord | null> {
	if (!isDatabaseConfigured()) {
		return fallbackDestinations().find((d) => d.slug === slug) ?? null;
	}
	try {
		const row = await prisma.destination.findUnique({ where: { slug } });
		if (!row || row.status !== ContentStatus.PUBLISHED) {
			return null;
		}
		return mapDestinationRow(row);
	} catch {
		return fallbackDestinations().find((d) => d.slug === slug) ?? null;
	}
}

export async function getAllDestinationsAdmin(): Promise<DestinationRecord[]> {
	if (!isDatabaseConfigured()) return fallbackDestinations();
	try {
		const rows = await prisma.destination.findMany({
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		return rows.map(mapDestinationRow);
	} catch {
		return [];
	}
}

export async function getPublishedTours(): Promise<TourPackageRecord[]> {
	if (!isDatabaseConfigured()) return fallbackTours();
	try {
		const rows = await prisma.tourPackage.findMany({
			where: { status: ContentStatus.PUBLISHED },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		if (rows.length === 0) return fallbackTours();
		return rows;
	} catch {
		return fallbackTours();
	}
}

export async function getPreFooterTours(): Promise<TourPackageRecord[]> {
	const tours = await getPublishedTours();
	const flagged = tours.filter((t) => t.showInPreFooter);
	return (flagged.length > 0 ? flagged : tours).slice(0, 3);
}

export async function getAllToursAdmin(): Promise<TourPackageRecord[]> {
	if (!isDatabaseConfigured()) return fallbackTours();
	try {
		return await prisma.tourPackage.findMany({
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
	} catch {
		return [];
	}
}

export async function getPublishedFaqs(): Promise<FaqRecord[]> {
	if (!isDatabaseConfigured()) return fallbackFaqs();
	try {
		const rows = await prisma.faqItem.findMany({
			where: { status: ContentStatus.PUBLISHED },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
		if (rows.length === 0) return fallbackFaqs();
		return rows;
	} catch {
		return fallbackFaqs();
	}
}

export async function getAllFaqsAdmin(): Promise<FaqRecord[]> {
	if (!isDatabaseConfigured()) return fallbackFaqs();
	try {
		return await prisma.faqItem.findMany({
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
		});
	} catch {
		return [];
	}
}

export interface AdminDashboardStats {
	dbConfigured: boolean;
	dbConnected: boolean;
	vehiclesCount: number;
	servicesCount: number;
	destinationsCount: number;
	toursCount: number;
	faqsCount: number;
	bookingsTotal: number;
	bookingsNew: number;
	mediaCount: number;
	recentBookings: Array<{
		id: string;
		customerName: string;
		pickupLocation: string;
		dropoffLocation: string;
		vehicleLabel: string;
		startDate: string;
		status: string;
		createdAt: string;
	}>;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
	const dbConfigured = isDatabaseConfigured();
	if (!dbConfigured) {
		return {
			dbConfigured: false,
			dbConnected: false,
			vehiclesCount: DEFAULT_VEHICLES.length,
			servicesCount: DEFAULT_SERVICES.length,
			destinationsCount: DEFAULT_DESTINATIONS.length,
			toursCount: DEFAULT_TOURS.length,
			faqsCount: DEFAULT_FAQS.length,
			bookingsTotal: 0,
			bookingsNew: 0,
			mediaCount: 0,
			recentBookings: [],
		};
	}

	try {
		const [
			vehiclesCount,
			servicesCount,
			destinationsCount,
			toursCount,
			faqsCount,
			bookingsTotal,
			bookingsNew,
			mediaCount,
			recent,
		] = await Promise.all([
			prisma.vehicle.count(),
			prisma.service.count(),
			prisma.destination.count(),
			prisma.tourPackage.count(),
			prisma.faqItem.count(),
			prisma.booking.count(),
			prisma.booking.count({ where: { status: 'NEW' } }),
			prisma.mediaAsset.count(),
			prisma.booking.findMany({
				orderBy: { createdAt: 'desc' },
				take: 5,
			}),
		]);

		return {
			dbConfigured: true,
			dbConnected: true,
			vehiclesCount,
			servicesCount,
			destinationsCount,
			toursCount,
			faqsCount,
			bookingsTotal,
			bookingsNew,
			mediaCount,
			recentBookings: recent.map((b) => ({
				id: b.id,
				customerName: b.customerName,
				pickupLocation: b.pickupLocation,
				dropoffLocation: b.dropoffLocation,
				vehicleLabel: b.vehicleLabel,
				startDate: b.startDate.toISOString(),
				status: b.status,
				createdAt: b.createdAt.toISOString(),
			})),
		};
	} catch {
		return {
			dbConfigured: true,
			dbConnected: false,
			vehiclesCount: 0,
			servicesCount: 0,
			destinationsCount: 0,
			toursCount: 0,
			faqsCount: 0,
			bookingsTotal: 0,
			bookingsNew: 0,
			mediaCount: 0,
			recentBookings: [],
		};
	}
}
