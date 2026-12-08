import { getAdminSession } from '@/lib/admin-auth';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { AccountsManager } from '@/components/admin/accounts-manager';

export const dynamic = 'force-dynamic';

export default async function AdminAccountsPage() {
	const session = await getAdminSession();
	if (!session || session.role !== 'OWNER') {
		return (
			<div className="adm-card">
				<h2>Owner Access Required</h2>
				<p>Only OWNER administrators can create or modify CMS user accounts.</p>
			</div>
		);
	}

	const accounts = isDatabaseConfigured()
		? await prisma.adminUser
				.findMany({
					orderBy: { createdAt: 'desc' },
					select: {
						id: true,
						email: true,
						name: true,
						role: true,
						isActive: true,
						createdAt: true,
					},
				})
				.catch(() => [])
		: [];

	const serialized = accounts.map((a) => ({
		...a,
		createdAt: a.createdAt.toISOString(),
	}));

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">ACCESS CONTROL</span>
					<h1>Admin User Accounts</h1>
					<p>Manage team members who can sign in to the CMS workspace.</p>
				</div>
			</div>

			<AccountsManager
				initialAccounts={serialized}
				currentSub={session.sub}
				bootstrapEmail={process.env.ADMIN_EMAIL?.trim() || null}
			/>
		</div>
	);
}
