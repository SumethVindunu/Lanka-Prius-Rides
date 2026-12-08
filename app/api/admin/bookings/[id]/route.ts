import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';
import { sendBookingDecisionEmail } from '@/lib/booking-mailer';

const updateBookingSchema = z.object({
	customerName: z.string().trim().min(1, 'Customer name is required.').max(120).optional(),
	email: z.string().trim().email('Valid email address is required.').max(160).optional(),
	phone: z.string().trim().min(3, 'Phone / WhatsApp number is required.').max(60).optional(),
	vehicleId: z.string().trim().nullable().optional(),
	vehicleLabel: z.string().trim().min(1, 'Vehicle label is required.').max(140).optional(),
	driverId: z.string().trim().nullable().optional(),
	pickupLocation: z.string().trim().min(1, 'Pickup location is required.').max(250).optional(),
	dropoffLocation: z.string().trim().min(1, 'Drop-off location is required.').max(250).optional(),
	startDate: z
		.string()
		.refine((val) => !Number.isNaN(Date.parse(val)), 'Valid start date is required.')
		.optional(),
	endDate: z
		.string()
		.nullable()
		.optional()
		.refine((val) => !val || !Number.isNaN(Date.parse(val)), 'Invalid end date.'),
	adults: z.coerce.number().int().min(1).max(60).optional(),
	kids: z.coerce.number().int().min(0).max(60).optional(),
	message: z.string().trim().max(2500).nullable().optional(),
	status: z.enum(['NEW', 'QUOTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(),
	quotedAmount: z.string().trim().max(120).nullable().optional(),
	adminNote: z.string().trim().max(2500).nullable().optional(),
	emailAction: z.enum(['QUOTE', 'CONFIRM', 'DECLINE']).optional(),
	customerMessage: z.string().trim().max(2000).optional(),
});

export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;

	try {
		const body = await request.json();
		const parsed = updateBookingSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid booking update.' },
				{ status: 400 }
			);
		}

		const existing = await prisma.booking.findUnique({ where: { id } });
		if (!existing) {
			return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
		}

		const d = parsed.data;
		let nextStatus = d.status ?? existing.status;
		if (d.emailAction === 'QUOTE') nextStatus = 'QUOTED';
		if (d.emailAction === 'CONFIRM') nextStatus = 'CONFIRMED';
		if (d.emailAction === 'DECLINE') nextStatus = 'CANCELLED';

		let resolvedVehicleId = existing.vehicleId;
		if (d.vehicleId !== undefined) {
			if (!d.vehicleId) {
				resolvedVehicleId = null;
			} else {
				const foundVeh = await prisma.vehicle
					.findUnique({ where: { id: d.vehicleId }, select: { id: true } })
					.catch(() => null);
				resolvedVehicleId = foundVeh?.id ?? null;
			}
		}

		let resolvedDriverId = existing.driverId;
		if (d.driverId !== undefined) {
			if (!d.driverId) {
				resolvedDriverId = null;
			} else {
				const foundDriver = await prisma.driver
					.findUnique({ where: { id: d.driverId }, select: { id: true } })
					.catch(() => null);
				resolvedDriverId = foundDriver?.id ?? null;
			}
		}

		const updated = await prisma.booking.update({
			where: { id },
			data: {
				customerName: d.customerName ?? existing.customerName,
				email: d.email ?? existing.email,
				phone: d.phone ?? existing.phone,
				vehicleId: resolvedVehicleId,
				vehicleLabel: d.vehicleLabel ?? existing.vehicleLabel,
				driverId: resolvedDriverId,
				pickupLocation: d.pickupLocation ?? existing.pickupLocation,
				dropoffLocation: d.dropoffLocation ?? existing.dropoffLocation,
				startDate: d.startDate ? new Date(d.startDate) : existing.startDate,
				endDate:
					d.endDate !== undefined
						? d.endDate
							? new Date(d.endDate)
							: null
						: existing.endDate,
				adults: d.adults ?? existing.adults,
				kids: d.kids ?? existing.kids,
				message: d.message !== undefined ? d.message || null : existing.message,
				status: nextStatus,
				quotedAmount: d.quotedAmount !== undefined ? d.quotedAmount || null : existing.quotedAmount,
				adminNote: d.adminNote !== undefined ? d.adminNote || null : existing.adminNote,
				...(d.emailAction
					? {
							respondedAt: new Date(),
							respondedBy: auth.session.email,
						}
					: {}),
			},
			include: { driver: true },
		});

		let emailResult: { sent: boolean; error?: string } | null = null;
		if (d.emailAction) {
			emailResult = await sendBookingDecisionEmail({
				booking: updated,
				action: d.emailAction,
				quotedAmount: updated.quotedAmount,
				customNote: d.customerMessage || updated.adminNote,
			});
		}

		return NextResponse.json({ booking: updated, emailResult });
	} catch {
		return NextResponse.json({ error: 'Failed to update booking.' }, { status: 500 });
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;
	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	const { id } = await params;

	try {
		await prisma.booking.delete({ where: { id } });
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete booking.' }, { status: 500 });
	}
}
