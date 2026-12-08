import { getAllVehiclesAdmin } from '@/lib/transport-data';
import { VehiclesManager } from '@/components/admin/vehicles-manager';

export const dynamic = 'force-dynamic';

export default async function AdminVehiclesPage() {
	const vehicles = await getAllVehiclesAdmin();

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">FLEET MANAGEMENT</span>
					<h1>Vehicles &amp; Per-Km Rates</h1>
					<p>Add or update vehicles shown on the Home page fleet grid and Booking form.</p>
				</div>
			</div>
			<VehiclesManager initialVehicles={vehicles} />
		</div>
	);
}
