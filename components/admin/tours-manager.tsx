'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import type { TourPackageRecord } from '@/lib/transport-data';
import { ImageUploadField } from './image-upload-field';

interface ToursManagerProps {
	initialTours: TourPackageRecord[];
}

function toSlug(val: string) {
	return val
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const EMPTY_TOUR: Omit<TourPackageRecord, 'id'> = {
	title: '',
	slug: '',
	routeLabel: 'Colombo → Ella',
	vehicleLabel: 'SUV / Sedan',
	duration: '3 Days · Private Journey',
	priceLabel: 'Custom Quote',
	summary: '',
	imageUrl: null,
	destinationSlug: '',
	showInPreFooter: false,
	featured: true,
	status: 'PUBLISHED',
	sortOrder: 0,
};

export function ToursManager({ initialTours }: ToursManagerProps) {
	const [tours, setTours] = useState<TourPackageRecord[]>(initialTours);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<Omit<TourPackageRecord, 'id'>>(EMPTY_TOUR);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm({ ...EMPTY_TOUR, sortOrder: tours.length + 1 });
		setNotice(null);
	}

	function startEdit(t: TourPackageRecord) {
		setEditingId(t.id);
		const { id: _id, ...rest } = t;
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
			const res = await fetch(isNew ? '/api/admin/tours' : `/api/admin/tours/${editingId}`, {
				method: isNew ? 'POST' : 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save tour.' });
			} else {
				if (isNew) {
					setTours((prev) => [...prev, data.tour]);
				} else {
					setTours((prev) => prev.map((t) => (t.id === editingId ? data.tour : t)));
				}
				setEditingId(null);
				setNotice({ type: 'ok', text: `Tour "${data.tour.title}" saved.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(t: TourPackageRecord) {
		if (!confirm(`Delete tour "${t.title}"?`)) return;
		const res = await fetch(`/api/admin/tours/${t.id}`, { method: 'DELETE' });
		if (res.ok) {
			setTours((prev) => prev.filter((item) => item.id !== t.id));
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
						<h2>{editingId === 'new' ? 'Create Tour / Route' : `Edit ${form.title}`}</h2>
						<button type="button" onClick={() => setEditingId(null)} className="adm-btn adm-btn-ghost">
							<X size={16} /> Cancel
						</button>
					</div>

					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Tour Title</span>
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
							<span>Route Label (e.g. Colombo → Ella)</span>
							<input
								className="adm-input"
								required
								value={form.routeLabel}
								onChange={(e) => setForm({ ...form, routeLabel: e.target.value })}
							/>
						</label>
						<label className="adm-field">
							<span>Vehicle Label</span>
							<input
								className="adm-input"
								required
								value={form.vehicleLabel}
								onChange={(e) => setForm({ ...form, vehicleLabel: e.target.value })}
							/>
						</label>
						<label className="adm-field">
							<span>Duration Label</span>
							<input
								className="adm-input"
								required
								value={form.duration}
								onChange={(e) => setForm({ ...form, duration: e.target.value })}
							/>
						</label>
						<label className="adm-field">
							<span>Price Label</span>
							<input
								className="adm-input"
								value={form.priceLabel || ''}
								onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
								placeholder="Custom Quote or From LKR 18,500"
							/>
						</label>
						<label className="adm-field">
							<span>Linked Destination Slug (optional)</span>
							<input
								className="adm-input"
								value={form.destinationSlug || ''}
								onChange={(e) => setForm({ ...form, destinationSlug: e.target.value })}
								placeholder="ella"
							/>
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
									setForm({ ...form, status: e.target.value as TourPackageRecord['status'] })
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
								checked={form.showInPreFooter}
								onChange={(e) => setForm({ ...form, showInPreFooter: e.target.checked })}
							/>
							<span>Pin in Shared Pre-Footer CTA Route Cards</span>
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

					<ImageUploadField
						label="Tour Cover Photo"
						folder="tours"
						value={form.imageUrl || ''}
						onChange={(url) => setForm({ ...form, imageUrl: url || null })}
					/>

					<div>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{busy ? 'Saving...' : 'Save Tour Package'}</span>
						</button>
					</div>
				</form>
			) : (
				<div className="adm-card">
					<div className="adm-card-head">
						<div>
							<h2>Top Tours &amp; Popular Routes ({tours.length})</h2>
							<p>Powers the Top Tours 01/06 carousel, Services routes, and Pre-Footer cards.</p>
						</div>
						<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
							<Plus size={16} /> Add Tour
						</button>
					</div>

					<div className="adm-table-wrap">
						<table className="adm-table">
							<thead>
								<tr>
									<th>Order</th>
									<th>Tour</th>
									<th>Route &amp; Duration</th>
									<th>Pre-Footer</th>
									<th>Status</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{tours.map((t) => (
									<tr key={t.id}>
										<td>#{t.sortOrder}</td>
										<td>
											<strong>{t.title}</strong>
											<div className="adm-subtext">{t.priceLabel || 'Custom Quote'}</div>
										</td>
										<td>
											{t.routeLabel}
											<div className="adm-subtext">
												{t.duration} · {t.vehicleLabel}
											</div>
										</td>
										<td>
											{t.showInPreFooter ? (
												<span className="adm-pill adm-pill-accent">Pinned</span>
											) : (
												<span className="adm-subtext">No</span>
											)}
										</td>
										<td>
											<span className={`adm-pill adm-status-${t.status.toLowerCase()}`}>
												{t.status}
											</span>
										</td>
										<td>
											<div className="adm-row-actions">
												<button
													type="button"
													onClick={() => startEdit(t)}
													className="adm-btn adm-btn-secondary adm-btn-sm"
												>
													<Pencil size={14} /> Edit
												</button>
												<button
													type="button"
													onClick={() => handleDelete(t)}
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
