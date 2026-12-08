import { getAllFaqsAdmin } from '@/lib/transport-data';
import { FaqsManager } from '@/components/admin/faqs-manager';

export const dynamic = 'force-dynamic';

export default async function AdminFaqsPage() {
	const faqs = await getAllFaqsAdmin();

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">TRAVELER QUESTIONS</span>
					<h1>FAQ Accordion</h1>
					<p>Manage frequently asked questions shown on the About Us page.</p>
				</div>
			</div>
			<FaqsManager initialFaqs={faqs} />
		</div>
	);
}
