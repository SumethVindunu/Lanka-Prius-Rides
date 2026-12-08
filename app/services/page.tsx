import type { Metadata } from 'next';
import Link from 'next/link';
import {
	Plane,
	Sun,
	Map as MapIcon,
	Compass,
	Building2,
	Trees,
	Car,
	Sparkles,
	ArrowUpRight,
} from 'lucide-react';
import { getSiteSettings } from '@/lib/site-settings';
import { getPublishedServices, getPublishedTours } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';
import { PopularRoutesCarousel } from '@/components/popular-routes-carousel';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
	title: 'Our Services',
	description:
		'Airport transfers, private day trips, custom multi-day journeys, and safari rides across Sri Lanka.',
};

const SERVICE_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
	plane: Plane,
	sun: Sun,
	map: MapIcon,
	compass: Compass,
	building: Building2,
	trees: Trees,
	car: Car,
	sparkles: Sparkles,
};

export default async function ServicesPage() {
	const [site, services, tours] = await Promise.all([
		getSiteSettings(),
		getPublishedServices(),
		getPublishedTours(),
	]);

	const about = site.aboutContent;
	const previewPhotos = [
		about.storyImages[0] || getDestinationVisualUrl('ella', null, 0),
		about.storyImages[1] || getDestinationVisualUrl('galle', null, 1),
		about.storyImages[2] || getDestinationVisualUrl('sigiriya', null, 2),
		about.storyImages[3] || getDestinationVisualUrl('mirissa', null, 0),
	];

	return (
		<>
			{/* Services Hero */}
			<section className="lr-page-hero">
				<div className="lr-container">
					<div className="lr-page-hero-card">
						<span className="lr-kicker">TAILORED PRIVATE TRANSPORT</span>
						<h1>Every Sri Lanka journey, handled door to door.</h1>
						<p>
							From midnight arrivals at Bandaranaike International Airport (CMB) to two-week round
							island tours with your own English-speaking driver.
						</p>
					</div>
				</div>
			</section>

			{/* 2-Column Our Services Grid */}
			<section className="lr-section" style={{ paddingTop: 20 }}>
				<div className="lr-container">
					<div className="lr-services-grid">
						{services.map((service) => {
							const IconComp = SERVICE_ICONS[service.icon] || Compass;
							return (
								<article
									key={service.slug}
									className={`lr-service-card ${service.isHighlighted ? 'is-highlighted' : ''}`}
								>
									<div className="lr-service-icon">
										<IconComp size={22} />
									</div>
									<div>
										<h3>{service.title}</h3>
									</div>
									<p>{service.summary}</p>
									<div style={{ marginTop: 'auto', paddingTop: 8 }}>
										<Link
											href="/booking"
											style={{
												display: 'inline-flex',
												alignItems: 'center',
												gap: 6,
												fontWeight: 700,
												fontSize: 13.5,
											}}
										>
											<span>Plan this service</span>
											<ArrowUpRight size={15} />
										</Link>
									</div>
								</article>
							);
						})}
					</div>
				</div>
			</section>

			{/* Popular Routes & Stops Carousel */}
			<section className="lr-section lr-section-cream">
				<div className="lr-container">
					<PopularRoutesCarousel tours={tours} />
				</div>
			</section>

			{/* About Preview Block */}
			<section className="lr-section">
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">REAL SRI LANKAN HOSPITALITY</span>
							<h2>{about.hospitalityTitle}</h2>
							<p>{about.hospitalityBody}</p>
						</div>
						<Link href="/about" className="lr-btn lr-btn-outline">
							<span>Read our story</span>
							<ArrowUpRight size={15} />
						</Link>
					</div>

					<div className="lr-photo-grid-4">
						{previewPhotos.map((src, i) => (
							<div key={i} className="lr-photo-tile">
								<img src={src} alt={`${site.appName} highlight ${i + 1}`} loading="lazy" />
							</div>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
