'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, ExternalLink } from 'lucide-react';
import type { DestinationRecord } from '@/lib/transport-data';
import { ImageUploadField } from './image-upload-field';

interface DestinationsManagerProps {
	initialDestinations: DestinationRecord[];
}

function toSlug(val: string) {
	return val
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const EMPTY_DEST: Omit<DestinationRecord, 'id'> = {
	name: '',
	slug: '',
	kicker: 'ISLAND STOP',
	tagline: '',
	district: '',
	rating: 4.9,
	shortDescription: '',
	fullDescription: '',
	heroImageUrl: null,
	gallery: ['', '', ''],
	activities: [{ title: '', category: 'Sightseeing' }],
	facts: {
		fromAirport: '3.5 hrs',
		fromColombo: '3 hrs (140 km)',
		weather: '24°C – 30°C',
		bestTime: 'Dec – Apr',
		elevation: '120 m',
	},
	sidebarMeta: {
		popularRoute: 'Colombo → Destination',
		suggestedDuration: '2 Days',
		recommendedVehicle: 'Comfort Sedan or SUV',
		distanceFromCmb: '145 km',
	},
	featured: false,
	status: 'PUBLISHED',
	sortOrder: 0,
};

export function DestinationsManager({ initialDestinations }: DestinationsManagerProps) {
	const [destinations, setDestinations] = useState<DestinationRecord[]>(initialDestinations);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<Omit<DestinationRecord, 'id'>>(EMPTY_DEST);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm({
			...EMPTY_DEST,
			gallery: ['', '', ''],
			activities: [{ title: '', category: 'Sightseeing' }],
			sortOrder: destinations.length + 1,
		});
		setNotice(null);
	}

	function startEdit(d: DestinationRecord) {
		setEditingId(d.id);
		const gal = [...d.gallery];
		while (gal.length < 3) gal.push('');
		const { id: _id, ...rest } = d;
		setForm({
			...rest,
			gallery: gal.slice(0, 3),
			activities: d.activities.length > 0 ? d.activities : [{ title: '', category: 'Sightseeing' }],
		});
		setNotice(null);
	}

	async function handleSave(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		const payload = {
			...form,
			slug: form.slug || toSlug(form.name),
			gallery: form.gallery.filter(Boolean),
			activities: form.activities.filter((a) => a.title.trim().length > 0),
		};

		try {
			const isNew = editingId === 'new';
			const res = await fetch(
				isNew ? '/api/admin/destinations' : `/api/admin/destinations/${editingId}`,
				{
					method: isNew ? 'POST' : 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload),
				}
			);
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save destination.' });
			} else {
				if (isNew) {
					setDestinations((prev) => [...prev, data.destination]);
				} else {
					setDestinations((prev) =>
						prev.map((d) => (d.id === editingId ? data.destination : d))
					);
				}
				setEditingId(null);
				setNotice({ type: 'ok', text: `Destination "${data.destination.name}" saved.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(d: DestinationRecord) {
		if (!confirm(`Delete destination "${d.name}"?`)) return;
		const res = await fetch(`/api/admin/destinations/${d.id}`, { method: 'DELETE' });
		if (res.ok) {
			setDestinations((prev) => prev.filter((item) => item.id !== d.id));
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
				<form onSubmit={handleSave} className="adm-stack">
					<div className="adm-card adm-stack">
						<div className="adm-card-head">
							<h2>{editingId === 'new' ? 'Create Destination' : `Edit ${form.name}`}</h2>
							<button
								type="button"
								onClick={() => setEditingId(null)}
								className="adm-btn adm-btn-ghost"
							>
								<X size={16} /> Cancel
							</button>
						</div>

						<div className="adm-grid-2">
							<label className="adm-field">
								<span>Destination Name</span>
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
								<span>URL Slug (/destinations/slug)</span>
								<input
									className="adm-input"
									required
									value={form.slug}
									onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value) })}
								/>
							</label>
							<label className="adm-field">
								<span>Kicker Label</span>
								<input
									className="adm-input"
									required
									value={form.kicker}
									onChange={(e) => setForm({ ...form, kicker: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>District / Region</span>
								<input
									className="adm-input"
									required
									value={form.district}
									onChange={(e) => setForm({ ...form, district: e.target.value })}
								/>
							</label>
							<label className="adm-field adm-col-span-2">
								<span>Tagline</span>
								<input
									className="adm-input"
									required
									value={form.tagline}
									onChange={(e) => setForm({ ...form, tagline: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>Rating</span>
								<input
									className="adm-input"
									type="number"
									step="0.1"
									min={1}
									max={5}
									value={form.rating}
									onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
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
										setForm({ ...form, status: e.target.value as DestinationRecord['status'] })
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
								<span>Featured on Home Bento Grid &amp; Hero Slider</span>
							</label>
							<label className="adm-field adm-col-span-2">
								<span>Short Description</span>
								<textarea
									className="adm-textarea"
									rows={2}
									required
									value={form.shortDescription}
									onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
								/>
							</label>
							<label className="adm-field adm-col-span-2">
								<span>Full Detail Page Description</span>
								<textarea
									className="adm-textarea"
									rows={4}
									value={form.fullDescription || ''}
									onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
								/>
							</label>
						</div>

						<ImageUploadField
							label="Hero Photo"
							folder="destinations"
							value={form.heroImageUrl || ''}
							onChange={(url) => setForm({ ...form, heroImageUrl: url || null })}
						/>

						<div className="adm-grid-3">
							{[0, 1, 2].map((idx) => (
								<ImageUploadField
									key={idx}
									label={`Gallery Photo ${idx + 1}`}
									folder="destinations"
									value={form.gallery[idx] || ''}
									onChange={(url) => {
										const next = [...form.gallery];
										next[idx] = url;
										setForm({ ...form, gallery: next });
									}}
								/>
							))}
						</div>
					</div>

					{/* Activities Repeater */}
					<div className="adm-card adm-stack">
						<div className="adm-card-head">
							<div>
								<h2>Activities to Do</h2>
								<p>Rendered as a 3-column card grid on /destinations/{form.slug || 'slug'}.</p>
							</div>
							<button
								type="button"
								onClick={() =>
									setForm({
										...form,
										activities: [...form.activities, { title: '', category: 'Sightseeing' }],
									})
								}
								className="adm-btn adm-btn-secondary adm-btn-sm"
							>
								<Plus size={14} /> Add Activity
							</button>
						</div>

						<div className="adm-repeater-list">
							{form.activities.map((act, idx) => (
								<div key={idx} className="adm-repeater-row">
									<input
										className="adm-input"
										placeholder="Activity Title (e.g. Nine Arch Bridge Walk)"
										value={act.title}
										onChange={(e) => {
											const next = [...form.activities];
											next[idx] = { ...next[idx], title: e.target.value };
											setForm({ ...form, activities: next });
										}}
									/>
									<input
										className="adm-input"
										style={{ maxWidth: 220 }}
										placeholder="Category (e.g. Trails)"
										value={act.category}
										onChange={(e) => {
											const next = [...form.activities];
											next[idx] = { ...next[idx], category: e.target.value };
											setForm({ ...form, activities: next });
										}}
									/>
									<button
										type="button"
										onClick={() =>
											setForm({
												...form,
												activities: form.activities.filter((_, i) => i !== idx),
											})
										}
										className="adm-btn adm-btn-danger adm-btn-sm"
									>
										<Trash2 size={14} />
									</button>
								</div>
							))}
						</div>
					</div>

					{/* Facts & Sidebar Details */}
					<div className="adm-card adm-stack">
						<h2>Destination Facts &amp; Sidebar Details</h2>
						<div className="adm-grid-3">
							<label className="adm-field">
								<span>From Airport (CMB)</span>
								<input
									className="adm-input"
									value={form.facts.fromAirport}
									onChange={(e) =>
										setForm({ ...form, facts: { ...form.facts, fromAirport: e.target.value } })
									}
								/>
							</label>
							<label className="adm-field">
								<span>From Colombo</span>
								<input
									className="adm-input"
									value={form.facts.fromColombo}
									onChange={(e) =>
										setForm({ ...form, facts: { ...form.facts, fromColombo: e.target.value } })
									}
								/>
							</label>
							<label className="adm-field">
								<span>Typical Weather</span>
								<input
									className="adm-input"
									value={form.facts.weather}
									onChange={(e) =>
										setForm({ ...form, facts: { ...form.facts, weather: e.target.value } })
									}
								/>
							</label>
							<label className="adm-field">
								<span>Best Time to Visit</span>
								<input
									className="adm-input"
									value={form.facts.bestTime}
									onChange={(e) =>
										setForm({ ...form, facts: { ...form.facts, bestTime: e.target.value } })
									}
								/>
							</label>
							<label className="adm-field">
								<span>Elevation</span>
								<input
									className="adm-input"
									value={form.facts.elevation}
									onChange={(e) =>
										setForm({ ...form, facts: { ...form.facts, elevation: e.target.value } })
									}
								/>
							</label>
							<label className="adm-field">
								<span>Distance from CMB</span>
								<input
									className="adm-input"
									value={form.sidebarMeta.distanceFromCmb}
									onChange={(e) =>
										setForm({
											...form,
											sidebarMeta: { ...form.sidebarMeta, distanceFromCmb: e.target.value },
										})
									}
								/>
							</label>
							<label className="adm-field">
								<span>Popular Route</span>
								<input
									className="adm-input"
									value={form.sidebarMeta.popularRoute}
									onChange={(e) =>
										setForm({
											...form,
											sidebarMeta: { ...form.sidebarMeta, popularRoute: e.target.value },
										})
									}
								/>
							</label>
							<label className="adm-field">
								<span>Suggested Duration</span>
								<input
									className="adm-input"
									value={form.sidebarMeta.suggestedDuration}
									onChange={(e) =>
										setForm({
											...form,
											sidebarMeta: { ...form.sidebarMeta, suggestedDuration: e.target.value },
										})
									}
								/>
							</label>
							<label className="adm-field">
								<span>Recommended Vehicle</span>
								<input
									className="adm-input"
									value={form.sidebarMeta.recommendedVehicle}
									onChange={(e) =>
										setForm({
											...form,
											sidebarMeta: { ...form.sidebarMeta, recommendedVehicle: e.target.value },
										})
									}
								/>
							</label>
						</div>

						<div>
							<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
								<Save size={16} />
								<span>{busy ? 'Saving...' : 'Save Destination'}</span>
							</button>
						</div>
					</div>
				</form>
			) : (
				<div className="adm-card">
					<div className="adm-card-head">
						<div>
							<h2>Destinations Catalog ({destinations.length})</h2>
							<p>Each published destination generates its own /destinations/[slug] detail page.</p>
						</div>
						<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
							<Plus size={16} /> Add Destination
						</button>
					</div>

					<div className="adm-table-wrap">
						<table className="adm-table">
							<thead>
								<tr>
									<th>Order</th>
									<th>Destination</th>
									<th>Region</th>
									<th>Featured</th>
									<th>Status</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{destinations.map((d) => (
									<tr key={d.id}>
										<td>#{d.sortOrder}</td>
										<td>
											<strong>{d.name}</strong>
											<div className="adm-subtext">/{d.slug}</div>
										</td>
										<td>{d.district}</td>
										<td>
											{d.featured ? (
												<span className="adm-pill adm-pill-accent">Bento &amp; Slider</span>
											) : (
												<span className="adm-subtext">Catalog</span>
											)}
										</td>
										<td>
											<span className={`adm-pill adm-status-${d.status.toLowerCase()}`}>
												{d.status}
											</span>
										</td>
										<td>
											<div className="adm-row-actions">
												<a
													href={`/destinations/${d.slug}`}
													target="_blank"
													rel="noreferrer"
													className="adm-btn adm-btn-ghost adm-btn-sm"
													title="View live page"
												>
													<ExternalLink size={14} />
												</a>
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
							</tbody>
						</table>
					</div>
				</div>
			)}
		</div>
	);
}
