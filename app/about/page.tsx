import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-settings';
import { getPublishedFaqs } from '@/lib/transport-data';
import { getDestinationVisualUrl } from '@/lib/visuals';
import { FaqAccordion } from '@/components/faq-accordion';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
	title: 'About Us & FAQs',
	description:
		'Meet the Sri Lankan drivers behind our private rides and explore answers to common booking questions.',
};

export default async function AboutPage() {
	const [site, faqs] = await Promise.all([getSiteSettings(), getPublishedFaqs()]);
	const about = site.aboutContent;

	const storyPhotos = [
		about.storyImages[0] || getDestinationVisualUrl('ella', null, 0),
		about.storyImages[1] || getDestinationVisualUrl('kandy', null, 1),
		about.storyImages[2] || getDestinationVisualUrl('galle', null, 2),
		about.storyImages[3] || getDestinationVisualUrl('sigiriya', null, 0),
	];

	const visionPhotos = [
		about.visionImages[0] || getDestinationVisualUrl('mirissa', null, 1),
		about.visionImages[1] || getDestinationVisualUrl('nuwara-eliya', null, 0),
		about.visionImages[2] || getDestinationVisualUrl('yala-national-park', null, 2),
	];

	return (
		<>
			{/* Dark Rounded Hero Card with Back to Home */}
			<section className="lr-page-hero">
				<div className="lr-container">
					<div className="lr-page-hero-card">
						<div style={{ marginBottom: 24 }}>
							<Link href="/" className="lr-btn lr-btn-outline-light" style={{ padding: '9px 18px' }}>
								<ArrowLeft size={15} />
								<span>Back to Home</span>
							</Link>
						</div>
						<span className="lr-kicker">{about.heroKicker}</span>
						<h1>{about.heroHeadline}</h1>
						<p>{about.storyIntro}</p>
					</div>
				</div>
			</section>

			{/* About Story + 4-Photo Grid */}
			<section className="lr-section" style={{ paddingTop: 24 }}>
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">OUR STORY</span>
							<h2>{about.storyTitle}</h2>
							<p>{about.hospitalityBody}</p>
						</div>
					</div>

					<div className="lr-photo-grid-4">
						{storyPhotos.map((src, i) => (
							<div key={i} className="lr-photo-tile">
								<img src={src} alt={`${site.appName} story ${i + 1}`} loading="lazy" />
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Our Vision + 3-Photo Grid */}
			<section className="lr-section lr-section-cream">
				<div className="lr-container">
					<div
						style={{
							display: 'grid',
							gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
							gap: 28,
							marginBottom: 36,
						}}
					>
						<div>
							<span className="lr-kicker">{about.visionKicker}</span>
							<h2 style={{ margin: '8px 0 0', fontSize: 'clamp(28px, 3.4vw, 40px)', lineHeight: 1.12 }}>
								{about.visionTitle}
							</h2>
						</div>
						<div style={{ color: 'var(--ink-muted)', fontSize: 15.5, lineHeight: 1.7 }}>
							<p style={{ marginTop: 0 }}>{about.visionParagraph1}</p>
							<p style={{ marginBottom: 0 }}>{about.visionParagraph2}</p>
						</div>
					</div>

					<div className="lr-photo-grid-3">
						{visionPhotos.map((src, i) => (
							<div key={i} className="lr-photo-tile">
								<img src={src} alt={`${site.appName} vision ${i + 1}`} loading="lazy" />
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Single-Open Interactive FAQ Accordion */}
			<section className="lr-section">
				<div className="lr-container">
					<div className="lr-section-head">
						<div>
							<span className="lr-kicker">COMMON QUESTIONS</span>
							<h2>Frequently asked questions</h2>
							<p>Everything you need to know before reserving your private driver in Sri Lanka.</p>
						</div>
					</div>

					<FaqAccordion faqs={faqs} />
				</div>
			</section>
		</>
	);
}
