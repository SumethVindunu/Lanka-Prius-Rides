import { getAllToursAdmin } from '@/lib/transport-data';
import { ToursManager } from '@/components/admin/tours-manager';

export const dynamic = 'force-dynamic';

export default async function AdminToursPage() {
	const tours = await getAllToursAdmin();

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">CURATED ROUTES</span>
					<h1>Top Tours &amp; Popular Routes</h1>
					<p>Manage featured island itineraries, pre-footer route cards, and direct transfers.</p>
				</div>
			</div>
			<ToursManager initialTours={tours} />
		</div>
	);
}
