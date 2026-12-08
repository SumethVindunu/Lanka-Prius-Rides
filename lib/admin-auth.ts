import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma, isDatabaseConfigured } from './prisma';

export const ADMIN_SESSION_COOKIE = 'transport_admin_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AdminRole = 'OWNER' | 'ADMIN';

export interface AdminSession {
	sub: string;
	email: string;
	name: string;
	role: AdminRole;
	exp: number;
}

function getAuthSecret(): string {
	return process.env.AUTH_SECRET?.trim() ?? '';
}

export function isAuthConfigured(): boolean {
	const secret = getAuthSecret();
	if (secret.length < 16) {
		return false;
	}
	const hasBootstrapOwner = Boolean(
		process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
	);
	return hasBootstrapOwner || isDatabaseConfigured();
}

export function getAuthSetupStatus(): {
	configured: boolean;
	hasSecret: boolean;
	hasBootstrapAdmin: boolean;
	hasDatabase: boolean;
} {
	const hasSecret = getAuthSecret().length >= 16;
	const hasBootstrapAdmin = Boolean(
		process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
	);
	const hasDatabase = isDatabaseConfigured();

	return {
		configured: hasSecret && (hasBootstrapAdmin || hasDatabase),
		hasSecret,
		hasBootstrapAdmin,
		hasDatabase,
	};
}

export function hashPassword(password: string): string {
	const salt = crypto.randomBytes(16).toString('hex');
	const derived = crypto.scryptSync(password, salt, 64).toString('hex');
	return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
	const parts = storedHash.split(':');
	if (parts.length !== 3 || parts[0] !== 'scrypt') {
		return false;
	}
	const [, salt, expectedHex] = parts;
	if (!salt || !expectedHex) {
		return false;
	}
	try {
		const actual = crypto.scryptSync(password, salt, 64);
		const expected = Buffer.from(expectedHex, 'hex');
		if (actual.length !== expected.length) {
			return false;
		}
		return crypto.timingSafeEqual(actual, expected);
	} catch {
		return false;
	}
}

function safeEqualStrings(a: string, b: string): boolean {
	const hashA = crypto.createHash('sha256').update(a).digest();
	const hashB = crypto.createHash('sha256').update(b).digest();
	return crypto.timingSafeEqual(hashA, hashB) && a === b;
}

function signPayload(payloadB64: string, secret: string): string {
	return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createSessionToken(user: Omit<AdminSession, 'exp'>): string {
	const secret = getAuthSecret();
	if (secret.length < 16) {
		throw new Error('AUTH_SECRET must be at least 16 characters.');
	}
	const session: AdminSession = {
		...user,
		exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
	};
	const payloadB64 = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
	const signature = signPayload(payloadB64, secret);
	return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): AdminSession | null {
	if (!token) return null;
	const secret = getAuthSecret();
	if (secret.length < 16) return null;

	const dotIndex = token.indexOf('.');
	if (dotIndex <= 0) return null;

	const payloadB64 = token.slice(0, dotIndex);
	const providedSig = token.slice(dotIndex + 1);
	const expectedSig = signPayload(payloadB64, secret);

	const sigBufA = Buffer.from(providedSig);
	const sigBufB = Buffer.from(expectedSig);
	if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
		return null;
	}

	try {
		const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AdminSession;
		if (!decoded.sub || !decoded.email || !decoded.exp) {
			return null;
		}
		if (decoded.exp < Math.floor(Date.now() / 1000)) {
			return null;
		}
		return decoded;
	} catch {
		return null;
	}
}

export async function authenticateAdminCredentials(
	emailInput: string,
	passwordInput: string
): Promise<Omit<AdminSession, 'exp'> | null> {
	const email = emailInput.trim().toLowerCase();
	const password = passwordInput;
	if (!email || !password) return null;

	const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? '';
	const envPassword = process.env.ADMIN_PASSWORD ?? '';

	if (envEmail && envPassword && safeEqualStrings(email, envEmail) && safeEqualStrings(password, envPassword)) {
		return {
			sub: 'bootstrap-owner',
			email: envEmail,
			name: 'Owner Admin',
			role: 'OWNER',
		};
	}

	if (!isDatabaseConfigured()) {
		return null;
	}

	try {
		const dbUser = await prisma.adminUser.findUnique({
			where: { email },
		});
		if (!dbUser || !dbUser.isActive) {
			return null;
		}
		if (!verifyPassword(password, dbUser.passwordHash)) {
			return null;
		}
		const normalizedRole: AdminRole = dbUser.role === 'OWNER' ? 'OWNER' : 'ADMIN';
		return {
			sub: dbUser.id,
			email: dbUser.email,
			name: dbUser.name?.trim() || dbUser.email.split('@')[0],
			role: normalizedRole,
		};
	} catch {
		return null;
	}
}

export async function getAdminSession(): Promise<AdminSession | null> {
	const cookieStore = await cookies();
	const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
	return verifySessionToken(token);
}

export async function requireAdminApi(options?: {
	ownerOnly?: boolean;
}): Promise<{ session: AdminSession; errorResponse?: never } | { session?: never; errorResponse: NextResponse }> {
	const session = await getAdminSession();
	if (!session) {
		return {
			errorResponse: NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 }),
		};
	}
	if (options?.ownerOnly && session.role !== 'OWNER') {
		return {
			errorResponse: NextResponse.json(
				{ error: 'Forbidden. Owner privileges required.' },
				{ status: 403 }
			),
		};
	}
	return { session };
}

export function setAdminSessionCookie(
	response: NextResponse,
	user: Omit<AdminSession, 'exp'>
): NextResponse {
	const token = createSessionToken(user);
	response.cookies.set(ADMIN_SESSION_COOKIE, token, {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: SESSION_DURATION_SECONDS,
	});
	return response;
}

export function clearAdminSessionCookie(response: NextResponse): NextResponse {
	response.cookies.set(ADMIN_SESSION_COOKIE, '', {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: 0,
	});
	return response;
}
