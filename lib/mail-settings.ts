import crypto from 'node:crypto';
import { prisma, isDatabaseConfigured } from './prisma';

export interface EmailSettingsClientView {
	id: string;
	smtpEmail: string;
	hasSmtpPassword: boolean;
	companyName: string;
	senderName: string;
	senderRole: string;
	officePhone: string;
	mobilePhone: string;
	websiteUrl: string;
}

function getEncryptionKey(): Buffer {
	const secret = process.env.AUTH_SECRET?.trim() || 'fallback-dev-secret-change-in-env-32chars';
	return crypto.createHash('sha256').update(secret).digest();
}

export function encryptSmtpPassword(plainText: string): string {
	const key = getEncryptionKey();
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
	const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
	const authTag = cipher.getAuthTag();
	return `v1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSmtpPassword(encoded: string | null | undefined): string | null {
	if (!encoded) return null;
	const parts = encoded.split(':');
	if (parts.length !== 4 || parts[0] !== 'v1') return null;

	try {
		const [, ivHex, tagHex, dataHex] = parts;
		const key = getEncryptionKey();
		const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
		decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
		const decrypted = Buffer.concat([
			decipher.update(Buffer.from(dataHex, 'hex')),
			decipher.final(),
		]);
		return decrypted.toString('utf8');
	} catch {
		return null;
	}
}

export const DEFAULT_EMAIL_SETTINGS_VIEW: EmailSettingsClientView = {
	id: 'default',
	smtpEmail: '',
	hasSmtpPassword: false,
	companyName: 'Lanka Rides',
	senderName: 'Lanka Rides Bookings Team',
	senderRole: 'Travel Coordinator',
	officePhone: '+94 11 234 5678',
	mobilePhone: '+94 77 123 4567',
	websiteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};

export async function getEmailSettingsView(): Promise<EmailSettingsClientView> {
	if (!isDatabaseConfigured()) {
		return { ...DEFAULT_EMAIL_SETTINGS_VIEW };
	}

	try {
		const row = await prisma.emailSettings.findUnique({ where: { id: 'default' } });
		if (!row) {
			return { ...DEFAULT_EMAIL_SETTINGS_VIEW };
		}
		return {
			id: row.id,
			smtpEmail: row.smtpEmail ?? '',
			hasSmtpPassword: Boolean(row.smtpPasswordEnc && decryptSmtpPassword(row.smtpPasswordEnc)),
			companyName: row.companyName || DEFAULT_EMAIL_SETTINGS_VIEW.companyName,
			senderName: row.senderName || DEFAULT_EMAIL_SETTINGS_VIEW.senderName,
			senderRole: row.senderRole || DEFAULT_EMAIL_SETTINGS_VIEW.senderRole,
			officePhone: row.officePhone ?? '',
			mobilePhone: row.mobilePhone ?? '',
			websiteUrl: row.websiteUrl ?? DEFAULT_EMAIL_SETTINGS_VIEW.websiteUrl,
		};
	} catch {
		return { ...DEFAULT_EMAIL_SETTINGS_VIEW };
	}
}

export async function getResolvedSmtpConfig(): Promise<{
	smtpEmail: string;
	smtpPassword: string;
	companyName: string;
	senderName: string;
	senderRole: string;
	officePhone: string | null;
	mobilePhone: string | null;
	websiteUrl: string | null;
} | null> {
	if (!isDatabaseConfigured()) return null;
	try {
		const row = await prisma.emailSettings.findUnique({ where: { id: 'default' } });
		if (!row?.smtpEmail || !row?.smtpPasswordEnc) return null;
		const smtpPassword = decryptSmtpPassword(row.smtpPasswordEnc);
		if (!smtpPassword) return null;

		return {
			smtpEmail: row.smtpEmail,
			smtpPassword,
			companyName: row.companyName,
			senderName: row.senderName,
			senderRole: row.senderRole,
			officePhone: row.officePhone,
			mobilePhone: row.mobilePhone,
			websiteUrl: row.websiteUrl,
		};
	} catch {
		return null;
	}
}
