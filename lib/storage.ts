import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { put, del } from '@vercel/blob';
import { prisma, isDatabaseConfigured } from './prisma';
import { ALLOWED_UPLOAD_FOLDERS, type UploadFolder } from './upload-folders';

export { ALLOWED_UPLOAD_FOLDERS, type UploadFolder };

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export interface UploadedMediaResult {
	id?: string;
	filename: string;
	url: string;
	mimeType: string;
	size: number;
	folder: string;
	altText?: string | null;
}

export interface MediaStorage {
	upload(file: File, folder: UploadFolder, altText?: string): Promise<UploadedMediaResult>;
	remove(urlOrId: string): Promise<void>;
}

function detectValidatedFormat(buffer: Buffer): { ext: string; mimeType: string } | null {
	if (buffer.length < 4) return null;

	// JPEG: FF D8 FF
	if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
		return { ext: 'jpg', mimeType: 'image/jpeg' };
	}

	// PNG: 89 50 4E 47 0D 0A 1A 0A
	if (
		buffer.length >= 8 &&
		buffer[0] === 0x89 &&
		buffer[1] === 0x50 &&
		buffer[2] === 0x4e &&
		buffer[3] === 0x47
	) {
		return { ext: 'png', mimeType: 'image/png' };
	}

	// WebP: RIFF....WEBP
	if (
		buffer.length >= 12 &&
		buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
		buffer.subarray(8, 12).toString('ascii') === 'WEBP'
	) {
		return { ext: 'webp', mimeType: 'image/webp' };
	}

	// GIF: GIF87a / GIF89a
	if (buffer.length >= 6 && buffer.subarray(0, 4).toString('ascii') === 'GIF8') {
		return { ext: 'gif', mimeType: 'image/gif' };
	}

	// ICO: 00 00 01 00
	if (buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00) {
		return { ext: 'ico', mimeType: 'image/x-icon' };
	}

	// Safe SVG check
	const headText = buffer.subarray(0, Math.min(buffer.length, 4096)).toString('utf8').trim();
	if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'))) {
		const fullText = buffer.toString('utf8');
		const lower = fullText.toLowerCase();
		if (
			lower.includes('<script') ||
			lower.includes('javascript:') ||
			/\son[a-z]+\s*=/.test(lower)
		) {
			throw new Error('SVG contains disallowed executable scripts or event handlers.');
		}
		return { ext: 'svg', mimeType: 'image/svg+xml' };
	}

	return null;
}

function sanitizeBaseName(originalName: string): string {
	const parsed = path.parse(originalName).name;
	const cleaned = parsed
		.toLowerCase()
		.replace(/[^a-z0-9-_]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 48);
	return cleaned || 'asset';
}

export class LocalMediaStorage implements MediaStorage {
	async upload(file: File, folder: UploadFolder, altText?: string): Promise<UploadedMediaResult> {
		if (!ALLOWED_UPLOAD_FOLDERS.includes(folder)) {
			throw new Error(`Invalid upload folder: ${folder}`);
		}
		if (file.size <= 0) {
			throw new Error('Uploaded file is empty.');
		}
		if (file.size > MAX_UPLOAD_BYTES) {
			throw new Error('File exceeds the 8 MB upload limit.');
		}

		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		const detected = detectValidatedFormat(buffer);
		if (!detected) {
			throw new Error(
				'Unsupported or invalid image file. Allowed formats: JPEG, PNG, WebP, GIF, SVG, ICO.'
			);
		}

		const base = sanitizeBaseName(file.name);
		const suffix = crypto.randomBytes(4).toString('hex');
		const filename = `${Date.now()}-${base}-${suffix}.${detected.ext}`;

		const targetDir = path.join(process.cwd(), 'public', 'uploads', folder);
		await fs.mkdir(targetDir, { recursive: true });
		const targetPath = path.join(targetDir, filename);
		await fs.writeFile(targetPath, buffer);

		const publicUrl = `/uploads/${folder}/${filename}`;
		let createdId: string | undefined;

		if (isDatabaseConfigured()) {
			try {
				const record = await prisma.mediaAsset.create({
					data: {
						filename,
						url: publicUrl,
						mimeType: detected.mimeType,
						size: buffer.length,
						folder,
						altText: altText?.trim() || null,
					},
				});
				createdId = record.id;
			} catch {
				// Non-fatal if MediaAsset write fails
			}
		}

		return {
			id: createdId,
			filename,
			url: publicUrl,
			mimeType: detected.mimeType,
			size: buffer.length,
			folder,
			altText: altText?.trim() || null,
		};
	}

