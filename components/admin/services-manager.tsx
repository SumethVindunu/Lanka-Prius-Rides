'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import type { ServiceRecord } from '@/lib/transport-data';

interface ServicesManagerProps {
	initialServices: ServiceRecord[];
}

const ICON_OPTIONS = [
	{ value: 'plane', label: 'Plane (Airport)' },
	{ value: 'sun', label: 'Sun (Day Trips)' },
	{ value: 'map', label: 'Map (Multi-Day)' },
	{ value: 'compass', label: 'Compass (Custom)' },
	{ value: 'building', label: 'Building (City/Hotel)' },
	{ value: 'trees', label: 'Trees (Safari/Parks)' },
	{ value: 'car', label: 'Car (Chauffeur)' },
	{ value: 'sparkles', label: 'Sparkles (VIP)' },
];

function toSlug(val: string) {
	return val
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const EMPTY_SERVICE: Omit<ServiceRecord, 'id'> = {
	title: '',
	slug: '',
	summary: '',
	icon: 'plane',
	isHighlighted: false,
	status: 'PUBLISHED',
	sortOrder: 0,
};

export function ServicesManager({ initialServices }: ServicesManagerProps) {
	const [services, setServices] = useState<ServiceRecord[]>(initialServices);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<Omit<ServiceRecord, 'id'>>(EMPTY_SERVICE);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm({ ...EMPTY_SERVICE, sortOrder: services.length + 1 });
		setNotice(null);
	}

	function startEdit(s: ServiceRecord) {
		setEditingId(s.id);
		const { id: _id, ...rest } = s;
		setForm(rest);
		setNotice(null);
	}

	async function handleSave(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		const payload = { ...form, slug: form.slug || toSlug(form.title) };
		try {
			const isNew = editingId === 'new';
			const res = await fetch(isNew ? '/api/admin/services' : `/api/admin/services/${editingId}`, {
				method: isNew ? 'POST' : 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save service.' });
			} else {
				if (isNew) {
					setServices((prev) => [...prev, data.service]);
				} else {
					setServices((prev) => prev.map((s) => (s.id === editingId ? data.service : s)));
				}
				setEditingId(null);
				setNotice({ type: 'ok', text: `Service "${data.service.title}" saved.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(s: ServiceRecord) {
		if (!confirm(`Delete service "${s.title}"?`)) return;
		const res = await fetch(`/api/admin/services/${s.id}`, { method: 'DELETE' });
		if (res.ok) {
			setServices((prev) => prev.filter((item) => item.id !== s.id));
		}
	}

	return (
		<div className="adm-stack">
			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			{editingId ? (
				<form onSubmit={handleSave} className="adm-card adm-stack">
					<div className="adm-card-head">
						<h2>{editingId === 'new' ? 'Add Service' : `Edit ${form.title}`}</h2>
						<button type="button" onClick={() => setEditingId(null)} className="adm-btn adm-btn-ghost">
							<X size={16} /> Cancel
						</button>
					</div>

					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Service Title</span>
							<input
								className="adm-input"
								required
								value={form.title}
								onChange={(e) =>
									setForm({
										...form,
										title: e.target.value,
										slug: editingId === 'new' ? toSlug(e.target.value) : form.slug,
									})
								}
							/>
						</label>
						<label className="adm-field">
							<span>Slug</span>
							<input
								className="adm-input"
								required
								value={form.slug}
								onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Icon</span>
							<select
								className="adm-select"
								value={form.icon}
								onChange={(e) => setForm({ ...form, icon: e.target.value })}
							>
								{ICON_OPTIONS.map((opt) => (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								))}
							</select>
						</label>
						<label className="adm-field">
							<span>Sort Order</span>
							<input
								className="adm-input"
								type="number"
								value={form.sortOrder}
								onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Status</span>
							<select
								className="adm-select"
								value={form.status}
								onChange={(e) =>
									setForm({ ...form, status: e.target.value as ServiceRecord['status'] })
								}
							>
								<option value="PUBLISHED">PUBLISHED</option>
								<option value="DRAFT">DRAFT</option>
								<option value="ARCHIVED">ARCHIVED</option>
							</select>
						</label>
						<label className="adm-field adm-checkbox-field">
							<input
								type="checkbox"
								checked={form.isHighlighted}
								onChange={(e) => setForm({ ...form, isHighlighted: e.target.checked })}
							/>
							<span>Highlight Card in Signature Accent Color</span>
						</label>
						<label className="adm-field adm-col-span-2">
							<span>Summary</span>
							<textarea
								className="adm-textarea"
								rows={3}
								required
								value={form.summary}
								onChange={(e) => setForm({ ...form, summary: e.target.value })}
							/>
						</label>
					</div>

					<div>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{busy ? 'Saving...' : 'Save Service'}</span>
						</button>
					</div>
				</form>
			) : (
				<div className="adm-card">
					<div className="adm-card-head">
						<div>
							<h2>Transport Services ({services.length})</h2>
							<p>Displayed on the /services page 2-column grid.</p>
						</div>
						<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
							<Plus size={16} /> Add Service
						</button>
					</div>

					<div className="adm-table-wrap">
						<table className="adm-table">
							<thead>
								<tr>
									<th>Order</th>
									<th>Service</th>
									<th>Icon</th>
									<th>Highlight</th>
									<th>Status</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{services.map((s) => (
									<tr key={s.id}>
										<td>#{s.sortOrder}</td>
										<td>
											<strong>{s.title}</strong>
											<div className="adm-subtext">{s.summary.slice(0, 80)}...</div>
										</td>
										<td>
											<code>{s.icon}</code>
										</td>
										<td>
											{s.isHighlighted ? (
												<span className="adm-pill adm-pill-accent">Accent Card</span>
											) : (
												<span className="adm-subtext">Standard</span>
											)}
										</td>
										<td>
											<span className={`adm-pill adm-status-${s.status.toLowerCase()}`}>
												{s.status}
											</span>
										</td>
										<td>
											<div className="adm-row-actions">
												<button
													type="button"
													onClick={() => startEdit(s)}
													className="adm-btn adm-btn-secondary adm-btn-sm"
												>
													<Pencil size={14} /> Edit
												</button>
												<button
													type="button"
													onClick={() => handleDelete(s)}
													className="adm-btn adm-btn-danger adm-btn-sm"
												>
													<Trash2 size={14} />
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}
		</div>
	);
}
