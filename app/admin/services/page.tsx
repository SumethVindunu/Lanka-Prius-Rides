import { getAllServicesAdmin } from '@/lib/transport-data';
import { ServicesManager } from '@/components/admin/services-manager';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
	const services = await getAllServicesAdmin();

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">TRANSPORT OFFERINGS</span>
					<h1>Our Services</h1>
					<p>Configure the service cards and signature accent highlight on the /services page.</p>
				</div>
			</div>
			<ServicesManager initialServices={services} />
		</div>
	);
}
