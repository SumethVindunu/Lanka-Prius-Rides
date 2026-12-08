'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import type { SiteSettingsData } from '@/lib/site-settings';

interface SiteHeaderProps {
	site: SiteSettingsData;
}

const NAV_LINKS = [
	{ href: '/', label: 'Home' },
	{ href: '/services', label: 'Our Services' },
	{ href: '/destinations', label: 'Destinations' },
	{ href: '/about', label: 'About Us' },
];

export function SiteHeader({ site }: SiteHeaderProps) {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);

	function isActive(href: string) {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(`${href}/`);
	}

	const initials = site.shortName
		.split(/\s+/)
		.map((w) => w[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();

	return (
		<header className="lr-header-wrap">
			<div className="lr-container">
				<div className="lr-header-inner">
					<Link href="/" className="lr-brand" onClick={() => setOpen(false)}>
						{site.logoLightUrl ? (
							<img src={site.logoLightUrl} alt={site.appName} className="lr-brand-logo" />
						) : (
							<>
								<span className="lr-brand-mark">
									{initials[0]}
									<span>{initials[1] || 'R'}</span>
								</span>
								<span className="lr-brand-name">{site.shortName}</span>
							</>
						)}
					</Link>

					<nav className="lr-nav-pill" aria-label="Primary navigation">
						{NAV_LINKS.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className={`lr-nav-item ${isActive(link.href) ? 'is-active' : ''}`}
							>
								{link.label}
							</Link>
						))}
					</nav>

					<div className="lr-header-ctas">
						<Link href="/booking#contact-info" className="lr-btn lr-btn-outline">
							Contact us
						</Link>
						<Link href="/booking" className="lr-btn lr-btn-accent">
							<span>Plan a ride</span>
							<ArrowUpRight size={15} />
						</Link>
					</div>

					<button
						type="button"
						className="lr-mobile-toggle"
						aria-label="Toggle navigation menu"
						onClick={() => setOpen((v) => !v)}
					>
						{open ? <X size={20} /> : <Menu size={20} />}
					</button>
				</div>

				{open && (
					<div className="lr-mobile-drawer">
						{NAV_LINKS.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								onClick={() => setOpen(false)}
								className={isActive(link.href) ? 'is-active' : ''}
							>
								{link.label}
							</Link>
						))}
						<div className="lr-mobile-drawer-ctas">
							<Link
								href="/booking#contact-info"
								onClick={() => setOpen(false)}
								className="lr-btn lr-btn-outline-light"
							>
								Contact us
							</Link>
							<Link
								href="/booking"
								onClick={() => setOpen(false)}
								className="lr-btn lr-btn-accent"
							>
								Plan a ride
							</Link>
						</div>
					</div>
				)}
			</div>
		</header>
	);
}
