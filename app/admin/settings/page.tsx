import { getSiteSettings } from '@/lib/site-settings';
import { getEmailSettingsView } from '@/lib/mail-settings';
import { SettingsManager } from '@/components/admin/settings-manager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
	const [settings, emailSettings] = await Promise.all([
		getSiteSettings(),
		getEmailSettingsView(),
	]);

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">WHITE-LABEL BRAND &amp; CONFIGURATION</span>
					<h1>Brand, Contact &amp; Email Settings</h1>
					<p>
						Customize your app name, logos, accent color, hero/about copy, contact channels, and
						encrypted Gmail SMTP credentials.
					</p>
				</div>
			</div>

			<SettingsManager initialSettings={settings} initialEmailSettings={emailSettings} />
		</div>
	);
}
