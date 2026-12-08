import type { Metadata } from 'next';
import { getPublishedDestinations, getPublishedTours } from '@/lib/transport-data';
import { DestinationSlider } from '@/components/destination-slider';
import { DestinationsCatalog } from '@/components/destinations-catalog';
import { TourCarousel } from '@/components/tour-carousel';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
	title: 'Destinations & Island Tours',
	description:
		'Explore Ella, Kandy, Galle, Mirissa, Sigiriya, Nuwara Eliya, Arugam Bay, and Yala with a private Sri Lankan driver.',
};

export default async function DestinationsPage() {
	const [destinations, tours] = await Promise.all([
		getPublishedDestinations(),
		getPublishedTours(),
	]);

	return (
		<>
			<section className="lr-hero-wrap">
				<div className="lr-container">
					<DestinationSlider destinations={destinations} />
				</div>
			</section>

			<section className="lr-section">
				<div className="lr-container">
					<DestinationsCatalog destinations={destinations} />
				</div>
			</section>

			<section className="lr-section lr-section-cream">
				<div className="lr-container">
					<TourCarousel tours={tours} />
				</div>
			</section>
		</>
	);
}
