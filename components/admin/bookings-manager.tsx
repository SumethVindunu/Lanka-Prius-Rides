'use client';

import { useState } from 'react';
import {
	Send,
	CheckCircle2,
	XCircle,
	Trash2,
	Save,
	Pencil,
	X,
	Plus,
	MapPin,
	FileDown,
	MessageCircle,
} from 'lucide-react';
import { SriLankaLocationPicker } from '@/components/sri-lanka-location-picker';
import {
	buildBookingWhatsAppUrl,
	downloadBookingPdf,
	type BookingBrandInfo,
	type BookingPdfPayload,
} from '@/lib/booking-pdf';

export interface AdminDriverOption {
	id: string;
	name: string;
	phone: string;
	languages: string | null;
	licenseNumber: string | null;
	photoUrl: string | null;
	isActive: boolean;
}

export interface AdminBookingItem {
	id: string;
	customerName: string;
	email: string;
	phone: string;
	vehicleId: string | null;
	vehicleLabel: string;
	driverId: string | null;
	driver?: AdminDriverOption | null;
	pickupLocation: string;
	dropoffLocation: string;
	startDate: string;
	endDate: string | null;
	adults: number;
	kids: number;
	message: string | null;
	status: 'NEW' | 'QUOTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
	quotedAmount: string | null;
	adminNote: string | null;
	respondedAt: string | null;
	respondedBy: string | null;
	createdAt: string;
}

export interface AdminVehicleOption {
	id: string;
	label: string;
}

interface BookingsManagerProps {
	initialBookings: AdminBookingItem[];
	vehicleOptions: AdminVehicleOption[];
	driverOptions: AdminDriverOption[];
	smtpConfigured: boolean;
	brandInfo: BookingBrandInfo;
}

interface BookingFormState {
	customerName: string;
	email: string;
	phone: string;
	vehicleId: string;
	vehicleLabel: string;
	driverId: string;
	pickupLocation: string;
	dropoffLocation: string;
	startDate: string;
	endDate: string;
	adults: number;
	kids: number;
	message: string;
	status: AdminBookingItem['status'];
	quotedAmount: string;
	adminNote: string;
}

