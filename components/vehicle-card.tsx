import Link from 'next/link';
import { Star, Users, Briefcase, ArrowUpRight } from 'lucide-react';
import type { VehicleRecord } from '@/lib/transport-data';
import { getVehicleVisualUrl } from '@/lib/visuals';

interface VehicleCardProps {
	vehicle: VehicleRecord;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
	const imgSrc = getVehicleVisualUrl(vehicle.category || vehicle.slug, vehicle.imageUrl);

	return (
		<article className="lr-vehicle-card">
			<div className="lr-vehicle-media">
				<img src={imgSrc} alt={vehicle.name} loading="lazy" />
				<div className="lr-vehicle-badges">
					<span className="lr-badge-dark">{vehicle.category}</span>
					<span className="lr-badge-rating">
						<Star size={13} fill="#f59e0b" color="#f59e0b" />
						{vehicle.rating.toFixed(1)} ({vehicle.reviewCount})
					</span>
				</div>
			</div>

			<div className="lr-vehicle-body">
				<div className="lr-vehicle-top">
					<div>
						<h3>{vehicle.name}</h3>
						<div className="lr-vehicle-subtitle">{vehicle.subtitle}</div>
					</div>
					<div className="lr-vehicle-price">
						<strong>
							{vehicle.currency} {vehicle.ratePerKm.toLocaleString()}
						</strong>
						<span>per km</span>
					</div>
				</div>

				<p className="lr-vehicle-desc">{vehicle.description}</p>

				<div className="lr-vehicle-specs">
					<span className="lr-chip">
						<Users size={13} /> Up to {vehicle.seats} Passengers
					</span>
					<span className="lr-chip">
						<Briefcase size={13} /> {vehicle.luggage} Bags
					</span>
					{vehicle.features.slice(0, 3).map((feat) => (
						<span key={feat} className="lr-chip">
							{feat}
						</span>
					))}
				</div>

				<div className="lr-vehicle-footer">
					<span style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
						Chauffeur &amp; A/C included
					</span>
					<Link
						href={`/booking?vehicle=${encodeURIComponent(vehicle.slug)}`}
						className="lr-btn lr-btn-dark"
						style={{ padding: '10px 18px', fontSize: 13 }}
					>
						<span>Book this vehicle</span>
						<ArrowUpRight size={15} />
					</Link>
				</div>
			</div>
		</article>
	);
}
