import { NextResponse } from 'next/server';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/admin-auth';

export async function GET() {
	const auth = await requireAdminApi();
	if (auth.errorResponse) return auth.errorResponse;

	if (!isDatabaseConfigured()) {
		return NextResponse.json({ assets: [] });
	}

	try {
		const assets = await prisma.mediaAsset.findMany({
			orderBy: { uploadedAt: 'desc' },
		});
		return NextResponse.json({ assets });
	} catch {
		return NextResponse.json({ error: 'Failed to load media library.' }, { status: 500 });
	}
}
