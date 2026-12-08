import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
	authenticateAdminCredentials,
	clearAdminSessionCookie,
	isAuthConfigured,
	setAdminSessionCookie,
} from '@/lib/admin-auth';

const loginSchema = z.object({
	email: z.string().email('Please enter a valid email address.'),
	password: z.string().min(1, 'Password is required.'),
});

export async function POST(request: NextRequest) {
	if (!isAuthConfigured()) {
		return NextResponse.json(
			{
				error:
					'Admin authentication is not configured yet. Add AUTH_SECRET, ADMIN_EMAIL, and ADMIN_PASSWORD to .env.',
			},
			{ status: 503 }
		);
	}

	try {
		const body = await request.json();
		const parsed = loginSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
				{ status: 400 }
			);
		}

		const user = await authenticateAdminCredentials(parsed.data.email, parsed.data.password);
		if (!user) {
			return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
		}

		const response = NextResponse.json({ ok: true, user });
		return setAdminSessionCookie(response, user);
	} catch {
		return NextResponse.json({ error: 'Unable to process sign-in request.' }, { status: 500 });
	}
}

export async function DELETE() {
	const response = NextResponse.json({ ok: true });
	return clearAdminSessionCookie(response);
}
