import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

const createAdminBookingSchema = z.object({
	customerName: z.string().trim().min(1, 'Customer name is required.').max(120),
	email: z.string().trim().email('Valid email address is required.').max(160),
	phone: z.string().trim().min(3, 'Phone / WhatsApp number is required.').max(60),
	vehicleId: z.string().trim().nullable().optional(),
	vehicleLabel: z.string().trim().min(1, 'Vehicle label is required.').max(140),
	driverId: z.string().trim().nullable().optional(),
	pickupLocation: z.string().trim().min(1, 'Pickup location is required.').max(250),
	dropoffLocation: z.string().trim().min(1, 'Drop-off location is required.').max(250),
	startDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid start date is required.'),
	endDate: z
		.string()
		.nullable()
		.optional()
		.refine((val) => !val || !Number.isNaN(Date.parse(val)), 'Invalid end date.'),
	adults: z.coerce.number().int().min(1).max(60).default(2),
	kids: z.coerce.number().int().min(0).max(60).default(0),
	message: z.string().trim().max(2500).nullable().optional(),
	status: z.enum(['NEW', 'QUOTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).default('NEW'),
	quotedAmount: z.string().trim().max(120).nullable().optional(),
	adminNote: z.string().trim().max(2500).nullable().optional(),
});

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ bookings: [] });
	}

	try {
		const bookings = await prisma.booking.findMany({
			orderBy: { createdAt: 'desc' },
			include: { driver: true },
		});
		return NextResponse.json({ bookings });
	} catch {
		return NextResponse.json({ error: 'Failed to load bookings.' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
	}

	try {
		const body = await request.json();
		const parsed = createAdminBookingSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid booking payload.' },
				{ status: 400 }
			);
		}

		const d = parsed.data;
		let resolvedVehicleId: string | null = null;
		if (d.vehicleId) {
			const foundVeh = await prisma.vehicle
				.findUnique({ where: { id: d.vehicleId }, select: { id: true } })
				.catch(() => null);
			resolvedVehicleId = foundVeh?.id ?? null;
		}

		let resolvedDriverId: string | null = null;
		if (d.driverId) {
			const foundDriver = await prisma.driver
				.findUnique({ where: { id: d.driverId }, select: { id: true } })
				.catch(() => null);
			resolvedDriverId = foundDriver?.id ?? null;
		}

		const created = await prisma.booking.create({
			data: {
				customerName: d.customerName,
				email: d.email,
				phone: d.phone,
				vehicleId: resolvedVehicleId,
				vehicleLabel: d.vehicleLabel,
				driverId: resolvedDriverId,
				pickupLocation: d.pickupLocation,
				dropoffLocation: d.dropoffLocation,
				startDate: new Date(d.startDate),
				endDate: d.endDate ? new Date(d.endDate) : null,
				adults: d.adults,
				kids: d.kids,
				message: d.message || null,
				status: d.status,
				quotedAmount: d.quotedAmount || null,
				adminNote: d.adminNote || null,
			},
			include: { driver: true },
		});

		return NextResponse.json({ booking: created }, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Failed to create booking.' }, { status: 500 });
	}
}
