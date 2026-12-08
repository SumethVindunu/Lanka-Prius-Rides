'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, Search, ArrowUpRight } from 'lucide-react';
import type { DestinationRecord } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';

interface DestinationsCatalogProps {
	destinations: DestinationRecord[];
}

export function DestinationsCatalog({ destinations }: DestinationsCatalogProps) {
	const [query, setQuery] = useState('');
	const [showAll, setShowAll] = useState(false);

	const filtered = destinations.filter((d) => {
		const q = query.trim().toLowerCase();
		if (!q) return true;
		return (
			d.name.toLowerCase().includes(q) ||
			d.district.toLowerCase().includes(q) ||
			d.kicker.toLowerCase().includes(q) ||
			d.tagline.toLowerCase().includes(q)
		);
	});

	const visible = showAll || query.trim() ? filtered : filtered.slice(0, 6);

	return (
		<div>
			<div className="lr-section-head">
				<div>
					<span className="lr-kicker">ALL DESTINATIONS</span>
					<h2>Where would you like to travel?</h2>
					<p>Browse Sri Lanka&apos;s hill country towns, ancient capitals, national parks, and bays.</p>
				</div>

				<div style={{ position: 'relative', minWidth: 270 }}>
					<Search
						size={16}
						style={{
							position: 'absolute',
							left: 14,
							top: '50%',
							transform: 'translateY(-50%)',
							color: 'var(--ink-soft)',
						}}
					/>
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Filter by town or region..."
						className="lr-input"
						style={{ paddingLeft: 38, borderRadius: 'var(--radius-pill)' }}
					/>
				</div>
			</div>

			<div className="lr-dest-grid">
				{visible.map((dest) => (
					<Link
						key={dest.slug}
						href={`/destinations/${encodeURIComponent(dest.slug)}`}
						className="lr-dest-card"
					>
						<div className="lr-dest-card-media">
							<img
								src={getDestinationVisualUrl(dest.slug, dest.heroImageUrl)}
								alt={dest.name}
								loading="lazy"
							/>
							<div className="lr-vehicle-badges">
								<span className="lr-badge-dark">{dest.kicker}</span>
								<span className="lr-badge-rating">
									<Star size={12} fill="#f59e0b" color="#f59e0b" />
									{dest.rating.toFixed(1)}
								</span>
							</div>
						</div>
						<div className="lr-dest-card-body">
							<small style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>{dest.district}</small>
							<h3>{dest.name}</h3>
							<p>{dest.shortDescription}</p>
							<div
								style={{
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									paddingTop: 12,
									borderTop: '1px solid var(--border)',
									fontSize: 13.5,
									fontWeight: 600,
								}}
							>
								<span>{dest.facts.fromColombo} from Colombo</span>
								<span style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
									Explore <ArrowUpRight size={15} />
								</span>
							</div>
						</div>
					</Link>
				))}
			</div>

			{!query.trim() && filtered.length > 6 && (
				<div style={{ marginTop: 32, textAlign: 'center' }}>
					<button
						type="button"
						onClick={() => setShowAll((v) => !v)}
						className="lr-btn lr-btn-outline"
					>
						{showAll ? 'Show Less' : `Show More Destinations (${filtered.length - 6} more)`}
					</button>
				</div>
			)}
		</div>
	);
}
