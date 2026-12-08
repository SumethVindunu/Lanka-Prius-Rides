import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { DriversManager, type AdminDriverItem } from '@/components/admin/drivers-manager';

export const dynamic = 'force-dynamic';

export default async function AdminDriversPage() {
	const rows =
		isDatabaseConfigured() && prisma.driver
			? await prisma.driver
					.findMany({
						orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
						include: { _count: { select: { bookings: true } } },
					})
					.catch(() => [])
			: [];

	const serialized: AdminDriverItem[] = rows.map((d) => ({
		id: d.id,
		name: d.name,
		phone: d.phone,
		email: d.email,
		licenseNumber: d.licenseNumber,
		nicNumber: d.nicNumber,
		languages: d.languages,
		photoUrl: d.photoUrl,
		licenseImageUrl: d.licenseImageUrl,
		notes: d.notes,
		isActive: d.isActive,
		bookingsCount: d._count.bookings,
		createdAt: d.createdAt.toISOString(),
	}));

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">INTERNAL TEAM MANAGEMENT</span>
					<h1>Drivers</h1>
					<p>
						Manage your private drivers, profile photos, and driving license copies. Drivers are
						private to the admin panel and assigned directly to bookings, emails, and PDFs.
					</p>
				</div>
			</div>

			<DriversManager initialDrivers={serialized} />
		</div>
	);
}
