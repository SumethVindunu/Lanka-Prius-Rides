'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, UserCheck, ExternalLink } from 'lucide-react';
import { ImageUploadField } from './image-upload-field';

export interface AdminDriverItem {
	id: string;
	name: string;
	phone: string;
	email: string | null;
	licenseNumber: string | null;
	nicNumber: string | null;
	languages: string | null;
	photoUrl: string | null;
	licenseImageUrl: string | null;
	notes: string | null;
	isActive: boolean;
	bookingsCount?: number;
	createdAt: string;
}

interface DriverFormState {
	name: string;
	phone: string;
	email: string;
	licenseNumber: string;
	nicNumber: string;
	languages: string;
	photoUrl: string;
	licenseImageUrl: string;
	notes: string;
	isActive: boolean;
}

const EMPTY_FORM: DriverFormState = {
	name: '',
	phone: '',
	email: '',
	licenseNumber: '',
	nicNumber: '',
	languages: 'English, Sinhala',
	photoUrl: '',
	licenseImageUrl: '',
	notes: '',
	isActive: true,
};

function driverToForm(d: AdminDriverItem): DriverFormState {
	return {
		name: d.name,
		phone: d.phone,
		email: d.email || '',
		licenseNumber: d.licenseNumber || '',
		nicNumber: d.nicNumber || '',
		languages: d.languages || '',
		photoUrl: d.photoUrl || '',
		licenseImageUrl: d.licenseImageUrl || '',
		notes: d.notes || '',
		isActive: d.isActive,
	};
}

