import { getAdminSession, getAuthSetupStatus } from '@/lib/admin-auth';
import { getSiteSettings } from '@/lib/site-settings';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { AdminLoginForm } from '@/components/admin/admin-login-form';
import { AdminWorkspaceShell } from '@/components/admin/admin-workspace-shell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
	const [session, site] = await Promise.all([getAdminSession(), getSiteSettings()]);

	if (!session) {
		const setupStatus = getAuthSetupStatus();
		return (
			<AdminLoginForm
				appName={site.appName}
				tagline={site.tagline}
				logoUrl={site.logoDarkUrl || site.logoLightUrl}
				setupStatus={setupStatus}
			/>
		);
	}

	let newBookingsCount = 0;
	if (isDatabaseConfigured()) {
		try {
			newBookingsCount = await prisma.booking.count({ where: { status: 'NEW' } });
		} catch {
			newBookingsCount = 0;
		}
	}

	return (
		<AdminWorkspaceShell
			session={session}
			appName={site.appName}
			shortName={site.shortName}
			logoUrl={site.logoDarkUrl || site.logoLightUrl}
			newBookingsCount={newBookingsCount}
		>
			{children}
		</AdminWorkspaceShell>
	);
}
