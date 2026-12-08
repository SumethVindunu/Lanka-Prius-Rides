import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { SiteSettingsData } from '@/lib/site-settings';
import type { TourPackageRecord } from '@/lib/transport-data';

interface PreFooterCtaProps {
	site: SiteSettingsData;
	routes: TourPackageRecord[];
}

export function PreFooterCta({ site, routes }: PreFooterCtaProps) {
	const copy = site.preFooterContent;

	return (
		<section className="lr-prefooter-wrap">
			<div className="lr-container">
				<div className="lr-prefooter-card">
					<div className="lr-prefooter-left">
						<span className="lr-kicker">READY FOR THE ISLAND</span>
						<h2>{copy.headline}</h2>
						<p>{copy.description}</p>
						<div className="lr-hero-actions">
							<Link href="/booking" className="lr-btn lr-btn-accent">
								<span>{copy.primaryCtaLabel || 'Book a ride'}</span>
								<ArrowUpRight size={16} />
							</Link>
							<Link href="/destinations" className="lr-btn lr-btn-dark">
								{copy.secondaryCtaLabel || 'Explore destinations'}
							</Link>
						</div>
					</div>

					<div className="lr-prefooter-routes">
						{routes.map((route) => (
							<Link
								key={route.slug}
								href={`/booking?tour=${encodeURIComponent(route.slug)}`}
								className="lr-route-mini"
							>
								<div>
									<strong>{route.routeLabel}</strong>
									<span>
										{route.title} · {route.vehicleLabel} · {route.duration}
									</span>
								</div>
								<span className="lr-chip">
									{route.priceLabel || 'Plan'} <ArrowUpRight size={14} />
								</span>
							</Link>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