	async remove(idOrUrl: string): Promise<void> {
		let fileUrl = idOrUrl;

		if (isDatabaseConfigured()) {
			try {
				const asset = await prisma.mediaAsset.findFirst({
					where: {
						OR: [{ id: idOrUrl }, { url: idOrUrl }],
					},
				});
				if (asset) {
					fileUrl = asset.url;
					await prisma.mediaAsset.delete({ where: { id: asset.id } });
				}
			} catch {
				// Ignore DB lookup errors
			}
		}

		if (fileUrl.startsWith('/uploads/')) {
			const normalizedRel = fileUrl.replace(/^\/+/, '');
			const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
			const candidate = path.resolve(process.cwd(), 'public', normalizedRel);

			if (candidate.startsWith(uploadsRoot + path.sep)) {
				try {
					await fs.unlink(candidate);
				} catch {
					// File may already be deleted
				}
			}
		}
	}
}

export class VercelBlobMediaStorage implements MediaStorage {
	async upload(file: File, folder: UploadFolder, altText?: string): Promise<UploadedMediaResult> {
		if (!ALLOWED_UPLOAD_FOLDERS.includes(folder)) {
			throw new Error(`Invalid upload folder: ${folder}`);
		}
		if (file.size <= 0) {
			throw new Error('Uploaded file is empty.');
		}
		if (file.size > MAX_UPLOAD_BYTES) {
			throw new Error('File exceeds the 8 MB upload limit.');
		}

		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		const detected = detectValidatedFormat(buffer);
		if (!detected) {
			throw new Error(
				'Unsupported or invalid image file. Allowed formats: JPEG, PNG, WebP, GIF, SVG, ICO.'
			);
		}

		const base = sanitizeBaseName(file.name);
		const suffix = crypto.randomBytes(4).toString('hex');
		const filename = `${Date.now()}-${base}-${suffix}.${detected.ext}`;
		const pathname = `uploads/${folder}/${filename}`;

		const blob = await put(pathname, buffer, {
			access: 'public',
			contentType: detected.mimeType,
		});

		let createdId: string | undefined;

		if (isDatabaseConfigured()) {
			try {
				const record = await prisma.mediaAsset.create({
					data: {
						filename,
						url: blob.url,
						mimeType: detected.mimeType,
						size: buffer.length,
						folder,
						altText: altText?.trim() || null,
					},
				});
				createdId = record.id;
			} catch {
				// Non-fatal if MediaAsset write fails
			}
		}

		return {
			id: createdId,
			filename,
			url: blob.url,
			mimeType: detected.mimeType,
			size: buffer.length,
			folder,
			altText: altText?.trim() || null,
		};
	}

	async remove(idOrUrl: string): Promise<void> {
		let fileUrl = idOrUrl;

		if (isDatabaseConfigured()) {
			try {
				const asset = await prisma.mediaAsset.findFirst({
					where: {
						OR: [{ id: idOrUrl }, { url: idOrUrl }],
					},
				});
				if (asset) {
					fileUrl = asset.url;
					await prisma.mediaAsset.delete({ where: { id: asset.id } });
				}
			} catch {
				// Ignore DB lookup errors
			}
		}

		if (fileUrl.startsWith('https://')) {
			try {
				await del(fileUrl);
			} catch {
				// Blob may already be deleted
			}
		}
	}
}

export const mediaStorage: MediaStorage = process.env.BLOB_READ_WRITE_TOKEN
	? new VercelBlobMediaStorage()
	: new LocalMediaStorage();
