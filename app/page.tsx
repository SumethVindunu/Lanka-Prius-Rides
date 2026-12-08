import Link from 'next/link';
import { ArrowUpRight, Star, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-settings';
import { getPublishedDestinations, getPublishedVehicles } from '@/lib/transport-data';
import { getDestinationVisualUrl, getHeroVisualUrl } from '@/lib/visuals';
import { VehicleCard } from '@/components/vehicle-card';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
	const [site, vehicles, destinations] = await Promise.all([
		getSiteSettings(),
		getPublishedVehicles(),
		getPublishedDestinations(),
	]);

	const hero = site.heroContent;
	const featuredVehicles = (vehicles.filter((v) => v.featured).length > 0
		? vehicles.filter((v) => v.featured)
		: vehicles
	).slice(0, 4);

	const bentoDestinations = (destinations.filter((d) => d.featured).length >= 5
		? destinations.filter((d) => d.featured)
		: destinations
	).slice(0, 5);

	return (
		<>
			{/* Rounded Full-Width Hero */}
			<section className="lr-hero-wrap">
				<div className="lr-container">
					<div className="lr-hero-card">
						<img
							src={getHeroVisualUrl(hero.heroImageUrl)}
							alt={site.appName}
							className="lr-hero-bg"
						/>
						<div className="lr-hero-overlay" />

						<div className="lr-hero-content">
							<div className="lr-hero-pill">
								<span className="lr-hero-pill-dot" />
								<span>{hero.kicker}</span>
							</div>
							<h1>{hero.headline}</h1>
							<p>{hero.subtext}</p>
							<div className="lr-hero-actions">
								<Link href={hero.primaryCtaHref || '/booking'} className="lr-btn lr-btn-accent">
									<span>{hero.primaryCtaLabel || 'Plan your ride'}</span>
									<ArrowUpRight size={17} />
								</Link>
								<Link
									href={hero.secondaryCtaHref || '/destinations'}
									className="lr-btn lr-btn-outline-light"
								>
									<span>{hero.secondaryCtaLabel || 'Explore destinations'}</span>
								</Link>
							</div>
						</div>

						<div className="lr-hero-badges">
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
								<Clock size={15} color="var(--accent)" />
								{site.workingHours} Airport &amp; Island Transfers
							</span>
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
								<ShieldCheck size={15} color="var(--accent)" />
								Experienced English-Speaking Local Drivers
							</span>
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
								<MapPin size={15} color="var(--accent)" />
								Custom Door-to-Door Sri Lanka Routes
							</span>
						</div>
					</div>
				</div>
			</section>

			{/* Fleet / Vehicles 2x2 Grid */}
			<section className="lr-section lr-section-cream">
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">OUR PRIVATE FLEET</span>
							<h2>Find your perfect ride</h2>
							<p>
								Clean, air-conditioned vehicles paired with trusted Sri Lankan drivers and
								transparent per-kilometer rates.
							</p>
						</div>
						<Link href="/booking" className="lr-btn lr-btn-outline">
							<span>Compare &amp; Book</span>
							<ArrowUpRight size={15} />
						</Link>
					</div>

					<div className="lr-vehicles-grid">
						{featuredVehicles.map((vehicle) => (
							<VehicleCard key={vehicle.slug} vehicle={vehicle} />
						))}
					</div>
				</div>
			</section>

			{/* Destinations 5-Card Bento Grid */}
			<section className="lr-section">
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">ISLAND HIGHLIGHTS</span>
							<h2>Explore Sri Lanka&apos;s top destinations</h2>
							<p>
								From misty Ceylon tea valleys and ancient rock fortresses to palm-lined surf bays
								along the south and east coasts.
							</p>
						</div>
						<Link href="/destinations" className="lr-btn lr-btn-dark">
							<span>View all destinations</span>
							<ArrowUpRight size={15} />
						</Link>
					</div>

					<div className="lr-bento-grid">
						{bentoDestinations.map((dest) => (
							<Link
								key={dest.slug}
								href={`/destinations/${encodeURIComponent(dest.slug)}`}
								className="lr-bento-card"
							>
								<img
									src={getDestinationVisualUrl(dest.slug, dest.heroImageUrl)}
									alt={dest.name}
									loading="lazy"
								/>
								<div className="lr-bento-shade" />
								<div className="lr-bento-top">
									<span className="lr-badge-dark">{dest.kicker}</span>
									<span className="lr-badge-rating">
										<Star size={12} fill="#f59e0b" color="#f59e0b" />
										{dest.rating.toFixed(1)}
									</span>
								</div>
								<div className="lr-bento-meta">
									<small style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
										{dest.district}
									</small>
									<h3>{dest.name}</h3>
									<p>{dest.tagline}</p>
								</div>
							</Link>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
