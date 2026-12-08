import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { MediaManager, type MediaAssetItem } from '@/components/admin/media-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
	const rows = isDatabaseConfigured()
		? await prisma.mediaAsset.findMany({ orderBy: { uploadedAt: 'desc' } }).catch(() => [])
		: [];

	const serialized: MediaAssetItem[] = rows.map((r) => ({
		id: r.id,
		filename: r.filename,
		url: r.url,
		mimeType: r.mimeType,
		size: r.size,
		altText: r.altText,
		folder: r.folder,
		uploadedAt: r.uploadedAt.toISOString(),
	}));

	return (
		<div className="adm-stack">
			<div className="adm-page-header">
				<div>
					<span className="adm-kicker">UPLOADED ASSETS</span>
					<h1>Media Library</h1>
					<p>Browse, upload, copy URLs, and clean up uploaded brand logos and destination photos.</p>
				</div>
			</div>
			<MediaManager initialAssets={serialized} />
		</div>
	);
}
