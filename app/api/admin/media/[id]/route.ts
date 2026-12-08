import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { mediaStorage } from '@/lib/storage';

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	const { id } = await params;

	try {
		await mediaStorage.remove(id);
		return NextResponse.json({ ok: true });
	} catch {
		return NextResponse.json({ error: 'Failed to delete media asset.' }, { status: 500 });
	}
}
