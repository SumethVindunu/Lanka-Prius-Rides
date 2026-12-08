import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { ALLOWED_UPLOAD_FOLDERS, mediaStorage, type UploadFolder } from '@/lib/storage';

export async function POST(
	request: NextRequest,
	{ params }: { params: Promise<{ folder: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	const { folder } = await params;
	if (!ALLOWED_UPLOAD_FOLDERS.includes(folder as UploadFolder)) {
		return NextResponse.json({ error: 'Invalid upload folder.' }, { status: 400 });
	}

	try {
		const formData = await request.formData();
		const file = formData.get('file');
		const altText = formData.get('altText');

		if (!(file instanceof File)) {
			return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
		}

		const asset = await mediaStorage.upload(
			file,
			folder as UploadFolder,
			typeof altText === 'string' ? altText : undefined
		);

		return NextResponse.json({ asset }, { status: 201 });
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Image upload failed.';
		return NextResponse.json({ error: message }, { status: 400 });
	}
}
