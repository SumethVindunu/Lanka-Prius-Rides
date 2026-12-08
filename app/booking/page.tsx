import type { Metadata } from 'next';
import { Phone, Clock, Mail, MapPin } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-settings';
import {
	getPublishedDestinations,
	getPublishedTours,
	getPublishedVehicles,
} from '@/lib/transport-data';
import { BookingForm } from '@/components/booking-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
	title: 'Plan & Book Your Ride',
	description:
		'Book a private airport transfer or custom Sri Lanka tour with an experienced local driver.',
};

export default async function BookingPage({
	searchParams,
}: {
	searchParams: Promise<{ vehicle?: string; destination?: string; tour?: string }>;
}) {
	const [sp, site, vehicles, destinations, tours] = await Promise.all([
		searchParams,
		getSiteSettings(),
		getPublishedVehicles(),
		getPublishedDestinations(),
		getPublishedTours(),
	]);

	let initialVehicleSlug = sp.vehicle || '';
	let initialPickup = 'Bandaranaike International Airport (CMB)';
	let initialDropoff = '';
	let initialNote = '';
	let contextBanner: string | null = null;

	if (sp.tour) {
		const matchedTour = tours.find((t) => t.slug === sp.tour);
		if (matchedTour) {
			const parts = matchedTour.routeLabel.split('→').map((s) => s.trim());
			if (parts.length >= 2) {
				initialPickup = parts[0];
				initialDropoff = parts.slice(1).join(' → ');
			} else {
				initialDropoff = matchedTour.title;
			}
			const lowerVeh = matchedTour.vehicleLabel.toLowerCase();
			const vehMatch = vehicles.find(
				(v) => lowerVeh.includes(v.slug) || lowerVeh.includes(v.name.toLowerCase())
			);
			if (vehMatch && !initialVehicleSlug) {
				initialVehicleSlug = vehMatch.slug;
			}
			initialNote = `Interested in "${matchedTour.title}" (${matchedTour.duration}).`;
			contextBanner = `${matchedTour.title} (${matchedTour.routeLabel} · ${matchedTour.duration})`;
		}
	}

	if (sp.destination) {
		const matchedDest = destinations.find((d) => d.slug === sp.destination);
		if (matchedDest) {
			initialDropoff = matchedDest.name;
			contextBanner = `Private ride to ${matchedDest.name} (${matchedDest.district})`;
		}
	}

	if (sp.vehicle && !contextBanner) {
		const matchedVeh = vehicles.find((v) => v.slug === sp.vehicle);
		if (matchedVeh) {
			contextBanner = `${matchedVeh.name} — ${matchedVeh.subtitle} (${matchedVeh.currency} ${matchedVeh.ratePerKm}/km)`;
		}
	}

	const waDigits = site.whatsappNumber ? site.whatsappNumber.replace(/[^0-9]/g, '') : '';

	return (
		<>
			{/* Booking Hero */}
			<section className="lr-page-hero">
				<div className="lr-container">
					<div className="lr-page-hero-card">
						<span className="lr-kicker">RESERVE YOUR PRIVATE DRIVER</span>
						<h1>Let&apos;s plan your ride across Sri Lanka.</h1>
						<p>
							Select your pickup and drop-off points on our Sri Lanka map, pick your preferred
							vehicle, and receive a fast all-inclusive quote.
						</p>
					</div>
				</div>
			</section>

			{/* 2-Column Booking Form */}
			<section className="lr-section" style={{ paddingTop: 12 }}>
				<div className="lr-container">
					<BookingForm
						vehicles={vehicles}
						initialVehicleSlug={initialVehicleSlug}
						initialPickup={initialPickup}
						initialDropoff={initialDropoff}
						initialNote={initialNote}
						contextBanner={contextBanner}
						whatsappNumber={site.whatsappNumber}
					/>
				</div>
			</section>

			{/* 3-Column Contact Info (#contact-info) */}
			<section id="contact-info" className="lr-section lr-section-cream">
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">DIRECT ASSISTANCE</span>
							<h2>Prefer to speak with a coordinator?</h2>
							<p>Reach our Sri Lanka dispatch and travel planning team anytime.</p>
						</div>
					</div>

					<div className="lr-contact-grid-3">
						<div className="lr-contact-card">
							<div className="lr-service-icon">
								<Phone size={20} />
							</div>
							<h3>Call &amp; WhatsApp</h3>
							<p>
								<a href={`tel:${site.phonePrimary.replace(/\s+/g, '')}`}>
									<strong>{site.phonePrimary}</strong>
								</a>
							</p>
							{site.phoneSecondary && (
								<p>
									<a href={`tel:${site.phoneSecondary.replace(/\s+/g, '')}`}>
										{site.phoneSecondary}
									</a>
								</p>
							)}
							{waDigits && (
								<p style={{ marginTop: 10 }}>
									<a
										href={`https://wa.me/${waDigits}`}
										target="_blank"
										rel="noreferrer"
										style={{ color: 'var(--accent)', fontWeight: 700 }}
									>
										Message on WhatsApp →
									</a>
								</p>
							)}
						</div>

						<div className="lr-contact-card">
							<div className="lr-service-icon">
								<Clock size={20} />
							</div>
							<h3>Working Hours &amp; Base</h3>
							<p>
								<strong>{site.workingHours}</strong> Airport &amp; Tour Dispatch
							</p>
							<p>
								<MapPin size={14} style={{ display: 'inline', marginRight: 4 }} />
								{site.officeAddress}
							</p>
							{site.mapsUrl && (
								<p style={{ marginTop: 10 }}>
									<a
										href={site.mapsUrl}
										target="_blank"
										rel="noreferrer"
										style={{ color: 'var(--accent)', fontWeight: 700 }}
									>
										Open in Maps →
									</a>
								</p>
							)}
						</div>

						<div className="lr-contact-card">
							<div className="lr-service-icon">
								<Mail size={20} />
							</div>
							<h3>Write to Us</h3>
							<p>
								<a href={`mailto:${site.contactEmail}`}>
									<strong>{site.contactEmail}</strong>
								</a>
							</p>
							{site.bookingsEmail && (
								<p>
									<a href={`mailto:${site.bookingsEmail}`}>{site.bookingsEmail}</a>
								</p>
							)}
							<p style={{ marginTop: 10, fontSize: 13 }}>
								Typical quote response within 30–60 minutes.
							</p>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
