'use client';

import { useState } from 'react';
import { MapPin, CheckCircle2, ArrowUpRight, MessageCircle } from 'lucide-react';
import type { VehicleRecord } from '@/lib/transport-data';
import { SriLankaLocationPicker } from './sri-lanka-location-picker';

interface BookingFormProps {
	vehicles: VehicleRecord[];
	initialVehicleSlug?: string;
	initialPickup?: string;
	initialDropoff?: string;
	initialNote?: string;
	contextBanner?: string | null;
	whatsappNumber?: string | null;
}

export function BookingForm({
	vehicles,
	initialVehicleSlug = '',
	initialPickup = 'Bandaranaike International Airport (CMB)',
	initialDropoff = '',
	initialNote = '',
	contextBanner = null,
	whatsappNumber = null,
}: BookingFormProps) {
	const defaultVehicle =
		vehicles.find((v) => v.slug === initialVehicleSlug) || vehicles[0] || null;

	const [customerName, setCustomerName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [selectedVehicleSlug, setSelectedVehicleSlug] = useState(defaultVehicle?.slug || '');
	const [pickupLocation, setPickupLocation] = useState(initialPickup);
	const [dropoffLocation, setDropoffLocation] = useState(initialDropoff);
	const [startDate, setStartDate] = useState(() => {
		const tomorrow = new Date(Date.now() + 86400000);
		return tomorrow.toISOString().slice(0, 10);
	});
	const [endDate, setEndDate] = useState('');
	const [adults, setAdults] = useState(2);
	const [kids, setKids] = useState(0);
	const [message, setMessage] = useState(initialNote);

	const [pickerTarget, setPickerTarget] = useState<'pickup' | 'dropoff' | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState('');
	const [submittedRef, setSubmittedRef] = useState<string | null>(null);

	const activeVehicle = vehicles.find((v) => v.slug === selectedVehicleSlug) || defaultVehicle;
	const vehicleLabel = activeVehicle
		? `${activeVehicle.name} (${activeVehicle.currency} ${activeVehicle.ratePerKm}/km)`
		: 'Private Vehicle';

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError('');
		setSubmitting(true);

		try {
			const res = await fetch('/api/bookings', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					customerName,
					email,
					phone,
					vehicleSlug: activeVehicle?.slug,
					vehicleLabel,
					pickupLocation,
					dropoffLocation,
					startDate,
					endDate: endDate || null,
					adults,
					kids,
					message: message || null,
				}),
			});

			const data = await res.json();
			if (!res.ok) {
				setError(data.error || 'Could not submit your booking request.');
			} else {
				setSubmittedRef(data.booking?.reference || 'RECEIVED');
			}
		} catch {
			setError('Network error while submitting your booking.');
		} finally {
			setSubmitting(false);
		}
	}

	if (submittedRef) {
		const digits = whatsappNumber ? whatsappNumber.replace(/[^0-9]/g, '') : '';
		const waMsg = encodeURIComponent(
			`Hello! I just submitted ride booking #${submittedRef} (${pickupLocation} → ${dropoffLocation} on ${startDate}).`
		);

		return (
			<div className="lr-booking-card" style={{ textAlign: 'center', padding: '48px 28px' }}>
				<CheckCircle2 size={48} color="#16a34a" style={{ margin: '0 auto 14px' }} />
				<span className="lr-kicker">BOOKING REQUEST RECEIVED</span>
				<h2 style={{ margin: '8px 0 10px', fontSize: 30 }}>
					Thank you, {customerName}!
				</h2>
				<p style={{ maxWidth: 520, margin: '0 auto 20px', color: 'var(--ink-muted)' }}>
					Your trip reference is <strong>#{submittedRef}</strong> ({pickupLocation} →{' '}
					{dropoffLocation}). Our travel coordinator will review your route and reply shortly with
					your confirmed quote.
				</p>
				<div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
					{digits && (
						<a
							href={`https://wa.me/${digits}?text=${waMsg}`}
							target="_blank"
							rel="noreferrer"
							className="lr-btn"
							style={{ background: '#16a34a', color: '#fff' }}
						>
							<MessageCircle size={16} />
							<span>Chat on WhatsApp Now</span>
						</a>
					)}
					<button
						type="button"
						onClick={() => setSubmittedRef(null)}
						className="lr-btn lr-btn-outline"
					>
						Plan Another Ride
					</button>
				</div>
			</div>
		);
	}

	return (
		<>
			<form onSubmit={handleSubmit} className="lr-booking-card">
				{contextBanner && (
					<div
						style={{
							marginBottom: 22,
							padding: '12px 16px',
							borderRadius: 'var(--radius-sm)',
							background: 'var(--surface-cream)',
							borderLeft: '4px solid var(--accent)',
							fontSize: 14,
						}}
					>
						<strong>Pre-selected itinerary:</strong> {contextBanner}
					</div>
				)}

				<div className="lr-form-grid">
					<div className="lr-field">
						<label htmlFor="bk-name">Full Name *</label>
						<input
							id="bk-name"
							className="lr-input"
							required
							placeholder="Alex Morgan"
							value={customerName}
							onChange={(e) => setCustomerName(e.target.value)}
						/>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-email">Email Address *</label>
						<input
							id="bk-email"
							type="email"
							className="lr-input"
							required
							placeholder="alex@example.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-phone">Phone / WhatsApp Number *</label>
						<input
							id="bk-phone"
							className="lr-input"
							required
							placeholder="+44 7700 900123"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
						/>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-vehicle">Preferred Vehicle *</label>
						<select
							id="bk-vehicle"
							className="lr-select"
							value={selectedVehicleSlug}
							onChange={(e) => setSelectedVehicleSlug(e.target.value)}
						>
							{vehicles.map((v) => (
								<option key={v.slug} value={v.slug}>
									{v.name} — {v.subtitle} ({v.currency} {v.ratePerKm}/km · up to {v.seats} seats)
								</option>
							))}
						</select>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-pickup">Pickup Location *</label>
						<div className="lr-location-input-row">
							<input
								id="bk-pickup"
								className="lr-input"
								required
								placeholder="Airport (CMB), Colombo hotel, etc."
								value={pickupLocation}
								onChange={(e) => setPickupLocation(e.target.value)}
							/>
							<button
								type="button"
								onClick={() => setPickerTarget('pickup')}
								className="lr-map-btn"
							>
								<MapPin size={15} color="var(--accent)" />
								<span>Map</span>
							</button>
						</div>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-dropoff">Drop-off / Destination *</label>
						<div className="lr-location-input-row">
							<input
								id="bk-dropoff"
								className="lr-input"
								required
								placeholder="Ella, Galle Fort, Sigiriya, Round Tour..."
								value={dropoffLocation}
								onChange={(e) => setDropoffLocation(e.target.value)}
							/>
							<button
								type="button"
								onClick={() => setPickerTarget('dropoff')}
								className="lr-map-btn"
							>
								<MapPin size={15} color="var(--accent)" />
								<span>Map</span>
							</button>
						</div>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-start">Pickup / Start Date *</label>
						<input
							id="bk-start"
							type="date"
							className="lr-input"
							required
							value={startDate}
							onChange={(e) => setStartDate(e.target.value)}
						/>
					</div>

					<div className="lr-field">
						<label htmlFor="bk-end">End Date (optional for multi-day tours)</label>
						<input
							id="bk-end"
							type="date"
							className="lr-input"
							min={startDate}
							value={endDate}
							onChange={(e) => setEndDate(e.target.value)}
						/>
					</div>

					<div className="lr-field">
						<span className="lr-field-label">Adults</span>
						<div className="lr-counter-row">
							<span>{adults} Adult(s)</span>
							<div className="lr-counter-btns">
								<button
									type="button"
									onClick={() => setAdults((n) => Math.max(1, n - 1))}
									aria-label="Decrease adults"
								>
									−
								</button>
								<button
									type="button"
									onClick={() => setAdults((n) => Math.min(30, n + 1))}
									aria-label="Increase adults"
								>
									+
								</button>
							</div>
						</div>
					</div>

					<div className="lr-field">
						<span className="lr-field-label">Children</span>
						<div className="lr-counter-row">
							<span>{kids} Child(ren)</span>
							<div className="lr-counter-btns">
								<button
									type="button"
									onClick={() => setKids((n) => Math.max(0, n - 1))}
									aria-label="Decrease children"
								>
									−
								</button>
								<button
									type="button"
									onClick={() => setKids((n) => Math.min(20, n + 1))}
									aria-label="Increase children"
								>
									+
								</button>
							</div>
						</div>
					</div>

					<div className="lr-field lr-field-full">
						<label htmlFor="bk-msg">Flight Number, Child Seats, or Custom Itinerary Notes</label>
						<textarea
							id="bk-msg"
							className="lr-textarea"
							rows={4}
							placeholder="Share flight arrival time, intermediate sightseeing stops, surfboards, or hotel names..."
							value={message}
							onChange={(e) => setMessage(e.target.value)}
						/>
					</div>
				</div>

				{error && (
					<div
						style={{
							marginTop: 16,
							padding: '12px 16px',
							borderRadius: 12,
							background: '#fef2f2',
							color: '#991b1b',
							fontSize: 14,
						}}
					>
						{error}
					</div>
				)}

				<div
					style={{
						marginTop: 24,
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 16,
					}}
				>
					<span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
						No upfront card charge · Fast quote confirmation via Email &amp; WhatsApp
					</span>
					<button type="submit" disabled={submitting} className="lr-btn lr-btn-accent">
						<span>{submitting ? 'Submitting Request...' : 'Request Ride Quote'}</span>
						<ArrowUpRight size={16} />
					</button>
				</div>
			</form>

			{pickerTarget && (
				<SriLankaLocationPicker
					title={
						pickerTarget === 'pickup'
							? 'Select Pickup Location in Sri Lanka'
							: 'Select Drop-off Location in Sri Lanka'
					}
					initialValue={pickerTarget === 'pickup' ? pickupLocation : dropoffLocation}
					onSelect={(loc) => {
						if (pickerTarget === 'pickup') setPickupLocation(loc);
						else setDropoffLocation(loc);
						setPickerTarget(null);
					}}
					onClose={() => setPickerTarget(null)}
				/>
			)}
		</>
	);
}
