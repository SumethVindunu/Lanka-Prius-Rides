import Link from 'next/link';
import { ArrowUpRight, Phone, Mail, MapPin } from 'lucide-react';
import type { SiteSettingsData } from '@/lib/site-settings';

interface SiteFooterProps {
	site: SiteSettingsData;
}

export function SiteFooter({ site }: SiteFooterProps) {
	const year = new Date().getFullYear();

	return (
		<footer className="lr-footer-wrap">
			<div className="lr-container">
				<div className="lr-footer-card">
					<div className="lr-footer-top">
						<div className="lr-footer-col">
							{site.logoDarkUrl || site.logoLightUrl ? (
								<img
									src={site.logoDarkUrl || site.logoLightUrl || ''}
									alt={site.appName}
									className="lr-brand-logo"
									style={{ marginBottom: 14 }}
								/>
							) : (
								<div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>
									{site.appName}
								</div>
							)}
							<p style={{ margin: '0 0 20px', color: '#a1a1aa', fontSize: 14.5, maxWidth: 320 }}>
								{site.tagline}. Private airport pickups, chauffeur-driven vehicles, and tailored
								Sri Lanka tours.
							</p>
							<Link href="/booking" className="lr-btn lr-btn-accent">
								<span>Plan a ride</span>
								<ArrowUpRight size={16} />
							</Link>
						</div>

						<div className="lr-footer-col">
							<h4>Explore</h4>
							<div className="lr-footer-links">
								<Link href="/">Home</Link>
								<Link href="/services">Our Services</Link>
								<Link href="/destinations">Destinations</Link>
								<Link href="/about">About Us &amp; FAQs</Link>
								<Link href="/booking">Book a Ride</Link>
							</div>
						</div>

						<div className="lr-footer-col">
							<h4>Top Stops</h4>
							<div className="lr-footer-links">
								<Link href="/destinations/ella">Ella Highlands</Link>
								<Link href="/destinations/kandy">Kandy Heritage</Link>
								<Link href="/destinations/galle">Galle Fort</Link>
								<Link href="/destinations/mirissa">Mirissa Coast</Link>
								<Link href="/destinations/sigiriya">Sigiriya Lion Rock</Link>
							</div>
						</div>

						<div className="lr-footer-col">
							<h4>Get in Touch</h4>
							<div className="lr-footer-links">
								<a href={`tel:${site.phonePrimary.replace(/\s+/g, '')}`}>
									<Phone size={14} style={{ display: 'inline', marginRight: 6 }} />
									{site.phonePrimary}
								</a>
								{site.phoneSecondary && (
									<a href={`tel:${site.phoneSecondary.replace(/\s+/g, '')}`}>
										<Phone size={14} style={{ display: 'inline', marginRight: 6 }} />
										{site.phoneSecondary}
									</a>
								)}
								<a href={`mailto:${site.contactEmail}`}>
									<Mail size={14} style={{ display: 'inline', marginRight: 6 }} />
									{site.contactEmail}
								</a>
								<span>
									<MapPin size={14} style={{ display: 'inline', marginRight: 6 }} />
									{site.officeAddress} ({site.workingHours})
								</span>
							</div>
						</div>
					</div>

					<div className="lr-footer-bottom">
						<div>
							© {year} {site.copyrightText}
						</div>
						<div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
							{site.instagramUrl && (
								<a href={site.instagramUrl} target="_blank" rel="noreferrer">
									Instagram
								</a>
							)}
							{site.facebookUrl && (
								<a href={site.facebookUrl} target="_blank" rel="noreferrer">
									Facebook
								</a>
							)}
							{site.linkedinUrl && (
								<a href={site.linkedinUrl} target="_blank" rel="noreferrer">
									LinkedIn
								</a>
							)}
							<Link href="/admin" style={{ opacity: 0.7 }}>
								Admin CMS
							</Link>
						</div>
					</div>
				</div>
			</div>
		</footer>
	);
}
