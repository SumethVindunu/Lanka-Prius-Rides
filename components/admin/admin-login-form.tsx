'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldAlert, ArrowRight } from 'lucide-react';

interface AdminLoginFormProps {
	appName: string;
	tagline: string;
	logoUrl: string | null;
	setupStatus: {
		configured: boolean;
		hasSecret: boolean;
		hasBootstrapAdmin: boolean;
		hasDatabase: boolean;
	};
}

export function AdminLoginForm({
	appName,
	tagline,
	logoUrl,
	setupStatus,
}: AdminLoginFormProps) {
	const router = useRouter();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError('');
		setLoading(true);

		try {
			const res = await fetch('/api/admin/session', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, password }),
			});
			const data = await res.json();
			if (!res.ok) {
				setError(data.error || 'Sign-in failed.');
				setLoading(false);
				return;
			}
			router.refresh();
		} catch {
			setError('Network error while signing in.');
			setLoading(false);
		}
	}

	return (
		<div className="adm-login-backdrop">
			<div className="adm-login-card">
				<div className="adm-login-brand">
					{logoUrl ? (
						<img src={logoUrl} alt={appName} className="adm-login-logo" />
					) : (
						<div className="adm-brand-mark">{appName.slice(0, 2).toUpperCase()}</div>
					)}
					<div>
						<span className="adm-kicker">CMS WORKSPACE</span>
						<h1>{appName}</h1>
						<p>{tagline}</p>
					</div>
				</div>

				{!setupStatus.configured ? (
					<div className="adm-setup-notice">
						<div className="adm-setup-notice-head">
							<ShieldAlert size={20} />
							<strong>Environment Setup Required</strong>
						</div>
						<p>
							Add the following bootstrap keys in your <code>.env</code> file and restart the
							server to unlock the CMS:
						</p>
						<ul>
							<li>
								<code>AUTH_SECRET</code> — 32+ random characters{' '}
								{setupStatus.hasSecret ? '✓' : '(missing)'}
							</li>
							<li>
								<code>ADMIN_EMAIL</code> &amp; <code>ADMIN_PASSWORD</code> — Owner login{' '}
								{setupStatus.hasBootstrapAdmin ? '✓' : '(missing)'}
							</li>
						</ul>
					</div>
				) : (
					<form onSubmit={handleSubmit} className="adm-login-form">
						<label className="adm-field">
							<span>Admin Email</span>
							<div className="adm-input-icon">
								<Mail size={16} />
								<input
									type="email"
									required
									autoComplete="email"
									placeholder="admin@lankarides.lk"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>
						</label>

						<label className="adm-field">
							<span>Password</span>
							<div className="adm-input-icon">
								<Lock size={16} />
								<input
									type="password"
									required
									autoComplete="current-password"
									placeholder="Enter your password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</div>
						</label>

						{error && <div className="adm-alert adm-alert-error">{error}</div>}

						<button type="submit" disabled={loading} className="adm-btn adm-btn-primary adm-btn-full">
							<span>{loading ? 'Signing in...' : 'Sign in to CMS'}</span>
							<ArrowRight size={16} />
						</button>
					</form>
				)}

				<div className="adm-login-footer">
					<a href="/">← Back to public website</a>
				</div>
			</div>
		</div>
	);
}
