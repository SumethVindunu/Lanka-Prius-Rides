'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import type { VehicleRecord } from '@/lib/transport-data';
import { ImageUploadField } from './image-upload-field';

interface VehiclesManagerProps {
	initialVehicles: VehicleRecord[];
}

function toSlug(val: string) {
	return val
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const EMPTY_VEHICLE: Omit<VehicleRecord, 'id'> = {
	name: '',
	slug: '',
	subtitle: '',
	category: 'Sedan',
	ratePerKm: 150,
	currency: 'LKR',
	seats: 4,
	luggage: 3,
	rating: 4.9,
	reviewCount: 100,
	description: '',
	imageUrl: null,
	gallery: [],
	features: ['Air Conditioning', 'English-Speaking Driver'],
	featured: true,
	status: 'PUBLISHED',
	sortOrder: 0,
};

export function VehiclesManager({ initialVehicles }: VehiclesManagerProps) {
	const [vehicles, setVehicles] = useState<VehicleRecord[]>(initialVehicles);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<Omit<VehicleRecord, 'id'>>(EMPTY_VEHICLE);
	const [featuresText, setFeaturesText] = useState('');
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm({ ...EMPTY_VEHICLE, sortOrder: vehicles.length + 1 });
		setFeaturesText(EMPTY_VEHICLE.features.join(', '));
		setNotice(null);
	}

	function startEdit(v: VehicleRecord) {
		setEditingId(v.id);
		const { id: _id, ...rest } = v;
		setForm(rest);
		setFeaturesText(v.features.join(', '));
		setNotice(null);
	}

	async function handleSave(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		const payload = {
			...form,
			slug: form.slug || toSlug(form.name),
			features: featuresText
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean),
		};

		try {
			const isNew = editingId === 'new';
			const res = await fetch(isNew ? '/api/admin/vehicles' : `/api/admin/vehicles/${editingId}`, {
				method: isNew ? 'POST' : 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Save failed.' });
			} else {
				if (isNew) {
					setVehicles((prev) => [...prev, data.vehicle]);
				} else {
					setVehicles((prev) => prev.map((v) => (v.id === editingId ? data.vehicle : v)));
				}
				setEditingId(null);
				setNotice({ type: 'ok', text: `Vehicle "${data.vehicle.name}" saved.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(v: VehicleRecord) {
		if (!confirm(`Delete vehicle "${v.name}"?`)) return;
		const res = await fetch(`/api/admin/vehicles/${v.id}`, { method: 'DELETE' });
		if (res.ok) {
			setVehicles((prev) => prev.filter((item) => item.id !== v.id));
			setNotice({ type: 'ok', text: `Deleted "${v.name}".` });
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
						<h2>{editingId === 'new' ? 'Add New Vehicle' : `Edit ${form.name}`}</h2>
						<button type="button" onClick={() => setEditingId(null)} className="adm-btn adm-btn-ghost">
							<X size={16} /> Cancel
						</button>
					</div>

					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Vehicle Name</span>
							<input
								className="adm-input"
								required
								value={form.name}
								onChange={(e) =>
									setForm({
										...form,
										name: e.target.value,
										slug: editingId === 'new' ? toSlug(e.target.value) : form.slug,
									})
								}
							/>
						</label>
						<label className="adm-field">
							<span>URL Slug</span>
							<input
								className="adm-input"
								required
								value={form.slug}
								onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Subtitle</span>
							<input
								className="adm-input"
								required
								value={form.subtitle}
								onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
								placeholder="Long Distance Comfort"
							/>
						</label>
						<label className="adm-field">
							<span>Category Badge</span>
							<input
								className="adm-input"
								required
								value={form.category}
								onChange={(e) => setForm({ ...form, category: e.target.value })}
								placeholder="Sedan / SUV / Van / Hatchback"
							/>
						</label>
						<label className="adm-field">
							<span>Rate per Kilometer ({form.currency})</span>
							<input
								className="adm-input"
								type="number"
								min={1}
								required
								value={form.ratePerKm}
								onChange={(e) => setForm({ ...form, ratePerKm: Number(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Passenger Seats</span>
							<input
								className="adm-input"
								type="number"
								min={1}
								required
								value={form.seats}
								onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Luggage Capacity (Bags)</span>
							<input
								className="adm-input"
								type="number"
								min={0}
								required
								value={form.luggage}
								onChange={(e) => setForm({ ...form, luggage: Number(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Rating (1.0 – 5.0)</span>
							<input
								className="adm-input"
								type="number"
								step="0.1"
								min={1}
								max={5}
								required
								value={form.rating}
								onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
							/>
						</label>
						<label className="adm-field">
							<span>Review Count</span>
							<input
								className="adm-input"
								type="number"
								min={0}
								required
								value={form.reviewCount}
								onChange={(e) => setForm({ ...form, reviewCount: Number(e.target.value) })}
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
									setForm({ ...form, status: e.target.value as VehicleRecord['status'] })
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
								checked={form.featured}
								onChange={(e) => setForm({ ...form, featured: e.target.checked })}
							/>
							<span>Show on Home Page 2×2 Fleet Grid</span>
						</label>
						<label className="adm-field adm-col-span-2">
							<span>Features (comma-separated)</span>
							<input
								className="adm-input"
								value={featuresText}
								onChange={(e) => setFeaturesText(e.target.value)}
							/>
						</label>
						<label className="adm-field adm-col-span-2">
							<span>Description</span>
							<textarea
								className="adm-textarea"
								rows={3}
								required
								value={form.description}
								onChange={(e) => setForm({ ...form, description: e.target.value })}
							/>
						</label>
					</div>

					<ImageUploadField
						label="Primary Vehicle Photo"
						folder="vehicles"
						value={form.imageUrl || ''}
						onChange={(url) => setForm({ ...form, imageUrl: url || null })}
					/>

					<div>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{busy ? 'Saving...' : 'Save Vehicle'}</span>
						</button>
					</div>
				</form>
			) : (
				<div className="adm-card">
					<div className="adm-card-head">
						<div>
							<h2>Fleet Vehicles ({vehicles.length})</h2>
							<p>Manage rates, passenger capacity, photos, and home page featured vehicles.</p>
						</div>
						<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
							<Plus size={16} />
							<span>Add Vehicle</span>
						</button>
					</div>

					<div className="adm-table-wrap">
						<table className="adm-table">
							<thead>
								<tr>
									<th>Order</th>
									<th>Vehicle</th>
									<th>Rate</th>
									<th>Capacity</th>
									<th>Rating</th>
									<th>Status</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{vehicles.map((v) => (
									<tr key={v.id}>
										<td>#{v.sortOrder}</td>
										<td>
											<strong>{v.name}</strong>
											<div className="adm-subtext">{v.subtitle}</div>
										</td>
										<td>
											<strong>
												{v.currency} {v.ratePerKm}/km
											</strong>
										</td>
										<td>
											{v.seats} seats · {v.luggage} bags
										</td>
										<td>
											★ {v.rating.toFixed(1)} ({v.reviewCount})
										</td>
										<td>
											<span className={`adm-pill adm-status-${v.status.toLowerCase()}`}>
												{v.status}
											</span>
										</td>
										<td>
											<div className="adm-row-actions">
												<button
													type="button"
													onClick={() => startEdit(v)}
													className="adm-btn adm-btn-secondary adm-btn-sm"
												>
													<Pencil size={14} /> Edit
												</button>
												<button
													type="button"
													onClick={() => handleDelete(v)}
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
