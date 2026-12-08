import nodemailer from 'nodemailer';
import { getResolvedSmtpConfig } from './mail-settings';
import { getSiteSettings } from './site-settings';

export type BookingEmailAction = 'QUOTE' | 'CONFIRM' | 'DECLINE';

export interface BookingEmailDriver {
	name: string;
	phone: string;
	languages?: string | null;
	licenseNumber?: string | null;
	photoUrl?: string | null;
}

export interface BookingEmailPayload {
	id: string;
	customerName: string;
	email: string;
	phone: string;
	vehicleLabel: string;
	pickupLocation: string;
	dropoffLocation: string;
	startDate: Date | string;
	endDate?: Date | string | null;
	adults: number;
	kids: number;
	message?: string | null;
	quotedAmount?: string | null;
	driver?: BookingEmailDriver | null;
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function formatDateDisplay(value: Date | string | null | undefined): string {
	if (!value) return 'One-way / Flexible';
	const d = typeof value === 'string' ? new Date(value) : value;
	if (Number.isNaN(d.getTime())) return String(value);
	return d.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

export async function sendBookingDecisionEmail(params: {
	booking: BookingEmailPayload;
	action: BookingEmailAction;
	quotedAmount?: string | null;
	customNote?: string | null;
}): Promise<{ sent: boolean; error?: string }> {
	const smtp = await getResolvedSmtpConfig();
	if (!smtp) {
		return {
			sent: false,
			error: 'Gmail SMTP credentials are not configured yet under Admin → Settings → Email SMTP.',
		};
	}

	const site = await getSiteSettings();
	const accent = site.accentColor || '#f97316';
	const { booking, action, quotedAmount, customNote } = params;

	const subjectMap: Record<BookingEmailAction, string> = {
		QUOTE: `Your Ride Quote from ${smtp.companyName} (${booking.pickupLocation} → ${booking.dropoffLocation})`,
		CONFIRM: `Booking Confirmed — ${smtp.companyName} (${formatDateDisplay(booking.startDate)})`,
		DECLINE: `Update Regarding Your Ride Inquiry — ${smtp.companyName}`,
	};

	const badgeMap: Record<BookingEmailAction, { label: string; color: string }> = {
		QUOTE: { label: 'CUSTOM TRIP QUOTE', color: accent },
		CONFIRM: { label: 'BOOKING CONFIRMED', color: '#16a34a' },
		DECLINE: { label: 'BOOKING UPDATE', color: '#71717a' },
	};

	const introMap: Record<BookingEmailAction, string> = {
		QUOTE: `Thank you for planning your Sri Lanka journey with ${smtp.companyName}. Here is your personalized private ride quote:`,
		CONFIRM: `Great news! Your private vehicle and local driver with ${smtp.companyName} are confirmed for your upcoming journey in Sri Lanka.`,
		DECLINE: `Thank you for contacting ${smtp.companyName}. Unfortunately, we are unable to accommodate your requested vehicle or dates at this time.`,
	};

	const badge = badgeMap[action];
	const effectiveQuote = quotedAmount?.trim() || booking.quotedAmount?.trim() || '';

	const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#f8f6f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e5e7eb;">
    <div style="background:#111111;padding:28px 32px;color:#ffffff;">
      <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${escapeHtml(badge.color)};color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.12em;">
        ${escapeHtml(badge.label)}
      </div>
      <h1 style="margin:14px 0 4px;font-size:24px;color:#ffffff;">${escapeHtml(smtp.companyName)}</h1>
      <p style="margin:0;font-size:13px;color:#a1a1aa;">${escapeHtml(site.tagline)}</p>
    </div>
    <div style="padding:28px 32px;">
      <p style="margin:0 0 14px;font-size:15px;">Ayubowan <strong>${escapeHtml(booking.customerName)}</strong>,</p>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#3f3f46;">${escapeHtml(introMap[action])}</p>

      ${
				effectiveQuote && action !== 'DECLINE'
					? `<div style="margin:0 0 20px;padding:16px 20px;border-radius:14px;background:#fff7ed;border:1px solid #fed7aa;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:#9a3412;text-transform:uppercase;">Quoted Fare</div>
              <div style="font-size:22px;font-weight:800;color:#111111;margin-top:4px;">${escapeHtml(effectiveQuote)}</div>
            </div>`
					: ''
			}

      ${
				customNote?.trim()
					? `<div style="margin:0 0 20px;padding:16px 20px;border-radius:14px;background:#f8f6f2;border-left:4px solid ${escapeHtml(accent)};">
              <div style="font-size:12px;font-weight:700;color:#111111;margin-bottom:6px;">Message from Coordinator</div>
              <div style="font-size:14px;line-height:1.6;color:#3f3f46;white-space:pre-line;">${escapeHtml(customNote.trim())}</div>
            </div>`
					: ''
			}

      <div style="padding:18px 20px;border-radius:14px;background:#fafafa;border:1px solid #e5e7eb;font-size:14px;">
        <div style="font-weight:700;margin-bottom:10px;color:#111111;">Trip Summary</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#3f3f46;">
          <tr><td style="padding:5px 0;color:#71717a;">Pickup:</td><td style="padding:5px 0;font-weight:600;color:#111111;">${escapeHtml(booking.pickupLocation)}</td></tr>
          <tr><td style="padding:5px 0;color:#71717a;">Drop-off:</td><td style="padding:5px 0;font-weight:600;color:#111111;">${escapeHtml(booking.dropoffLocation)}</td></tr>
          <tr><td style="padding:5px 0;color:#71717a;">Vehicle:</td><td style="padding:5px 0;font-weight:600;color:#111111;">${escapeHtml(booking.vehicleLabel)}</td></tr>
          <tr><td style="padding:5px 0;color:#71717a;">Dates:</td><td style="padding:5px 0;font-weight:600;color:#111111;">${escapeHtml(formatDateDisplay(booking.startDate))}${booking.endDate ? ` → ${escapeHtml(formatDateDisplay(booking.endDate))}` : ''}</td></tr>
          <tr><td style="padding:5px 0;color:#71717a;">Passengers:</td><td style="padding:5px 0;font-weight:600;color:#111111;">${booking.adults} Adult(s)${booking.kids > 0 ? `, ${booking.kids} Child(ren)` : ''}</td></tr>
        </table>
      </div>

      ${
				booking.driver && action !== 'DECLINE'
					? `<div style="margin-top:18px;padding:18px 20px;border-radius:14px;background:#fafafa;border:1px solid #e5e7eb;font-size:14px;">
        <div style="font-weight:700;margin-bottom:10px;color:#111111;">Assigned Driver</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#3f3f46;">
          <tr>
            ${
							booking.driver.photoUrl && booking.driver.photoUrl.startsWith('https://')
								? `<td style="width:68px;vertical-align:top;padding-right:14px;">
              <img src="${escapeHtml(booking.driver.photoUrl)}" alt="${escapeHtml(booking.driver.name)}" width="56" height="56" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid ${escapeHtml(accent)};" />
            </td>`
								: ''
						}
            <td style="vertical-align:top;">
              <div style="font-size:15px;font-weight:700;color:#111111;margin-bottom:4px;">${escapeHtml(booking.driver.name)}</div>
              <div style="margin-bottom:3px;"><span style="color:#71717a;">Phone / WhatsApp:</span> <strong style="color:#111111;">${escapeHtml(booking.driver.phone)}</strong></div>
              ${booking.driver.languages ? `<div style="margin-bottom:3px;"><span style="color:#71717a;">Languages:</span> ${escapeHtml(booking.driver.languages)}</div>` : ''}
              ${booking.driver.licenseNumber ? `<div><span style="color:#71717a;">License No:</span> ${escapeHtml(booking.driver.licenseNumber)}</div>` : ''}
            </td>
          </tr>
        </table>
      </div>`
					: ''
			}

      <div style="margin-top:26px;padding-top:18px;border-top:1px solid #e5e7eb;font-size:13px;color:#52525b;line-height:1.6;">
        <strong style="color:#111111;">${escapeHtml(smtp.senderName)}</strong><br/>
        ${escapeHtml(smtp.senderRole)} · ${escapeHtml(smtp.companyName)}<br/>
        ${smtp.officePhone ? `Tel: ${escapeHtml(smtp.officePhone)} ` : ''}${smtp.mobilePhone ? `· WhatsApp/Mobile: ${escapeHtml(smtp.mobilePhone)}` : ''}
        ${smtp.websiteUrl ? `<br/><a href="${escapeHtml(smtp.websiteUrl)}" style="color:${escapeHtml(accent)};text-decoration:none;">${escapeHtml(smtp.websiteUrl)}</a>` : ''}
      </div>
    </div>
  </div>
</body>
</html>`;

	try {
		const transporter = nodemailer.createTransport({
			host: 'smtp.gmail.com',
			port: 465,
			secure: true,
			auth: {
				user: smtp.smtpEmail,
				pass: smtp.smtpPassword,
			},
		});

		await transporter.sendMail({
			from: `"${smtp.senderName}" <${smtp.smtpEmail}>`,
			to: booking.email,
			replyTo: site.bookingsEmail || site.contactEmail || smtp.smtpEmail,
			subject: subjectMap[action],
			html,
		});

		return { sent: true };
	} catch (error) {
		const msg = error instanceof Error ? error.message : 'Failed to send SMTP email.';
		return { sent: false, error: msg };
	}
}

export async function sendNewBookingAdminNotification(booking: BookingEmailPayload): Promise<void> {
	try {
		const smtp = await getResolvedSmtpConfig();
		if (!smtp) return;
		const site = await getSiteSettings();
		const targetEmail = site.bookingsEmail || site.contactEmail || smtp.smtpEmail;
		if (!targetEmail) return;

		const transporter = nodemailer.createTransport({
			host: 'smtp.gmail.com',
			port: 465,
			secure: true,
			auth: {
				user: smtp.smtpEmail,
				pass: smtp.smtpPassword,
			},
		});

		await transporter.sendMail({
			from: `"${smtp.companyName} Website" <${smtp.smtpEmail}>`,
			to: targetEmail,
			replyTo: booking.email,
			subject: `New Ride Booking Request: ${booking.customerName} (${booking.pickupLocation} → ${booking.dropoffLocation})`,
			html: `
				<div style="font-family:sans-serif;padding:16px;color:#111;">
					<h2>New Ride Request Received</h2>
					<p><strong>Traveler:</strong> ${escapeHtml(booking.customerName)} (${escapeHtml(booking.email)} · ${escapeHtml(booking.phone)})</p>
					<p><strong>Route:</strong> ${escapeHtml(booking.pickupLocation)} → ${escapeHtml(booking.dropoffLocation)}</p>
					<p><strong>Vehicle:</strong> ${escapeHtml(booking.vehicleLabel)}</p>
					<p><strong>Start Date:</strong> ${escapeHtml(formatDateDisplay(booking.startDate))}</p>
					<p><strong>Passengers:</strong> ${booking.adults} Adults, ${booking.kids} Kids</p>
					${booking.message ? `<p><strong>Notes:</strong> ${escapeHtml(booking.message)}</p>` : ''}
				</div>
			`,
		});
	} catch {
		// Non-blocking notification
	}
}
