import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { getEmailSettingsView } from '@/lib/mail-settings';
import { getSiteSettings } from '@/lib/site-settings';
import { getAllVehiclesAdmin } from '@/lib/transport-data';
import { BookingsManager, type AdminBookingItem } from '@/components/admin/bookings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
	const [rows, emailSettings, vehicles, siteSettings] = await Promise.all([
		isDatabaseConfigured()
			? prisma.booking.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => [])
			: Promise.resolve([]),
		getEmailSettingsView(),
		getAllVehiclesAdmin(),
		getSiteSettings(),
	]);

	const serialized: AdminBookingItem[] = rows.map((b) => ({
		id: b.id,
		customerName: b.customerName,
		email: b.email,
		phone: b.phone,
		vehicleId: b.vehicleId,
		vehicleLabel: b.vehicleLabel,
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
