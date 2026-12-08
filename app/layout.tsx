import type { Metadata } from 'next';
import './globals.css';
import './admin.css';
import { getSiteSettings } from '@/lib/site-settings';
import { getPreFooterTours } from '@/lib/transport-data';
import { PublicChrome } from '@/components/public-chrome';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
	const site = await getSiteSettings();
	const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

	return {
		metadataBase: new URL(baseUrl),
		title: {
			default: site.seoTitle,
			template: `%s | ${site.appName}`,
		},
		description: site.seoDescription,
		keywords: site.seoKeywords,
		icons: site.faviconUrl
			? {
					icon: site.faviconUrl,
					shortcut: site.faviconUrl,
				}
			: undefined,
		openGraph: {
			title: site.seoTitle,
			description: site.seoDescription,
			siteName: site.appName,
			type: 'website',
		},
	};
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
	const [site, preFooterRoutes] = await Promise.all([getSiteSettings(), getPreFooterTours()]);

	return (
		<html
			lang="en"
			style={{ '--accent': site.accentColor } as React.CSSProperties}
		>
			<body>
				<PublicChrome site={site} preFooterRoutes={preFooterRoutes}>
					{children}
				</PublicChrome>
			</body>
		</html>
	);
}
