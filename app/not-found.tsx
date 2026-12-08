import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
	return (
		<section className="lr-section">
			<div className="lr-container">
				<div className="lr-page-hero-card" style={{ textAlign: 'center' }}>
					<span className="lr-kicker">404 · PAGE NOT FOUND</span>
					<h1 style={{ margin: '12px auto 14px' }}>This road doesn&apos;t exist yet.</h1>
					<p style={{ margin: '0 auto 28px' }}>
						Let&apos;s get you back on route to explore Sri Lanka&apos;s top destinations and
						private vehicles.
					</p>
					<Link href="/" className="lr-btn lr-btn-accent">
						<ArrowLeft size={16} />
						<span>Return Home</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
