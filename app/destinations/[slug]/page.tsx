import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Star, MapPin } from 'lucide-react';
import { getDestinationBySlug } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';
import { DestinationDescriptionToggle } from '@/components/destination-description-toggle';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const dest = await getDestinationBySlug(slug);
	if (!dest) {
		return { title: 'Destination Not Found' };
	}
	return {
		title: `${dest.name} — Private Driver & Travel Guide`,
		description: dest.shortDescription,
	};
}

export default async function DestinationDetailPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const dest = await getDestinationBySlug(slug);

	if (!dest) {
		notFound();
	}

	const galleryImages = [
		dest.gallery[0] || getDestinationVisualUrl(dest.slug, dest.heroImageUrl, 0),
		dest.gallery[1] || getDestinationVisualUrl(dest.slug, null, 1),
		dest.gallery[2] || getDestinationVisualUrl(dest.slug, null, 2),
	];

	return (
		<>
			{/* Destination Detail Hero */}
			<section className="lr-hero-wrap">
				<div className="lr-container">
					<div className="lr-hero-card" style={{ minHeight: 460 }}>
						<img
							src={getDestinationVisualUrl(dest.slug, dest.heroImageUrl)}
							alt={dest.name}
							className="lr-hero-bg"
						/>
						<div className="lr-hero-overlay" />

						<div style={{ position: 'relative', zIndex: 2, marginBottom: 'auto' }}>
							<Link href="/destinations" className="lr-btn lr-btn-outline-light">
								<ArrowLeft size={16} />
								<span>All Destinations</span>
							</Link>
						</div>

						<div className="lr-hero-content" style={{ marginTop: 32 }}>
							<div className="lr-hero-pill">
								<span className="lr-hero-pill-dot" />
								<span>{dest.kicker}</span>
								<span>·</span>
								<Star size={12} fill="#f59e0b" color="#f59e0b" />
								<span>{dest.rating.toFixed(1)}</span>
							</div>
							<h1>{dest.name}</h1>
							<p>{dest.tagline}</p>
							<div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#e4e4e7' }}>
								<MapPin size={15} color="var(--accent)" />
								<span>{dest.district}</span>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Main Content + Sticky Sidebar */}
			<section className="lr-section" style={{ paddingTop: 24 }}>
				<div className="lr-container">
					<div className="lr-detail-layout">
						<div>
							{/* 3-Photo Gallery */}
							<div className="lr-gallery-3">
								{galleryImages.map((src, i) => (
									<img key={i} src={src} alt={`${dest.name} view ${i + 1}`} loading="lazy" />
								))}
							</div>

							{/* Description with Read More / Read Less */}
							<span className="lr-kicker">OVERVIEW</span>
							<h2 style={{ margin: '6px 0 14px', fontSize: 30 }}>Discover {dest.name}</h2>
							<DestinationDescriptionToggle
								shortDescription={dest.shortDescription}
								fullDescription={dest.fullDescription}
							/>

							{/* 3-Column Activities to Do */}
							{dest.activities.length > 0 && (
								<div style={{ marginBottom: 40 }}>
									<span className="lr-kicker">EXPERIENCES</span>
									<h3 style={{ margin: '6px 0 16px', fontSize: 24 }}>Activities to Do</h3>
									<div className="lr-activities-grid">
										{dest.activities.map((act, i) => (
											<div key={i} className="lr-activity-item">
												<small>{act.category}</small>
												<strong>{act.title}</strong>
											</div>
										))}
									</div>
								</div>
							)}

							{/* Destination Information Facts Grid */}
							<div>
								<span className="lr-kicker">TRAVEL PLANNING</span>
								<h3 style={{ margin: '6px 0 16px', fontSize: 24 }}>Destination Information</h3>
								<div className="lr-facts-grid">
									<div className="lr-fact-box">
										<span>From Airport (CMB)</span>
										<strong>{dest.facts.fromAirport}</strong>
									</div>
									<div className="lr-fact-box">
										<span>From Colombo</span>
										<strong>{dest.facts.fromColombo}</strong>
									</div>
									<div className="lr-fact-box">
										<span>Weather</span>
										<strong>{dest.facts.weather}</strong>
									</div>
									<div className="lr-fact-box">
										<span>Best Time to Visit</span>
										<strong>{dest.facts.bestTime}</strong>
									</div>
									<div className="lr-fact-box">
										<span>Elevation</span>
										<strong>{dest.facts.elevation}</strong>
									</div>
									<div className="lr-fact-box">
										<span>Distance from CMB</span>
										<strong>{dest.sidebarMeta.distanceFromCmb}</strong>
									</div>
								</div>
							</div>
						</div>

						{/* Sticky Details Sidebar */}
						<aside className="lr-sticky-sidebar">
							<span className="lr-kicker">RIDE DETAILS</span>
							<h3 style={{ margin: '8px 0 4px', fontSize: 24 }}>Travel to {dest.name}</h3>
							<p style={{ margin: 0, fontSize: 13.5, color: '#a1a1aa' }}>
								Private door-to-door ride with flexible sightseeing stops along the route.
							</p>

							<div className="lr-sidebar-list">
								<div className="lr-sidebar-row">
									<span>Popular Route</span>
									<strong>{dest.sidebarMeta.popularRoute}</strong>
								</div>
								<div className="lr-sidebar-row">
									<span>Suggested Duration</span>
									<strong>{dest.sidebarMeta.suggestedDuration}</strong>
								</div>
								<div className="lr-sidebar-row">
									<span>Recommended Vehicle</span>
									<strong>{dest.sidebarMeta.recommendedVehicle}</strong>
								</div>
								<div className="lr-sidebar-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
									<span>Distance from Airport</span>
									<strong>{dest.sidebarMeta.distanceFromCmb}</strong>
								</div>
							</div>

							<Link
								href={`/booking?destination=${encodeURIComponent(dest.slug)}`}
								className="lr-btn lr-btn-accent"
								style={{ width: '100%' }}
							>
								<span>Plan a Ride to {dest.name}</span>
								<ArrowUpRight size={16} />
							</Link>
						</aside>
					</div>
				</div>
			</section>
		</>
	);
}
