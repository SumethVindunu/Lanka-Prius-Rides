'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import type { FaqRecord } from '@/lib/transport-data';

interface FaqsManagerProps {
	initialFaqs: FaqRecord[];
}

const EMPTY_FAQ: Omit<FaqRecord, 'id'> = {
	question: '',
	answer: '',
	status: 'PUBLISHED',
	sortOrder: 0,
};

export function FaqsManager({ initialFaqs }: FaqsManagerProps) {
	const [faqs, setFaqs] = useState<FaqRecord[]>(initialFaqs);
	const [editingId, setEditingId] = useState<string | 'new' | null>(null);
	const [form, setForm] = useState<Omit<FaqRecord, 'id'>>(EMPTY_FAQ);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	function startNew() {
		setEditingId('new');
		setForm({ ...EMPTY_FAQ, sortOrder: faqs.length + 1 });
		setNotice(null);
	}

	function startEdit(f: FaqRecord) {
		setEditingId(f.id);
		const { id: _id, ...rest } = f;
		setForm(rest);
		setNotice(null);
	}

	async function handleSave(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		try {
			const isNew = editingId === 'new';
			const res = await fetch(isNew ? '/api/admin/faqs' : `/api/admin/faqs/${editingId}`, {
				method: isNew ? 'POST' : 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(form),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save FAQ.' });
			} else {
				if (isNew) {
					setFaqs((prev) => [...prev, data.faq]);
				} else {
					setFaqs((prev) => prev.map((f) => (f.id === editingId ? data.faq : f)));
				}
				setEditingId(null);
				setNotice({ type: 'ok', text: 'FAQ item saved.' });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error.' });
		} finally {
			setBusy(false);
		}
	}

	async function handleDelete(f: FaqRecord) {
		if (!confirm(`Delete FAQ "${f.question}"?`)) return;
		const res = await fetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE' });
		if (res.ok) {
			setFaqs((prev) => prev.filter((item) => item.id !== f.id));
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
						<h2>{editingId === 'new' ? 'Add FAQ Question' : 'Edit FAQ Question'}</h2>
						<button type="button" onClick={() => setEditingId(null)} className="adm-btn adm-btn-ghost">
							<X size={16} /> Cancel
						</button>
					</div>

					<div className="adm-grid-2">
						<label className="adm-field adm-col-span-2">
							<span>Question</span>
							<input
								className="adm-input"
								required
								value={form.question}
								onChange={(e) => setForm({ ...form, question: e.target.value })}
							/>
						</label>
						<label className="adm-field adm-col-span-2">
							<span>Answer</span>
							<textarea
								className="adm-textarea"
								rows={4}
								required
								value={form.answer}
								onChange={(e) => setForm({ ...form, answer: e.target.value })}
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
								onChange={(e) => setForm({ ...form, status: e.target.value as FaqRecord['status'] })}
							>
								<option value="PUBLISHED">PUBLISHED</option>
								<option value="DRAFT">DRAFT</option>
								<option value="ARCHIVED">ARCHIVED</option>
							</select>
						</label>
					</div>

					<div>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{busy ? 'Saving...' : 'Save FAQ'}</span>
						</button>
					</div>
				</form>
			) : (
				<div className="adm-card">
					<div className="adm-card-head">
						<div>
							<h2>Frequently Asked Questions ({faqs.length})</h2>
							<p>Displayed inside the single-open interactive accordion on /about.</p>
						</div>
						<button type="button" onClick={startNew} className="adm-btn adm-btn-primary">
							<Plus size={16} /> Add FAQ
						</button>
					</div>

					<div className="adm-table-wrap">
						<table className="adm-table">
							<thead>
								<tr>
									<th>Order</th>
									<th>Question &amp; Answer</th>
									<th>Status</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{faqs.map((f) => (
									<tr key={f.id}>
										<td>#{f.sortOrder}</td>
										<td>
											<strong>{f.question}</strong>
											<div className="adm-subtext">{f.answer.slice(0, 110)}...</div>
										</td>
										<td>
											<span className={`adm-pill adm-status-${f.status.toLowerCase()}`}>
												{f.status}
											</span>
										</td>
										<td>
											<div className="adm-row-actions">
												<button
													type="button"
													onClick={() => startEdit(f)}
													className="adm-btn adm-btn-secondary adm-btn-sm"
												>
													<Pencil size={14} /> Edit
												</button>
												<button
													type="button"
													onClick={() => handleDelete(f)}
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
