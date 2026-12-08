'use client';

import { useState } from 'react';
import { UserPlus, Trash2, Shield, CheckCircle2, XCircle } from 'lucide-react';

export interface AdminAccountItem {
	id: string;
	email: string;
	name: string | null;
	role: string;
	isActive: boolean;
	createdAt: string;
}

interface AccountsManagerProps {
	initialAccounts: AdminAccountItem[];
	currentSub: string;
	bootstrapEmail: string | null;
}

export function AccountsManager({
	initialAccounts,
	currentSub,
	bootstrapEmail,
}: AccountsManagerProps) {
	const [accounts, setAccounts] = useState<AdminAccountItem[]>(initialAccounts);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [role, setRole] = useState<'ADMIN' | 'OWNER'>('ADMIN');
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	async function handleCreate(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);
		try {
			const res = await fetch('/api/admin/accounts', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, email, password, role }),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Could not create account.' });
			} else {
				setAccounts((prev) => [data.account, ...prev]);
				setName('');
				setEmail('');
				setPassword('');
				setRole('ADMIN');
				setNotice({ type: 'ok', text: `Created admin account for ${data.account.email}.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function toggleActive(acc: AdminAccountItem) {
		setNotice(null);
		const res = await fetch(`/api/admin/accounts/${acc.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ isActive: !acc.isActive }),
		});
		const data = await res.json();
		if (!res.ok) {
			setNotice({ type: 'err', text: data.error || 'Update failed.' });
			return;
		}
		setAccounts((prev) => prev.map((a) => (a.id === acc.id ? data.account : a)));
	}

	async function handleDelete(acc: AdminAccountItem) {
		if (!confirm(`Remove admin account "${acc.email}"?`)) return;
		setNotice(null);
		const res = await fetch(`/api/admin/accounts/${acc.id}`, { method: 'DELETE' });
		const data = await res.json();
		if (!res.ok) {
			setNotice({ type: 'err', text: data.error || 'Delete failed.' });
			return;
		}
		setAccounts((prev) => prev.filter((a) => a.id !== acc.id));
	}

	return (
		<div className="adm-stack">
			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			<div className="adm-card">
				<div className="adm-card-head">
					<div>
						<h2>Add Team Admin Account</h2>
						<p>Grant CMS access to coordinators or owners with scrypt-hashed credentials.</p>
					</div>
				</div>
				<form onSubmit={handleCreate} className="adm-grid-2">
					<label className="adm-field">
						<span>Full Name</span>
						<input
							className="adm-input"
							required
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Kasun Perera"
						/>
					</label>
					<label className="adm-field">
						<span>Email Address</span>
						<input
							className="adm-input"
							type="email"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="coordinator@lankarides.lk"
						/>
					</label>
					<label className="adm-field">
						<span>Password (8+ characters)</span>
						<input
							className="adm-input"
							type="password"
							minLength={8}
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder="Minimum 8 characters"
						/>
					</label>
					<label className="adm-field">
						<span>Role</span>
						<select
							className="adm-input"
							value={role}
							onChange={(e) => setRole(e.target.value as 'ADMIN' | 'OWNER')}
						>
							<option value="ADMIN">ADMIN (Content &amp; Bookings)</option>
							<option value="OWNER">OWNER (Full Access + Accounts)</option>
						</select>
					</label>
					<div className="adm-col-span-2">
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<UserPlus size={16} />
							<span>{busy ? 'Creating...' : 'Create Admin Account'}</span>
						</button>
					</div>
				</form>
			</div>

			<div className="adm-card">
				<div className="adm-card-head">
					<div>
						<h2>Active &amp; Registered Accounts</h2>
						<p>
							{bootstrapEmail
								? `Bootstrap Owner (.env): ${bootstrapEmail} is always enabled.`
								: 'Manage database admin accounts below.'}
						</p>
					</div>
				</div>

				<div className="adm-table-wrap">
					<table className="adm-table">
						<thead>
							<tr>
								<th>Name &amp; Email</th>
								<th>Role</th>
								<th>Status</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{bootstrapEmail && (
								<tr>
									<td>
										<strong>Owner Admin (.env)</strong>
										<div className="adm-subtext">{bootstrapEmail}</div>
									</td>
									<td>
										<span className="adm-pill adm-pill-accent">
											<Shield size={12} /> OWNER
										</span>
									</td>
									<td>
										<span className="adm-pill adm-pill-ok">Active (.env)</span>
									</td>
									<td className="adm-subtext">Managed in .env</td>
								</tr>
							)}
							{accounts.map((acc) => (
								<tr key={acc.id}>
									<td>
										<strong>{acc.name || 'Admin'}</strong>
										<div className="adm-subtext">{acc.email}</div>
									</td>
									<td>
										<span className="adm-pill">{acc.role}</span>
									</td>
									<td>
										<span className={`adm-pill ${acc.isActive ? 'adm-pill-ok' : 'adm-pill-muted'}`}>
											{acc.isActive ? 'Active' : 'Disabled'}
										</span>
									</td>
									<td>
										<div className="adm-row-actions">
											<button
												type="button"
												disabled={acc.id === currentSub}
												onClick={() => toggleActive(acc)}
												className="adm-btn adm-btn-secondary adm-btn-sm"
											>
												{acc.isActive ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
												<span>{acc.isActive ? 'Disable' : 'Enable'}</span>
											</button>
											<button
												type="button"
												disabled={acc.id === currentSub}
												onClick={() => handleDelete(acc)}
												className="adm-btn adm-btn-danger adm-btn-sm"
											>
												<Trash2 size={14} />
											</button>
										</div>
									</td>
								</tr>
							))}
							{accounts.length === 0 && !bootstrapEmail && (
								<tr>
									<td colSpan={4} className="adm-empty-cell">
										No admin accounts found.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
