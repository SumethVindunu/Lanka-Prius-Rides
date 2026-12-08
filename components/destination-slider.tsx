'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Star, ArrowUpRight } from 'lucide-react';
import type { DestinationRecord } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';

interface DestinationSliderProps {
	destinations: DestinationRecord[];
}

export function DestinationSlider({ destinations }: DestinationSliderProps) {
	const slides = destinations.filter((d) => d.featured).length > 0
		? destinations.filter((d) => d.featured)
		: destinations;

	const [idx, setIdx] = useState(0);
	if (slides.length === 0) return null;

	const current = slides[idx % slides.length];

	return (
		<div className="lr-hero-card" style={{ minHeight: 500 }}>
			<img
				src={getDestinationVisualUrl(current.slug, current.heroImageUrl)}
				alt={current.name}
				className="lr-hero-bg"
			/>
			<div className="lr-hero-overlay" />

			<div className="lr-hero-content">
				<div className="lr-hero-pill">
					<span className="lr-hero-pill-dot" />
					<span>{current.kicker}</span>
					<span>·</span>
					<Star size={12} fill="#f59e0b" color="#f59e0b" />
					<span>{current.rating.toFixed(1)}</span>
				</div>
				<h1>{current.name}</h1>
				<p>{current.shortDescription}</p>
				<div className="lr-hero-actions">
					<Link
						href={`/destinations/${encodeURIComponent(current.slug)}`}
						className="lr-btn lr-btn-accent"
					>
						<span>Explore {current.name}</span>
						<ArrowUpRight size={16} />
					</Link>
					<Link
						href={`/booking?destination=${encodeURIComponent(current.slug)}`}
						className="lr-btn lr-btn-outline-light"
					>
						Plan a ride here
					</Link>
				</div>
			</div>

			<div
				className="lr-hero-badges"
				style={{ justifyContent: 'space-between', alignItems: 'center' }}
			>
				<span>
					{String((idx % slides.length) + 1).padStart(2, '0')} /{' '}
					{String(slides.length).padStart(2, '0')} · {current.district}
				</span>

				<div className="lr-carousel-controls">
					<button
						type="button"
						onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
						className="lr-btn lr-btn-outline-light"
						style={{ padding: '9px 16px' }}
					>
						<ChevronLeft size={16} /> Previous
					</button>
					<button
						type="button"
						onClick={() => setIdx((i) => (i + 1) % slides.length)}
						className="lr-btn lr-btn-outline-light"
						style={{ padding: '9px 16px' }}
					>
						Next <ChevronRight size={16} />
					</button>
				</div>
			</div>
		</div>
	);
}
