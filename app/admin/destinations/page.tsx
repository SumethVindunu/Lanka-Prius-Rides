import { getAllDestinationsAdmin } from '@/lib/transport-data';
import { DestinationsManager } from '@/components/admin/destinations-manager';

export const dynamic = 'force-dynamic';

export default async function AdminDestinationsPage() {
	const destinations = await getAllDestinationsAdmin();

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">ISLAND DESTINATIONS</span>
					<h1>Destinations &amp; Detail Pages</h1>
					<p>Manage galleries, activities, travel time facts, and home page bento highlights.</p>
				</div>
			</div>
			<DestinationsManager initialDestinations={destinations} />
		</div>
	);
}
