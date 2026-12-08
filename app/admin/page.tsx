import Link from 'next/link';
import {
	Car,
	Compass,
	MapPin,
	Route,
	HelpCircle,
	CalendarCheck,
	Database,
	Sliders,
	ArrowUpRight,
	Image as ImageIcon,
} from 'lucide-react';
import { getAdminDashboardStats } from '@/lib/transport-data';
import { getSiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
	const [stats, site] = await Promise.all([getAdminDashboardStats(), getSiteSettings()]);

	const statCards = [
		{
			label: 'Booking Requests',
			value: stats.bookingsTotal,
			sub: stats.bookingsNew > 0 ? `${stats.bookingsNew} new awaiting response` : 'All caught up',
			href: '/admin/bookings',
			icon: CalendarCheck,
			highlight: stats.bookingsNew > 0,
		},
		{
			label: 'Fleet / Vehicles',
			value: stats.vehiclesCount,
			sub: 'LKR/km rates & capacity',
			href: '/admin/vehicles',
			icon: Car,
		},
		{
			label: 'Destinations',
			value: stats.destinationsCount,
			sub: 'Bento grid & detail pages',
			href: '/admin/destinations',
			icon: MapPin,
		},
		{
			label: 'Services',
			value: stats.servicesCount,
			sub: 'Transfers & custom tours',
			href: '/admin/services',
			icon: Compass,
		},
		{
			label: 'Top Tours',
			value: stats.toursCount,
			sub: 'Carousel & pre-footer routes',
			href: '/admin/tours',
			icon: Route,
		},
		{
			label: 'FAQ Items',
			value: stats.faqsCount,
			sub: 'About page accordion',
			href: '/admin/faqs',
			icon: HelpCircle,
		},
		{
			label: 'Media Assets',
			value: stats.mediaCount,
			sub: 'Uploaded photos & logos',
			href: '/admin/media',
			icon: ImageIcon,
		},
		{
			label: 'Brand & Settings',
			value: site.shortName,
			sub: `Accent ${site.accentColor}`,
			href: '/admin/settings',
			icon: Sliders,
		},
	];

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">DASHBOARD OVERVIEW</span>
					<h1>Welcome to {site.appName} CMS</h1>
					<p>Manage your white-label brand identity, fleet rates, island destinations, and ride bookings.</p>
				</div>

				<div
					className={`adm-db-pill ${
						stats.dbConnected
							? 'is-connected'
							: stats.dbConfigured
								? 'is-error'
								: 'is-fallback'
					}`}
				>
					<Database size={15} />
					<span>
						Neon DB:{' '}
						<strong>
							{stats.dbConnected
								? 'Connected'
								: stats.dbConfigured
									? 'Unreachable'
									: 'Not Configured (Fallback)'}
						</strong>
					</span>
				</div>
			</div>

			<div className="adm-stats-grid">
				{statCards.map((card) => {
					const Icon = card.icon;
					return (
						<Link
							key={card.href}
							href={card.href}
							className={`adm-stat-card ${card.highlight ? 'is-highlighted' : ''}`}
						>
							<div className="adm-stat-top">
								<span className="adm-stat-icon">
									<Icon size={18} />
								</span>
								<ArrowUpRight size={16} className="adm-stat-arrow" />
							</div>
							<div className="adm-stat-value">{card.value}</div>
							<div className="adm-stat-label">{card.label}</div>
							<div className="adm-stat-sub">{card.sub}</div>
						</Link>
					);
				})}
			</div>

			<div className="adm-card">
				<div className="adm-card-head">
					<div>
						<h2>Recent Ride Booking Requests</h2>
						<p>Latest inquiries submitted from the public booking form.</p>
					</div>
					<Link href="/admin/bookings" className="adm-btn adm-btn-secondary adm-btn-sm">
						View All Bookings
					</Link>
				</div>

				<div className="adm-table-wrap">
					<table className="adm-table">
						<thead>
							<tr>
								<th>Traveler</th>
								<th>Route</th>
								<th>Vehicle</th>
								<th>Travel Date</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody>
							{stats.recentBookings.map((b) => (
								<tr key={b.id}>
									<td>
										<strong>{b.customerName}</strong>
									</td>
									<td>
										{b.pickupLocation} → {b.dropoffLocation}
									</td>
									<td>{b.vehicleLabel}</td>
									<td>{new Date(b.startDate).toLocaleDateString('en-GB')}</td>
									<td>
										<span className={`adm-pill adm-status-${b.status.toLowerCase()}`}>
											{b.status}
										</span>
									</td>
								</tr>
							))}
							{stats.recentBookings.length === 0 && (
								<tr>
									<td colSpan={5} className="adm-empty-cell">
										No booking requests yet. Submit a test trip on <code>/booking</code> to see it
										appear here.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
