'use client';

import { usePathname } from 'next/navigation';
import type { SiteSettingsData } from '@/lib/site-settings';
import type { TourPackageRecord } from '@/lib/transport-data';
import { SiteHeader } from './site-header';
import { PreFooterCta } from './pre-footer-cta';
import { SiteFooter } from './site-footer';
import { WhatsappFloat } from './whatsapp-float';

interface PublicChromeProps {
	site: SiteSettingsData;
	preFooterRoutes: TourPackageRecord[];
	children: React.ReactNode;
}

export function PublicChrome({ site, preFooterRoutes, children }: PublicChromeProps) {
	const pathname = usePathname();
	const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

	if (isAdmin) {
		return <>{children}</>;
	}

	const isBookingPage = pathname === '/booking';

	return (
		<>
			<SiteHeader site={site} />
			<main>{children}</main>
			{!isBookingPage && <PreFooterCta site={site} routes={preFooterRoutes} />}
			<SiteFooter site={site} />
			<WhatsappFloat
				whatsappNumber={site.whatsappNumber}
				enabled={site.showWhatsappFloat}
				appName={site.shortName}
			/>
		</>
	);
}
