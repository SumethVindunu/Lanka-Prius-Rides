'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import type { TourPackageRecord } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';

interface TourCarouselProps {
	tours: TourPackageRecord[];
}

export function TourCarousel({ tours }: TourCarouselProps) {
	const [index, setIndex] = useState(0);
	if (tours.length === 0) return null;

	const current = tours[index % tours.length];
	const formattedIndex = String((index % tours.length) + 1).padStart(2, '0');
	const formattedTotal = String(tours.length).padStart(2, '0');

	return (
		<div>
			<div className="lr-section-head">
				<div>
					<span className="lr-kicker">SIGNATURE ITINERARIES</span>
					<h2>Top Sri Lanka tours</h2>
					<p>Handpicked private driver routes ready to book or customize around your dates.</p>
				</div>
				<div className="lr-carousel-controls">
					<button
						type="button"
						onClick={() => setIndex((i) => (i - 1 + tours.length) % tours.length)}
						className="lr-circle-btn"
						aria-label="Previous tour"
					>
						<ChevronLeft size={18} />
					</button>
					<button
						type="button"
						onClick={() => setIndex((i) => (i + 1) % tours.length)}
						className="lr-circle-btn"
						aria-label="Next tour"
					>
						<ChevronRight size={18} />
					</button>
				</div>
			</div>

			<div className="lr-tour-stage">
				<div className="lr-tour-media">
					<img
						src={getDestinationVisualUrl(current.destinationSlug || current.slug, current.imageUrl)}
						alt={current.title}
					/>
				</div>

				<div className="lr-tour-body">
					<div>
						<div className="lr-tour-counter">
							{formattedIndex} / {formattedTotal}
						</div>
						<h3>{current.title}</h3>
						<div className="lr-tour-meta-pills">
							<span className="lr-tour-pill">{current.routeLabel}</span>
							<span className="lr-tour-pill">{current.vehicleLabel}</span>
							<span className="lr-tour-pill">{current.duration}</span>
							{current.priceLabel && <span className="lr-tour-pill">{current.priceLabel}</span>}
						</div>
						<p style={{ color: '#d4d4d8', lineHeight: 1.65, fontSize: 15.5 }}>{current.summary}</p>
					</div>

					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
						<Link
							href={`/booking?tour=${encodeURIComponent(current.slug)}`}
							className="lr-btn lr-btn-accent"
						>
							<span>Book Now</span>
							<ArrowUpRight size={16} />
						</Link>
						{current.destinationSlug && (
							<Link
								href={`/destinations/${encodeURIComponent(current.destinationSlug)}`}
								className="lr-btn lr-btn-outline-light"
							>
								View Destination
							</Link>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
