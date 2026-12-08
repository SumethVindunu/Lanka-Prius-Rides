import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { getEmailSettingsView } from '@/lib/mail-settings';
import { getSiteSettings } from '@/lib/site-settings';
import { getAllVehiclesAdmin } from '@/lib/transport-data';
import { BookingsManager, type AdminBookingItem } from '@/components/admin/bookings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
	const loadBookings = async () => {
		if (!isDatabaseConfigured()) return [];
		if (prisma.driver) {
			try {
				return await prisma.booking.findMany({
					orderBy: { createdAt: 'desc' },
					include: { driver: true },
				});
			} catch {
				// Fallback if Prisma Client has not been regenerated yet
			}
		}
		return prisma.booking
			.findMany({ orderBy: { createdAt: 'desc' } })
			.then((items) => items.map((item) => ({ ...item, driver: null })))
			.catch(() => []);
	};

	const [rows, emailSettings, vehicles, siteSettings, drivers] = await Promise.all([
		loadBookings(),
		getEmailSettingsView(),
		getAllVehiclesAdmin(),
		getSiteSettings(),
		isDatabaseConfigured() && prisma.driver
			? prisma.driver
					.findMany({ orderBy: [{ isActive: 'desc' }, { name: 'asc' }] })
					.catch(() => [])
			: Promise.resolve([]),
	]);

	const serialized: AdminBookingItem[] = rows.map((b) => ({
		id: b.id,
		customerName: b.customerName,
		email: b.email,
		phone: b.phone,
		vehicleId: b.vehicleId,
		vehicleLabel: b.vehicleLabel,
		driverId: 'driverId' in b ? (b.driverId ?? null) : null,
		driver: b.driver
			? {
					id: b.driver.id,
					name: b.driver.name,
					phone: b.driver.phone,
					languages: b.driver.languages,
					licenseNumber: b.driver.licenseNumber,
					photoUrl: b.driver.photoUrl,
					isActive: b.driver.isActive,
				}
			: null,
		pickupLocation: b.pickupLocation,
		dropoffLocation: b.dropoffLocation,
		startDate: b.startDate.toISOString(),
		endDate: b.endDate ? b.endDate.toISOString() : null,
		adults: b.adults,
		kids: b.kids,
		message: b.message,
		status: b.status,
		quotedAmount: b.quotedAmount,
		adminNote: b.adminNote,
		respondedAt: b.respondedAt ? b.respondedAt.toISOString() : null,
		respondedBy: b.respondedBy,
		createdAt: b.createdAt.toISOString(),
	}));

	const vehicleOptions = vehicles.map((v) => ({
		id: v.id,
		label: `${v.name} (${v.currency} ${v.ratePerKm}/km)`,
	}));

	const driverOptions = drivers.map((d) => ({
		id: d.id,
		name: d.name,
		phone: d.phone,
		languages: d.languages,
		licenseNumber: d.licenseNumber,
		photoUrl: d.photoUrl,
		isActive: d.isActive,
	}));

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">RESERVATIONS &amp; QUOTES</span>
					<h1>Bookings Inbox</h1>
					<p>
						Edit full reservation details, adjust routes, dates, passengers, and vehicles, and email
						quotes or confirmations.
					</p>
				</div>
			</div>

			<BookingsManager
				initialBookings={serialized}
				vehicleOptions={vehicleOptions}
				driverOptions={driverOptions}
				smtpConfigured={Boolean(emailSettings.smtpEmail && emailSettings.hasSmtpPassword)}
				brandInfo={{
					appName: siteSettings.appName,
					tagline: siteSettings.tagline,
					phonePrimary: siteSettings.phonePrimary,
					contactEmail: siteSettings.bookingsEmail || siteSettings.contactEmail,
					officeAddress: siteSettings.officeAddress,
				}}
			/>
		</div>
	);
}
