'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import type { TourPackageRecord } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';

interface PopularRoutesCarouselProps {
	tours: TourPackageRecord[];
}

export function PopularRoutesCarousel({ tours }: PopularRoutesCarouselProps) {
	const [startIdx, setStartIdx] = useState(0);

	if (tours.length === 0) return null;

	function prev() {
		setStartIdx((i) => (i - 1 + tours.length) % tours.length);
	}

	function next() {
		setStartIdx((i) => (i + 1) % tours.length);
	}

	const visible: TourPackageRecord[] = [];
	const count = Math.min(3, tours.length);
	for (let offset = 0; offset < count; offset++) {
		visible.push(tours[(startIdx + offset) % tours.length]);
	}

	return (
		<div>
			<div className="lr-section-head">
				<div>
					<span className="lr-kicker">CURATED ISLAND JOURNEYS</span>
					<h2>Popular routes &amp; stops</h2>
					<p>Favorite point-to-point transfers and multi-day loops across Sri Lanka.</p>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
					<div className="lr-carousel-controls">
						<button type="button" onClick={prev} className="lr-circle-btn" aria-label="Previous route">
							<ChevronLeft size={18} />
						</button>
						<button type="button" onClick={next} className="lr-circle-btn" aria-label="Next route">
							<ChevronRight size={18} />
						</button>
					</div>
					<Link href="/destinations" className="lr-btn lr-btn-dark">
						<span>View all destinations</span>
						<ArrowUpRight size={15} />
					</Link>
				</div>
			</div>

			<div className="lr-dest-grid">
				{visible.map((tour) => (
					<article key={tour.slug} className="lr-dest-card">
						<div className="lr-dest-card-media">
							<img
								src={getDestinationVisualUrl(tour.destinationSlug || tour.slug, tour.imageUrl)}
								alt={tour.title}
								loading="lazy"
							/>
						</div>
						<div className="lr-dest-card-body">
							<span className="lr-kicker">{tour.routeLabel}</span>
							<h3>{tour.title}</h3>
							<p>{tour.summary}</p>
							<div
								style={{
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									paddingTop: 14,
									borderTop: '1px solid var(--border)',
								}}
							>
								<span className="lr-chip">{tour.duration}</span>
								<Link
									href={`/booking?tour=${encodeURIComponent(tour.slug)}`}
									className="lr-btn lr-btn-accent"
									style={{ padding: '8px 16px', fontSize: 13 }}
								>
									Book Route
								</Link>
							</div>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}