const STATUS_FILTERS = ['ALL', 'NEW', 'QUOTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

function toDateInputValue(iso: string | null | undefined): string {
	if (!iso) return '';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '';
	return d.toISOString().slice(0, 10);
}

function bookingToFormState(b: AdminBookingItem): BookingFormState {
	return {
		customerName: b.customerName,
		email: b.email,
		phone: b.phone,
		vehicleId: b.vehicleId || '',
		vehicleLabel: b.vehicleLabel,
		driverId: b.driverId || '',
		pickupLocation: b.pickupLocation,
		dropoffLocation: b.dropoffLocation,
		startDate: toDateInputValue(b.startDate),
		endDate: toDateInputValue(b.endDate),
		adults: b.adults,
		kids: b.kids,
		message: b.message || '',
		status: b.status,
		quotedAmount: b.quotedAmount || '',
		adminNote: b.adminNote || '',
	};
}

export function BookingsManager({
	initialBookings,
	vehicleOptions,
	driverOptions,
	smtpConfigured,
	brandInfo,
}: BookingsManagerProps) {
	const [bookings, setBookings] = useState<AdminBookingItem[]>(initialBookings);
	const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('ALL');
	const [activeId, setActiveId] = useState<string | 'new' | null>(
		initialBookings[0]?.id ?? null
	);

	const initialActive = initialBookings[0] ?? null;
	const [form, setForm] = useState<BookingFormState>(() =>
		initialActive
			? bookingToFormState(initialActive)
			: {
					customerName: '',
					email: '',
					phone: '',
					vehicleId: vehicleOptions[0]?.id || '',
					vehicleLabel: vehicleOptions[0]?.label || 'Private Vehicle',
					driverId: '',
					pickupLocation: 'Bandaranaike International Airport (CMB)',
					dropoffLocation: '',
					startDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
					endDate: '',
					adults: 2,
					kids: 0,
					message: '',
					status: 'NEW',
					quotedAmount: '',
					adminNote: '',
				}
	);
	const [customerMessage, setCustomerMessage] = useState('');
	const [pickerTarget, setPickerTarget] = useState<'pickup' | 'dropoff' | null>(null);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	const active = activeId && activeId !== 'new' ? bookings.find((b) => b.id === activeId) || null : null;

	function selectBooking(b: AdminBookingItem) {
		setActiveId(b.id);
		setForm(bookingToFormState(b));
		setCustomerMessage('');
		setNotice(null);
	}

	function startNewBooking() {
		setActiveId('new');
		setForm({
			customerName: '',
			email: '',
			phone: '',
			vehicleId: vehicleOptions[0]?.id || '',
			vehicleLabel: vehicleOptions[0]?.label || 'Private Vehicle',
			driverId: '',
			pickupLocation: 'Bandaranaike International Airport (CMB)',
			dropoffLocation: '',
			startDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
			endDate: '',
			adults: 2,
			kids: 0,
			message: '',
			status: 'NEW',
			quotedAmount: '',
			adminNote: '',
		});
		setCustomerMessage('');
		setNotice(null);
	}

	function handleFleetSelect(selectedId: string) {
		const matched = vehicleOptions.find((v) => v.id === selectedId);
		setForm((prev) => ({
			...prev,
			vehicleId: selectedId,
			vehicleLabel: matched ? matched.label : prev.vehicleLabel,
		}));
	}

	const filtered =
		filter === 'ALL' ? bookings : bookings.filter((b) => b.status === filter);

	async function handleCreateNew(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setNotice(null);

		try {
			const res = await fetch('/api/admin/bookings', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					...form,
					vehicleId: form.vehicleId || null,
					driverId: form.driverId || null,
					endDate: form.endDate || null,
					message: form.message || null,
					quotedAmount: form.quotedAmount || null,
					adminNote: form.adminNote || null,
				}),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Could not create booking.' });
			} else {
				const created: AdminBookingItem = data.booking;
				setBookings((prev) => [created, ...prev]);
				setActiveId(created.id);
				setForm(bookingToFormState(created));
				setNotice({ type: 'ok', text: `Created booking for ${created.customerName}.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error while creating booking.' });
		} finally {
			setBusy(false);
		}
	}

	async function runUpdate(emailAction?: 'QUOTE' | 'CONFIRM' | 'DECLINE'): Promise<AdminBookingItem | null> {
		if (!active) return null;
		setBusy(true);
		setNotice(null);

		try {
			const res = await fetch(`/api/admin/bookings/${active.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					customerName: form.customerName,
					email: form.email,
					phone: form.phone,
					vehicleId: form.vehicleId || null,
					vehicleLabel: form.vehicleLabel,
					driverId: form.driverId || null,
					pickupLocation: form.pickupLocation,
					dropoffLocation: form.dropoffLocation,
					startDate: form.startDate,
					endDate: form.endDate || null,
					adults: Number(form.adults),
					kids: Number(form.kids),
					message: form.message || null,
					status: form.status,
					quotedAmount: form.quotedAmount || null,
					adminNote: form.adminNote || null,
					emailAction,
					customerMessage: customerMessage || undefined,
				}),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to update booking.' });
				return null;
			} else {
				const updated: AdminBookingItem = data.booking;
				setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
				setForm(bookingToFormState(updated));
				if (emailAction) {
					if (data.emailResult?.sent) {
						setNotice({
							type: 'ok',
							text: `All booking details saved (${updated.status}) and email sent to ${updated.email}.`,
						});
					} else {
						setNotice({
							type: 'err',
							text: `Booking details saved (${updated.status}), but email was not sent: ${
								data.emailResult?.error || 'Check SMTP settings.'
							}`,
						});
					}
				} else {
					setNotice({ type: 'ok', text: 'All booking details updated and saved.' });
				}
				return updated;
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error while updating booking.' });
			return null;
		} finally {
			setBusy(false);
		}
	}

	function resolveSelectedDriver(saved?: AdminBookingItem | null) {
		if (saved?.driver) return saved.driver;
		if (!form.driverId) return null;
		return driverOptions.find((d) => d.id === form.driverId) || active?.driver || null;
	}

	function buildCurrentPdfPayload(saved?: AdminBookingItem | null): BookingPdfPayload {
		const assignedDriver = resolveSelectedDriver(saved);
		if (saved) {
			return {
				id: saved.id,
				customerName: saved.customerName,
				email: saved.email,
				phone: saved.phone,
				vehicleLabel: saved.vehicleLabel,
				pickupLocation: saved.pickupLocation,
				dropoffLocation: saved.dropoffLocation,
				startDate: saved.startDate,
				endDate: saved.endDate,
				adults: saved.adults,
				kids: saved.kids,
				status: saved.status,
				quotedAmount: saved.quotedAmount,
				message: saved.message,
				customerNote: customerMessage || null,
				driver: assignedDriver,
			};
		}

		return {
			id: active?.id,
			customerName: form.customerName,
			email: form.email,
			phone: form.phone,
			vehicleLabel: form.vehicleLabel,
			pickupLocation: form.pickupLocation,
			dropoffLocation: form.dropoffLocation,
			startDate: form.startDate,
			endDate: form.endDate || null,
			adults: Number(form.adults),
			kids: Number(form.kids),
			status: form.status,
			quotedAmount: form.quotedAmount || null,
			message: form.message || null,
			customerNote: customerMessage || null,
			driver: assignedDriver,
		};
	}

	async function handleSaveAndDownloadPdf() {
		if (active) {
			const updated = await runUpdate();
			if (!updated) return;
			const fileName = await downloadBookingPdf(buildCurrentPdfPayload(updated), brandInfo);
			setNotice({
				type: 'ok',
				text: `Booking saved and PDF downloaded (${fileName}). Click "Open in WhatsApp" to send it to the client.`,
			});
		} else {
			const fileName = await downloadBookingPdf(buildCurrentPdfPayload(), brandInfo);
			setNotice({
				type: 'ok',
				text: `PDF downloaded (${fileName}).`,
			});
		}
	}

	async function handleDownloadPdfOnly() {
		const fileName = await downloadBookingPdf(buildCurrentPdfPayload(), brandInfo);
		setNotice({
			type: 'ok',
			text: `PDF downloaded (${fileName}). Click "Open in WhatsApp" to attach and send it.`,
		});
	}

	function handleOpenWhatsApp() {
		const url = buildBookingWhatsAppUrl(buildCurrentPdfPayload(), brandInfo);
		if (!url) {
			setNotice({
				type: 'err',
				text: 'Please enter a valid client Phone / WhatsApp number first.',
			});
			return;
		}
		window.open(url, '_blank', 'noopener,noreferrer');
	}

	async function handleDelete(b: AdminBookingItem) {
		if (!confirm(`Delete booking from "${b.customerName}"?`)) return;
		const res = await fetch(`/api/admin/bookings/${b.id}`, { method: 'DELETE' });
		if (res.ok) {
			setBookings((prev) => prev.filter((item) => item.id !== b.id));
			if (activeId === b.id) setActiveId(null);
		}
	}

	return (
		<div className="adm-stack">
			{!smtpConfigured && (
				<div className="adm-setup-notice">
					<strong>Tip:</strong> Configure your Gmail SMTP address &amp; App Password under{' '}
					<a href="/admin/settings" style={{ textDecoration: 'underline', fontWeight: 700 }}>
						Brand &amp; Settings → Email SMTP
					</a>{' '}
					to send 1-click Quote and Confirmation emails directly to travelers.
				</div>
			)}

			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: 12,
				}}
			>
				<div className="adm-tabs">
					{STATUS_FILTERS.map((st) => {
						const count =
							st === 'ALL' ? bookings.length : bookings.filter((b) => b.status === st).length;
						return (
							<button
								key={st}
								type="button"
								onClick={() => setFilter(st)}
								className={`adm-tab ${filter === st ? 'is-active' : ''}`}
							>
								<span>{st}</span>
								<span className="adm-pill" style={{ padding: '1px 7px' }}>
									{count}
								</span>
							</button>
						);
					})}
				</div>

				<button type="button" onClick={startNewBooking} className="adm-btn adm-btn-primary">
					<Plus size={16} />
					<span>Add Manual Booking</span>
				</button>
			</div>

			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			{(active || activeId === 'new') && (
				<form
					onSubmit={(e) => {
						if (activeId === 'new') {
							void handleCreateNew(e);
						} else {
							e.preventDefault();
							void runUpdate();
						}
					}}
					className="adm-card adm-stack"
					style={{ borderColor: 'var(--accent)' }}
				>
					<div className="adm-card-head">
						<div>
							<span className="adm-kicker">
								{activeId === 'new' ? 'NEW MANUAL RESERVATION' : 'EDIT RESERVATION DETAILS'}
							</span>
							<h2>
								{form.customerName || 'New Traveler'} — {form.pickupLocation || 'Pickup'} →{' '}
								{form.dropoffLocation || 'Drop-off'}
							</h2>
							{active && (
								<p>
									Submitted {new Date(active.createdAt).toLocaleString('en-GB')}
									{active.respondedAt
										? ` · Last emailed ${new Date(active.respondedAt).toLocaleString('en-GB')} by ${
												active.respondedBy || 'Admin'
											}`
										: ''}
								</p>
							)}
						</div>
						<button
							type="button"
							onClick={() => setActiveId(null)}
							className="adm-btn adm-btn-ghost adm-btn-sm"
						>
							<X size={15} /> Close
						</button>
					</div>

					{/* Traveler Contact Details */}
					<div className="adm-grid-3">
						<label className="adm-field">
							<span>Traveler Full Name *</span>
							<input
								className="adm-input"
								required
								value={form.customerName}
								onChange={(e) => setForm({ ...form, customerName: e.target.value })}
								placeholder="Traveler name"
							/>
						</label>
						<label className="adm-field">
							<span>Customer Email *</span>
							<input
								type="email"
								className="adm-input"
								required
								value={form.email}
								onChange={(e) => setForm({ ...form, email: e.target.value })}
								placeholder="traveler@example.com"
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
					</div>

					{/* Route Locations with Map Picker */}
					<div className="adm-grid-2">
						<div className="adm-field">
							<span>Pickup Location *</span>
							<div style={{ display: 'flex', gap: 8 }}>
								<input
									className="adm-input"
									required
									value={form.pickupLocation}
									onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
									placeholder="Bandaranaike International Airport (CMB)"
								/>
								<button
									type="button"
									onClick={() => setPickerTarget('pickup')}
									className="adm-btn adm-btn-secondary"
								>
									<MapPin size={15} />
									<span>Map</span>
								</button>
							</div>
						</div>

						<div className="adm-field">
							<span>Drop-off / Destination *</span>
							<div style={{ display: 'flex', gap: 8 }}>
								<input
									className="adm-input"
									required
									value={form.dropoffLocation}
									onChange={(e) => setForm({ ...form, dropoffLocation: e.target.value })}
									placeholder="Arugam Bay, Ella, Galle Fort..."
								/>
								<button
									type="button"
									onClick={() => setPickerTarget('dropoff')}
									className="adm-btn adm-btn-secondary"
								>
									<MapPin size={15} />
									<span>Map</span>
								</button>
							</div>
						</div>
					</div>

					{/* Vehicle, Dates & Passengers */}
					<div className="adm-grid-3">
						<label className="adm-field">
							<span>Select Fleet Vehicle</span>
							<select
								className="adm-select"
								value={form.vehicleId}
								onChange={(e) => handleFleetSelect(e.target.value)}
							>
								<option value="">Custom / Manual Vehicle Label</option>
								{vehicleOptions.map((v) => (
									<option key={v.id} value={v.id}>
										{v.label}
									</option>
								))}
							</select>
						</label>

						<label className="adm-field">
							<span>Vehicle Label (Shown on Booking &amp; Email) *</span>
							<input
								className="adm-input"
								required
								value={form.vehicleLabel}
								onChange={(e) => setForm({ ...form, vehicleLabel: e.target.value })}
								placeholder="Sedan (LKR 120/km)"
							/>
						</label>

						<div className="adm-grid-2">
							<label className="adm-field">
								<span>Adults *</span>
								<input
									type="number"
									min={1}
									max={60}
									required
									className="adm-input"
									value={form.adults}
									onChange={(e) => setForm({ ...form, adults: Math.max(1, Number(e.target.value)) })}
								/>
							</label>
							<label className="adm-field">
								<span>Children</span>
								<input
									type="number"
									min={0}
									max={60}
									required
									className="adm-input"
									value={form.kids}
									onChange={(e) => setForm({ ...form, kids: Math.max(0, Number(e.target.value)) })}
								/>
							</label>
						</div>
					</div>

					<div className="adm-grid-3">
						<label className="adm-field">
							<span>Start / Pickup Date *</span>
							<input
								type="date"
								required
								className="adm-input"
								value={form.startDate}
								onChange={(e) => setForm({ ...form, startDate: e.target.value })}
							/>
						</label>

						<div className="adm-field">
							<span>End Date (Optional — blank for One-way / Day)</span>
							<div style={{ display: 'flex', gap: 8 }}>
								<input
									type="date"
									min={form.startDate}
									className="adm-input"
									value={form.endDate}
									onChange={(e) => setForm({ ...form, endDate: e.target.value })}
								/>
								{form.endDate && (
									<button
										type="button"
										onClick={() => setForm({ ...form, endDate: '' })}
										className="adm-btn adm-btn-ghost adm-btn-sm"
										title="Clear end date (set to One-way / Day)"
									>
										Clear
									</button>
								)}
							</div>
						</div>

						<label className="adm-field">
							<span>Booking Status</span>
							<select
								className="adm-select"
								value={form.status}
								onChange={(e) =>
									setForm({ ...form, status: e.target.value as AdminBookingItem['status'] })
								}
							>
								<option value="NEW">NEW</option>
								<option value="QUOTED">QUOTED</option>
								<option value="CONFIRMED">CONFIRMED</option>
								<option value="COMPLETED">COMPLETED</option>
								<option value="CANCELLED">CANCELLED</option>
							</select>
						</label>
					</div>

					{/* Assigned Driver Selection */}
					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Assign Driver (Included in Email, PDF &amp; WhatsApp)</span>
							<select
								className="adm-select"
								value={form.driverId}
								onChange={(e) => setForm({ ...form, driverId: e.target.value })}
							>
								<option value="">No driver assigned yet</option>
								{driverOptions.map((d) => (
									<option key={d.id} value={d.id}>
										{d.name} ({d.phone}){!d.isActive ? ' [Inactive]' : ''}
									</option>
								))}
							</select>
						</label>

						<div className="adm-field">
							<span>Selected Driver Preview</span>
							{(() => {
								const sel = resolveSelectedDriver();
								if (!sel) {
									return (
										<div className="adm-subtext" style={{ paddingTop: 10 }}>
											Select a driver from the dropdown, or add drivers under{' '}
											<a href="/admin/drivers" style={{ textDecoration: 'underline', fontWeight: 600 }}>
												Drivers
											</a>
											.
										</div>
									);
								}
								return (
									<div
										style={{
											display: 'flex',
											alignItems: 'center',
											gap: 10,
											padding: '6px 10px',
											borderRadius: 10,
											border: '1px solid var(--border, #e5e7eb)',
											background: '#fafafa',
										}}
									>
										{sel.photoUrl && (
											<img
												src={sel.photoUrl}
												alt={sel.name}
												style={{
													width: 34,
													height: 34,
													borderRadius: '50%',
													objectFit: 'cover',
												}}
											/>
										)}
										<div style={{ fontSize: 13 }}>
											<strong>{sel.name}</strong> · {sel.phone}
											{sel.licenseNumber ? (
												<div className="adm-subtext">License: {sel.licenseNumber}</div>
											) : null}
										</div>
									</div>
								);
							})()}
						</div>
					</div>

					{/* Quote & Notes */}
					<div className="adm-grid-2">
						<label className="adm-field">
							<span>Quoted Fare (e.g. LKR 24,500 or USD 85)</span>
							<input
								className="adm-input"
								value={form.quotedAmount}
								onChange={(e) => setForm({ ...form, quotedAmount: e.target.value })}
								placeholder="LKR 24,500 (All-inclusive)"
							/>
						</label>

						<label className="adm-field">
							<span>Traveler Notes / Special Requests</span>
							<input
								className="adm-input"
								value={form.message}
								onChange={(e) => setForm({ ...form, message: e.target.value })}
								placeholder="Flight number, child seat, sightseeing stops..."
							/>
						</label>

						<label className="adm-field">
							<span>Internal Admin Notes</span>
							<textarea
								className="adm-textarea"
								rows={2}
								value={form.adminNote}
								onChange={(e) => setForm({ ...form, adminNote: e.target.value })}
								placeholder="Assigned driver Nimal, flight UL 504..."
							/>
						</label>

						{activeId !== 'new' && (
							<label className="adm-field">
								<span>Optional Personal Note (Included in Email, PDF &amp; WhatsApp)</span>
								<textarea
									className="adm-textarea"
									rows={2}
									value={customerMessage}
									onChange={(e) => setCustomerMessage(e.target.value)}
									placeholder="Our driver will meet you at CMB Arrivals paging board with your name..."
								/>
							</label>
						)}
					</div>

					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
						<button type="submit" disabled={busy} className="adm-btn adm-btn-dark">
							<Save size={15} />
							<span>
								{busy
									? 'Saving...'
									: activeId === 'new'
										? 'Create Booking'
										: 'Save All Changes'}
							</span>
						</button>

						{activeId !== 'new' && (
							<>
								<button
									type="button"
									disabled={busy}
									onClick={() => runUpdate('QUOTE')}
									className="adm-btn adm-btn-primary"
								>
									<Send size={15} />
									<span>Save &amp; Send Quote Email</span>
								</button>
								<button
									type="button"
									disabled={busy}
									onClick={() => runUpdate('CONFIRM')}
									className="adm-btn"
									style={{ background: '#16a34a', color: '#fff' }}
								>
									<CheckCircle2 size={15} />
									<span>Save, Confirm &amp; Email Traveler</span>
								</button>
								<button
									type="button"
									disabled={busy}
									onClick={() => runUpdate('DECLINE')}
									className="adm-btn adm-btn-danger"
								>
									<XCircle size={15} />
									<span>Decline &amp; Email</span>
								</button>
							</>
						)}
					</div>

					{/* WhatsApp & PDF Section */}
					<div
						style={{
							borderTop: '1px solid var(--border, #e5e7eb)',
							paddingTop: 14,
							marginTop: 4,
							display: 'flex',
							flexDirection: 'column',
							gap: 10,
						}}
					>
						<div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
							<span className="adm-kicker" style={{ margin: 0 }}>
								WHATSAPP &amp; PDF DISPATCH
							</span>
							<span className="adm-subtext">
								Save &amp; download the booking PDF, then open WhatsApp to attach and send it to{' '}
								<strong>{form.phone || 'the client'}</strong>.
							</span>
						</div>

						<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
							{activeId !== 'new' && (
								<button
									type="button"
									disabled={busy}
									onClick={handleSaveAndDownloadPdf}
									className="adm-btn adm-btn-secondary"
								>
									<FileDown size={15} />
									<span>{busy ? 'Saving...' : 'Save & Download PDF'}</span>
								</button>
							)}
							<button
								type="button"
								disabled={busy}
								onClick={handleDownloadPdfOnly}
								className="adm-btn adm-btn-ghost"
							>
								<FileDown size={15} />
								<span>Download Booking PDF</span>
							</button>
							<button
								type="button"
								disabled={busy || !form.phone.trim()}
								onClick={handleOpenWhatsApp}
								className="adm-btn"
								style={{ background: '#25D366', color: '#fff' }}
							>
								<MessageCircle size={15} />
								<span>Open Client in WhatsApp</span>
							</button>
						</div>
					</div>
				</form>
			)}

			<div className="adm-card">
				<div className="adm-table-wrap">
					<table className="adm-table">
						<thead>
							<tr>
								<th>Traveler</th>
								<th>Route</th>
								<th>Vehicle &amp; Dates</th>
								<th>Quote</th>
								<th>Status</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map((b) => (
								<tr key={b.id}>
									<td>
										<strong>{b.customerName}</strong>
										<div className="adm-subtext">
											{b.email} · {b.phone}
										</div>
									</td>
									<td>
										{b.pickupLocation} → {b.dropoffLocation}
										<div className="adm-subtext">
											{b.adults} Adult(s){b.kids > 0 ? `, ${b.kids} Child(ren)` : ''}
										</div>
									</td>
									<td>
										{b.vehicleLabel}
										<div className="adm-subtext">
											{new Date(b.startDate).toLocaleDateString('en-GB')}
											{b.endDate ? ` → ${new Date(b.endDate).toLocaleDateString('en-GB')}` : ''}
										</div>
										{b.driver && (
											<div className="adm-subtext">
												Driver: <strong>{b.driver.name}</strong>
											</div>
										)}
									</td>
									<td>{b.quotedAmount || <span className="adm-subtext">—</span>}</td>
									<td>
										<span className={`adm-pill adm-status-${b.status.toLowerCase()}`}>
											{b.status}
										</span>
									</td>
									<td>
										<div className="adm-row-actions">
											<button
												type="button"
												onClick={() => selectBooking(b)}
												className="adm-btn adm-btn-secondary adm-btn-sm"
											>
												<Pencil size={14} /> Edit All
											</button>
											<button
												type="button"
												onClick={() => handleDelete(b)}
												className="adm-btn adm-btn-danger adm-btn-sm"
											>
												<Trash2 size={14} />
											</button>
										</div>
									</td>
								</tr>
							))}
							{filtered.length === 0 && (
								<tr>
									<td colSpan={6} className="adm-empty-cell">
										No bookings match this filter.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>

			{pickerTarget && (
				<SriLankaLocationPicker
					title={
						pickerTarget === 'pickup'
							? 'Select Pickup Location'
							: 'Select Drop-off / Destination'
					}
					initialValue={pickerTarget === 'pickup' ? form.pickupLocation : form.dropoffLocation}
					onSelect={(loc) => {
						if (pickerTarget === 'pickup') {
							setForm((prev) => ({ ...prev, pickupLocation: loc }));
						} else {
							setForm((prev) => ({ ...prev, dropoffLocation: loc }));
						}
						setPickerTarget(null);
					}}
					onClose={() => setPickerTarget(null)}
				/>
			)}
		</div>
	);
}