export function DriversManager({ initialDrivers }: { initialDrivers: AdminDriverItem[] }) {
	const [drivers, setDrivers] = useState<AdminDriverItem[]>(initialDrivers);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<DriverFormState>(EMPTY_FORM);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm(EMPTY_FORM);
		setNotice(null);
	}

	function startEdit(d: AdminDriverItem) {
		setEditingId(d.id);
		setForm(driverToForm(d));
		setNotice(null);
	}

	async function handleSave(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		try {
			const isNew = editingId === 'new';
			const url = isNew ? '/api/admin/drivers' : `/api/admin/drivers/${editingId}`;
			const method = isNew ? 'POST' : 'PATCH';

			const res = await fetch(url, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: form.name,
					phone: form.phone,
					email: form.email || null,
					licenseNumber: form.licenseNumber || null,
					nicNumber: form.nicNumber || null,
					languages: form.languages || null,
					photoUrl: form.photoUrl || null,
					licenseImageUrl: form.licenseImageUrl || null,
					notes: form.notes || null,
					isActive: form.isActive,
				}),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Could not save driver.' });
			} else {
				const saved: AdminDriverItem = {
					...data.driver,
					bookingsCount: isNew
						? 0
						: drivers.find((item) => item.id === data.driver.id)?.bookingsCount ?? 0,
				};
				if (isNew) {
					setDrivers((prev) => [saved, ...prev]);
					setNotice({ type: 'ok', text: `Driver "${saved.name}" added.` });
				} else {
					setDrivers((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
					setNotice({ type: 'ok', text: `Driver "${saved.name}" updated.` });
				}
				setEditingId(saved.id);
				setForm(driverToForm(saved));
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error while saving driver.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(d: AdminDriverItem) {
		if (!confirm(`Delete driver "${d.name}"? Existing bookings will keep their trip details.`)) {
			return;
		}
		const res = await fetch(`/api/admin/drivers/${d.id}`, { method: 'DELETE' });
		if (res.ok) {
			setDrivers((prev) => prev.filter((item) => item.id !== d.id));
			if (editingId === d.id) setEditingId(null);
			setNotice({ type: 'ok', text: `Driver "${d.name}" deleted.` });
		}
	}

	return (
		<div className="adm-stack">
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
				<div className="adm-subtext">
					{drivers.length} driver{drivers.length === 1 ? '' : 's'} registered (admin-only — not shown on public website).
				</div>
				<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
					<Plus size={16} />
					<span>Add Driver</span>
				</button>
			</div>

			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			{editingId && (
				<form
					onSubmit={handleSave}
					className="adm-card adm-stack"
					style={{ borderColor: 'var(--accent)' }}
				>
					<div className="adm-card-head">
						<div>
							<span className="adm-kicker">
								{editingId === 'new' ? 'NEW DRIVER PROFILE' : 'EDIT DRIVER PROFILE'}
							</span>
							<h2>{form.name || 'New Driver'}</h2>
						</div>
						<button
							type="button"
							onClick={() => setEditingId(null)}
							className="adm-btn adm-btn-ghost adm-btn-sm"
						>
							<X size={15} /> Close
						</button>
					</div>

					<div className="adm-grid-3">
						<label className="adm-field">
							<span>Driver Full Name *</span>
							<input
								className="adm-input"
								required
								value={form.name}
								onChange={(e) => setForm({ ...form, name: e.target.value })}
								placeholder="Nimal Perera"
							/>
						</label>
						<label className="adm-field">
							<span>Phone / WhatsApp *</span>
							<input
								className="adm-input"
								required
								value={form.phone}
								onChange={(e) => setForm({ ...form, phone: e.target.value })}
								placeholder="+94 77 123 4567"
							/>
						</label>
						<label className="adm-field">
							<span>Email (Optional)</span>
							<input
								type="email"
								className="adm-input"
								value={form.email}
								onChange={(e) => setForm({ ...form, email: e.target.value })}
								placeholder="driver@lankarides.lk"
							/>
						</label>
					</div>

					<div className="adm-grid-3">
						<label className="adm-field">
							<span>Driving License Number</span>
							<input
								className="adm-input"
								value={form.licenseNumber}
								onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
								placeholder="B1234567"
							/>
						</label>
						<label className="adm-field">
							<span>NIC / ID Number (Internal)</span>
							<input
								className="adm-input"
								value={form.nicNumber}
								onChange={(e) => setForm({ ...form, nicNumber: e.target.value })}
								placeholder="199012345678"
							/>
						</label>
						<label className="adm-field">
							<span>Languages Spoken</span>
							<input
								className="adm-input"
								value={form.languages}
								onChange={(e) => setForm({ ...form, languages: e.target.value })}
								placeholder="English, Sinhala, Tamil"
							/>
						</label>
					</div>

					<div className="adm-grid-2">
						<ImageUploadField
							label="Driver Photo"
							value={form.photoUrl}
							folder="drivers"
							onChange={(url) => setForm({ ...form, photoUrl: url })}
							hint="Clear portrait photo (shown in admin, booking email & PDF)."
						/>
						<ImageUploadField
							label="Driving License Image"
							value={form.licenseImageUrl}
							folder="drivers"
							onChange={(url) => setForm({ ...form, licenseImageUrl: url })}
							hint="Stored securely in admin for internal verification only."
						/>
					</div>

					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Internal Admin Notes</span>
							<textarea
								className="adm-textarea"
								rows={2}
								value={form.notes}
								onChange={(e) => setForm({ ...form, notes: e.target.value })}
								placeholder="Airport specialist, hill country experienced..."
							/>
						</label>
						<label
							className="adm-field"
							style={{ justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 10 }}
						>
							<input
								type="checkbox"
								checked={form.isActive}
								onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
							/>
							<span>Active Driver (available for booking assignment)</span>
						</label>
					</div>

					<div>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<Save size={15} />
							<span>{busy ? 'Saving...' : 'Save Driver'}</span>
						</button>
					</div>
				</form>
			)}

			<div className="adm-card">
				<div className="adm-table-wrap">
					<table className="adm-table">
						<thead>
							<tr>
								<th>Driver</th>
								<th>Contact</th>
								<th>License &amp; NIC</th>
								<th>License Copy</th>
								<th>Status</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{drivers.map((d) => (
								<tr key={d.id}>
									<td>
										<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
											{d.photoUrl ? (
												<img
													src={d.photoUrl}
													alt={d.name}
													style={{
														width: 40,
														height: 40,
														borderRadius: '50%',
														objectFit: 'cover',
														border: '1px solid var(--border, #e5e7eb)',
													}}
												/>
											) : (
												<div
													style={{
														width: 40,
														height: 40,
														borderRadius: '50%',
														background: '#f3f4f6',
														display: 'flex',
														alignItems: 'center',
														justifyContent: 'center',
														color: '#6b7280',
													}}
												>
													<UserCheck size={18} />
												</div>
											)}
											<div>
												<strong>{d.name}</strong>
												<div className="adm-subtext">
													{d.languages || 'English, Sinhala'}
													{typeof d.bookingsCount === 'number'
														? ` · ${d.bookingsCount} booking${d.bookingsCount === 1 ? '' : 's'}`
														: ''}
												</div>
											</div>
										</div>
									</td>
									<td>
										<div>{d.phone}</div>
										{d.email && <div className="adm-subtext">{d.email}</div>}
									</td>
									<td>
										<div>{d.licenseNumber || <span className="adm-subtext">—</span>}</div>
										{d.nicNumber && <div className="adm-subtext">NIC: {d.nicNumber}</div>}
									</td>
									<td>
										{d.licenseImageUrl ? (
											<a
												href={d.licenseImageUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="adm-btn adm-btn-ghost adm-btn-sm"
											>
												<ExternalLink size={13} />
												<span>View License</span>
											</a>
										) : (
											<span className="adm-subtext">Not uploaded</span>
										)}
									</td>
									<td>
										<span
											className={`adm-pill ${
												d.isActive ? 'adm-status-confirmed' : 'adm-status-cancelled'
											}`}
										>
											{d.isActive ? 'ACTIVE' : 'INACTIVE'}
										</span>
									</td>
									<td>
										<div className="adm-row-actions">
											<button
												type="button"
												onClick={() => startEdit(d)}
												className="adm-btn adm-btn-secondary adm-btn-sm"
											>
												<Pencil size={14} /> Edit
											</button>
											<button
												type="button"
												onClick={() => handleDelete(d)}
												className="adm-btn adm-btn-danger adm-btn-sm"
											>
												<Trash2 size={14} />
											</button>
										</div>
									</td>
								</tr>
							))}
							{drivers.length === 0 && (
								<tr>
									<td colSpan={6} className="adm-empty-cell">
										No drivers added yet. Click &ldquo;Add Driver&rdquo; to register your first driver.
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
