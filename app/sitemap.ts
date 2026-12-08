import type { MetadataRoute } from 'next';
import { getPublishedDestinations } from '@/lib/transport-data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
	const destinations = await getPublishedDestinations();
	const now = new Date();

	const staticRoutes: MetadataRoute.Sitemap = [
		{ url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
		{ url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
		{ url: `${baseUrl}/destinations`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
		{ url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
		{ url: `${baseUrl}/booking`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
	];

	const destinationRoutes: MetadataRoute.Sitemap = destinations.map((dest) => ({
		url: `${baseUrl}/destinations/${encodeURIComponent(dest.slug)}`,
		lastModified: now,
		changeFrequency: 'weekly',
		priority: 0.8,
	}));

	return [...staticRoutes, ...destinationRoutes];
}
