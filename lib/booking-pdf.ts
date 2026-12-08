import { jsPDF } from 'jspdf';

export interface BookingPdfPayload {
	id?: string;
	customerName: string;
	email: string;
	phone: string;
	vehicleLabel: string;
	pickupLocation: string;
	dropoffLocation: string;
	startDate: string;
	endDate?: string | null;
	adults: number;
	kids: number;
	status: string;
	quotedAmount?: string | null;
	message?: string | null;
	customerNote?: string | null;
}

export interface BookingBrandInfo {
	appName: string;
	tagline?: string | null;
	phonePrimary?: string | null;
	contactEmail?: string | null;
	officeAddress?: string | null;
}

function formatDisplayDate(value?: string | null): string {
	if (!value) return '—';
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value;
	return d.toLocaleDateString('en-GB', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
	});
}

function sanitizeFilenamePart(value: string): string {
	return (
		value
			.trim()
			.replace(/[^a-zA-Z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 40) || 'Traveler'
	);
}

/**
 * Normalizes a phone number into international digits suitable for wa.me links.
 * Handles Sri Lankan local numbers starting with 0 (e.g. 0771234567 -> 94771234567).
 */
export function normalizeWhatsAppDigits(rawPhone: string): string {
	let digits = rawPhone.replace(/[^\d+]/g, '');
	if (digits.startsWith('+')) {
		digits = digits.slice(1);
	} else if (digits.startsWith('00')) {
		digits = digits.slice(2);
	} else if (digits.startsWith('0') && digits.length === 10) {
		digits = `94${digits.slice(1)}`;
	}
	return digits.replace(/\D/g, '');
}

export function buildBookingWhatsAppUrl(
	booking: BookingPdfPayload,
	brand: BookingBrandInfo
): string | null {
	const digits = normalizeWhatsAppDigits(booking.phone);
	if (!digits) return null;

	const dateText = booking.endDate
		? `${formatDisplayDate(booking.startDate)} to ${formatDisplayDate(booking.endDate)}`
		: `${formatDisplayDate(booking.startDate)} (One-way / Day)`;

	const passengers = `${booking.adults} Adult${booking.adults === 1 ? '' : 's'}${
		booking.kids > 0 ? `, ${booking.kids} Child${booking.kids === 1 ? '' : 'ren'}` : ''
	}`;

	const lines = [
		`Hello ${booking.customerName || 'Traveler'},`,
		`Greetings from *${brand.appName}*! Here are your booking details (${booking.status}):`,
		'',
		`*Pickup:* ${booking.pickupLocation}`,
		`*Drop-off:* ${booking.dropoffLocation}`,
		`*Date:* ${dateText}`,
		`*Vehicle:* ${booking.vehicleLabel}`,
		`*Passengers:* ${passengers}`,
	];

	if (booking.quotedAmount?.trim()) {
		lines.push(`*Quoted Fare:* ${booking.quotedAmount.trim()}`);
	}

	if (booking.customerNote?.trim()) {
		lines.push('', `*Note:* ${booking.customerNote.trim()}`);
	}

	lines.push('', 'Please find your booking summary PDF attached. Let us know if you need any changes!');

	return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function downloadBookingPdf(
	booking: BookingPdfPayload,
	brand: BookingBrandInfo
): string {
	const doc = new jsPDF({ unit: 'pt', format: 'a4' });
	const pageWidth = doc.internal.pageSize.getWidth();
	const margin = 44;
	const contentWidth = pageWidth - margin * 2;

	// Header Banner
	doc.setFillColor(17, 24, 39); // dark slate
	doc.rect(0, 0, pageWidth, 96, 'F');

	// Accent strip
	doc.setFillColor(234, 88, 12); // brand orange
	doc.rect(0, 96, pageWidth, 4, 'F');

	doc.setTextColor(255, 255, 255);
	doc.setFont('helvetica', 'bold');
	doc.setFontSize(20);
	doc.text(brand.appName || 'Lanka Rides', margin, 42);

	doc.setFont('helvetica', 'normal');
	doc.setFontSize(9.5);
	doc.setTextColor(209, 213, 219);
	if (brand.tagline) {
		doc.text(brand.tagline, margin, 60);
	}
	const contactLine = [brand.phonePrimary, brand.contactEmail].filter(Boolean).join('  |  ');
	if (contactLine) {
		doc.text(contactLine, margin, 76);
	}

	// Right-side title & status
	doc.setTextColor(255, 255, 255);
	doc.setFont('helvetica', 'bold');
	doc.setFontSize(13);
	doc.text('BOOKING DETAILS', pageWidth - margin, 42, { align: 'right' });

	doc.setFont('helvetica', 'normal');
	doc.setFontSize(9.5);
	doc.setTextColor(253, 186, 116);
	doc.text(`Status: ${booking.status}`, pageWidth - margin, 60, { align: 'right' });

	doc.setTextColor(209, 213, 219);
	const refCode = booking.id ? booking.id.slice(-8).toUpperCase() : 'DRAFT';
	doc.text(`Ref: #${refCode}`, pageWidth - margin, 76, { align: 'right' });

	let y = 128;

	const drawSectionTitle = (title: string) => {
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(10.5);
		doc.setTextColor(234, 88, 12);
		doc.text(title.toUpperCase(), margin, y);
		y += 6;
		doc.setDrawColor(229, 231, 235);
		doc.setLineWidth(0.75);
		doc.line(margin, y, pageWidth - margin, y);
		y += 18;
	};

	const drawFieldRow = (label: string, value: string) => {
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9.5);
		doc.setTextColor(75, 85, 99);
		doc.text(label, margin, y);

		doc.setFont('helvetica', 'normal');
		doc.setFontSize(10.5);
		doc.setTextColor(17, 24, 39);
		const wrapped = doc.splitTextToSize(value || '—', contentWidth - 150);
		doc.text(wrapped, margin + 150, y);
		y += Math.max(20, wrapped.length * 14 + 6);
	};

	// Traveler Details
	drawSectionTitle('Traveler Information');
	drawFieldRow('Traveler Name', booking.customerName);
	drawFieldRow('Phone / WhatsApp', booking.phone);
	drawFieldRow('Email Address', booking.email);
	y += 10;

	// Trip Details
	drawSectionTitle('Trip & Vehicle Details');
	drawFieldRow('Pickup Location', booking.pickupLocation);
	drawFieldRow('Drop-off / Destination', booking.dropoffLocation);
	drawFieldRow('Start / Pickup Date', formatDisplayDate(booking.startDate));
	drawFieldRow(
		'End Date',
		booking.endDate ? formatDisplayDate(booking.endDate) : 'One-way / Day Trip'
	);
	drawFieldRow('Vehicle', booking.vehicleLabel);
	drawFieldRow(
		'Passengers',
		`${booking.adults} Adult${booking.adults === 1 ? '' : 's'}${
			booking.kids > 0 ? `, ${booking.kids} Child${booking.kids === 1 ? '' : 'ren'}` : ''
		}`
	);
	y += 10;

	// Fare Highlight Box
	drawSectionTitle('Quote & Fare Summary');
	doc.setFillColor(255, 247, 237);
	doc.setDrawColor(253, 186, 116);
	doc.roundedRect(margin, y - 6, contentWidth, 44, 6, 6, 'FD');

	doc.setFont('helvetica', 'bold');
	doc.setFontSize(10);
	doc.setTextColor(154, 52, 18);
	doc.text('QUOTED FARE', margin + 16, y + 12);

	doc.setFont('helvetica', 'bold');
	doc.setFontSize(15);
	doc.setTextColor(17, 24, 39);
	doc.text(booking.quotedAmount?.trim() || 'To be confirmed', margin + 16, y + 30);

	doc.setFont('helvetica', 'bold');
	doc.setFontSize(10);
	doc.setTextColor(154, 52, 18);
	doc.text(`STATUS: ${booking.status}`, pageWidth - margin - 16, y + 20, { align: 'right' });

	y += 58;

	// Notes (Traveler requests & Personal note)
	if (booking.message?.trim() || booking.customerNote?.trim()) {
		drawSectionTitle('Notes & Instructions');
		if (booking.message?.trim()) {
			drawFieldRow('Traveler Requests', booking.message.trim());
		}
		if (booking.customerNote?.trim()) {
			drawFieldRow('Note from Team', booking.customerNote.trim());
		}
	}

	// Footer
	const footerY = doc.internal.pageSize.getHeight() - 42;
	doc.setDrawColor(229, 231, 235);
	doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
	doc.setFont('helvetica', 'normal');
	doc.setFontSize(8.5);
	doc.setTextColor(107, 114, 128);
	const footerLeft = [brand.appName, brand.officeAddress].filter(Boolean).join(' · ');
	doc.text(footerLeft || 'Thank you for booking with us.', margin, footerY);
	doc.text(
		`Generated on ${new Date().toLocaleDateString('en-GB')}`,
		pageWidth - margin,
		footerY,
		{ align: 'right' }
	);

	const dateSlug = booking.startDate ? booking.startDate.slice(0, 10) : 'booking';
	const fileName = `Booking-${sanitizeFilenamePart(booking.customerName)}-${dateSlug}.pdf`;
	doc.save(fileName);
	return fileName;
}
