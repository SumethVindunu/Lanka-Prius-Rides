'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
	LayoutDashboard,
	Sliders,
	Car,
	UserCheck,
	Compass,
	MapPin,
	Route,
	HelpCircle,
	CalendarCheck,
	Image as ImageIcon,
	Users,
	ExternalLink,
	LogOut,
	Menu,
	X,
} from 'lucide-react';
import type { AdminSession } from '@/lib/admin-auth';

interface AdminWorkspaceShellProps {
	session: AdminSession;
	appName: string;
	shortName: string;
	logoUrl: string | null;
	newBookingsCount?: number;
	children: React.ReactNode;
}

export function AdminWorkspaceShell({
	session,
	appName,
	shortName,
	logoUrl,
	newBookingsCount = 0,
	children,
}: AdminWorkspaceShellProps) {
	const pathname = usePathname();
	const router = useRouter();
	const [mobileOpen, setMobileOpen] = useState(false);
	const [signingOut, setSigningOut] = useState(false);

	const navItems = [
		{ href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
		{
			href: '/admin/bookings',
			label: 'Bookings Inbox',
			icon: CalendarCheck,
			badge: newBookingsCount > 0 ? String(newBookingsCount) : undefined,
		},
		{ href: '/admin/settings', label: 'Brand & Settings', icon: Sliders },
		{ href: '/admin/vehicles', label: 'Fleet / Vehicles', icon: Car },
		{ href: '/admin/drivers', label: 'Drivers', icon: UserCheck },
		{ href: '/admin/services', label: 'Services', icon: Compass },
		{ href: '/admin/destinations', label: 'Destinations', icon: MapPin },
		{ href: '/admin/tours', label: 'Top Tours', icon: Route },
		{ href: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
		{ href: '/admin/media', label: 'Media Library', icon: ImageIcon },
		...(session.role === 'OWNER'
			? [{ href: '/admin/accounts', label: 'Admin Accounts', icon: Users }]
			: []),
	];

	function isActive(href: string, exact?: boolean) {
		if (exact) return pathname === href;
		return pathname === href || pathname.startsWith(`${href}/`);
	}

	async function handleSignOut() {
		setSigningOut(true);
		try {
			await fetch('/api/admin/session', { method: 'DELETE' });
			router.refresh();
		} finally {
			setSigningOut(false);
		}
	}

	return (
		<div className="adm-shell">
			<header className="adm-mobile-topbar">
				<div className="adm-mobile-brand">
					{logoUrl ? (
						<img src={logoUrl} alt={shortName} className="adm-sidebar-logo" />
					) : (
						<span className="adm-brand-mark-sm">{shortName.slice(0, 2).toUpperCase()}</span>
					)}
					<strong>{shortName} CMS</strong>
				</div>
				<button
					type="button"
					className="adm-icon-btn"
					aria-label="Toggle admin menu"
					onClick={() => setMobileOpen((v) => !v)}
				>
					{mobileOpen ? <X size={20} /> : <Menu size={20} />}
				</button>
			</header>

			<aside className={`adm-sidebar ${mobileOpen ? 'is-open' : ''}`}>
				<div className="adm-sidebar-brand">
					{logoUrl ? (
						<img src={logoUrl} alt={appName} className="adm-sidebar-logo" />
					) : (
						<div className="adm-brand-mark">{shortName.slice(0, 2).toUpperCase()}</div>
					)}
					<div className="adm-sidebar-brand-text">
						<strong>{appName}</strong>
						<span>CMS Control Center</span>
					</div>
				</div>

				<nav className="adm-nav" aria-label="Admin navigation">
					{navItems.map((item) => {
						const Icon = item.icon;
						const active = isActive(item.href, item.exact);
						return (
							<Link
								key={item.href}
								href={item.href}
								onClick={() => setMobileOpen(false)}
								className={`adm-nav-link ${active ? 'is-active' : ''}`}
							>
								<Icon size={17} />
								<span>{item.label}</span>
								{item.badge && <em className="adm-nav-badge">{item.badge}</em>}
							</Link>
						);
					})}
				</nav>

				<div className="adm-sidebar-footer">
					<a href="/" target="_blank" rel="noreferrer" className="adm-nav-link adm-nav-external">
						<ExternalLink size={16} />
						<span>View Live Website</span>
					</a>

					<div className="adm-user-box">
						<div className="adm-user-meta">
							<strong>{session.name}</strong>
							<span>
								{session.email} · <em>{session.role}</em>
							</span>
						</div>
						<button
							type="button"
							onClick={handleSignOut}
							disabled={signingOut}
							title="Sign out"
							className="adm-icon-btn"
						>
							<LogOut size={16} />
						</button>
					</div>
				</div>
			</aside>

			{mobileOpen && (
				<div className="adm-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />
			)}

			<main className="adm-main">{children}</main>
		</div>
	);
}
