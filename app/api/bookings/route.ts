import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { sendNewBookingAdminNotification } from '@/lib/booking-mailer';

const publicBookingSchema = z.object({
	customerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
	email: z.string().trim().email('Please enter a valid email address.').max(160),
	phone: z.string().trim().min(6, 'Please enter your phone or WhatsApp number.').max(60),
	vehicleSlug: z.string().trim().max(100).optional(),
	vehicleLabel: z.string().trim().min(1, 'Please choose a preferred vehicle.').max(140),
	pickupLocation: z.string().trim().min(2, 'Pickup location is required.').max(250),
	dropoffLocation: z.string().trim().min(2, 'Drop-off location is required.').max(250),
	startDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid start date is required.'),
	endDate: z
		.string()
		.optional()
		.nullable()
		.refine((val) => !val || !Number.isNaN(Date.parse(val)), 'Invalid end date.'),
	adults: z.coerce.number().int().min(1).max(40).default(2),
	kids: z.coerce.number().int().min(0).max(30).default(0),
	message: z.string().trim().max(2500).optional().nullable(),
});

export async function POST(request: NextRequest) {
	if (!isDatabaseConfigured()) {
		return NextResponse.json(
			{
				error:
					'Online booking database is not connected yet. Please contact us directly via phone or WhatsApp.',
			},
			{ status: 503 }
		);
	}

	try {
		const body = await request.json();
		const parsed = publicBookingSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Please check your booking details.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		let vehicleId: string | null = null;

		if (d.vehicleSlug) {
			const matchedVehicle = await prisma.vehicle
				.findUnique({ where: { slug: d.vehicleSlug }, select: { id: true } })
				.catch(() => null);
			vehicleId = matchedVehicle?.id ?? null;
		}

		const created = await prisma.booking.create({
			data: {
				customerName: d.customerName,
				email: d.email,
				phone: d.phone,
				vehicleId,
				vehicleLabel: d.vehicleLabel,
				pickupLocation: d.pickupLocation,
				dropoffLocation: d.dropoffLocation,
				startDate: new Date(d.startDate),
				endDate: d.endDate ? new Date(d.endDate) : null,
				adults: d.adults,
				kids: d.kids,
				message: d.message || null,
				status: 'NEW',
			},
		});

		void sendNewBookingAdminNotification({
			id: created.id,
			customerName: created.customerName,
			email: created.email,
			phone: created.phone,
			vehicleLabel: created.vehicleLabel,
			pickupLocation: created.pickupLocation,
			dropoffLocation: created.dropoffLocation,
			startDate: created.startDate,
			endDate: created.endDate,
			adults: created.adults,
			kids: created.kids,
			message: created.message,
		});

		return NextResponse.json(
			{
				booking: {
					id: created.id,
					reference: created.id.slice(-8).toUpperCase(),
					status: created.status,
				},
			},
			{ status: 201 }
		);
	} catch {
		return NextResponse.json(
			{ error: 'Unable to submit booking right now. Please try again.' },
			{ status: 500 }
		);
	}
}
