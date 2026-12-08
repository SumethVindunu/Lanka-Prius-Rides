'use client';

import { useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check } from 'lucide-react';
import { ALLOWED_UPLOAD_FOLDERS, type UploadFolder } from '@/lib/upload-folders';

export interface MediaAssetItem {
	id: string;
	filename: string;
	url: string;
	mimeType: string;
	size: number | null;
	altText: string | null;
	folder: string | null;
	uploadedAt: string;
}

interface MediaManagerProps {
	initialAssets: MediaAssetItem[];
}

export function MediaManager({ initialAssets }: MediaManagerProps) {
	const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets);
	const [folderFilter, setFolderFilter] = useState<string>('ALL');
	const [uploadFolder, setUploadFolder] = useState<UploadFolder>('general');
	const [uploading, setUploading] = useState(false);
	const [copiedId, setCopiedId] = useState<string | null>(null);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
	const fileRef = useRef<HTMLInputElement>(null);

	async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		setUploading(true);
		setNotice(null);

		try {
			const fd = new FormData();
			fd.append('file', file);
			const res = await fetch(`/api/admin/uploads/${uploadFolder}`, {
				method: 'POST',
				body: fd,
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Upload failed.' });
			} else if (data.asset) {
				const newItem: MediaAssetItem = {
					id: data.asset.id || `${Date.now()}`,
					filename: data.asset.filename,
					url: data.asset.url,
					mimeType: data.asset.mimeType,
					size: data.asset.size,
					altText: data.asset.altText || null,
					folder: data.asset.folder,
					uploadedAt: new Date().toISOString(),
				};
				setAssets((prev) => [newItem, ...prev]);
				setNotice({ type: 'ok', text: `Uploaded ${newItem.filename}.` });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error during upload.' });
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = '';
		}
	}

	async function handleDelete(item: MediaAssetItem) {
		if (!confirm(`Delete "${item.filename}"?`)) return;
		const res = await fetch(`/api/admin/media/${item.id}`, { method: 'DELETE' });
		if (res.ok) {
			setAssets((prev) => prev.filter((a) => a.id !== item.id));
		}
	}

	function copyUrl(item: MediaAssetItem) {
		navigator.clipboard?.writeText(item.url);
		setCopiedId(item.id);
		setTimeout(() => setCopiedId(null), 1600);
	}

	const filtered =
		folderFilter === 'ALL'
			? assets
			: assets.filter((a) => (a.folder || 'general') === folderFilter);

	return (
		<div className="adm-stack">
			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			<div className="adm-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
				<div className="adm-tabs" style={{ border: 'none', padding: 0 }}>
					<button
						type="button"
						onClick={() => setFolderFilter('ALL')}
						className={`adm-tab ${folderFilter === 'ALL' ? 'is-active' : ''}`}
					>
						All ({assets.length})
					</button>
					{ALLOWED_UPLOAD_FOLDERS.map((f) => (
						<button
							key={f}
							type="button"
							onClick={() => setFolderFilter(f)}
							className={`adm-tab ${folderFilter === f ? 'is-active' : ''}`}
						>
							{f}
						</button>
					))}
				</div>

				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<select
						className="adm-select"
						style={{ width: 'auto' }}
						value={uploadFolder}
						onChange={(e) => setUploadFolder(e.target.value as UploadFolder)}
					>
						{ALLOWED_UPLOAD_FOLDERS.map((f) => (
							<option key={f} value={f}>
								Folder: {f}
							</option>
						))}
					</select>
					<input
						ref={fileRef}
						type="file"
						accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon"
						onChange={handleUpload}
						style={{ display: 'none' }}
					/>
					<button
						type="button"
						disabled={uploading}
						onClick={() => fileRef.current?.click()}
						className="adm-btn adm-btn-primary"
					>
						<Upload size={15} />
						<span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
					</button>
				</div>
			</div>

			{filtered.length === 0 ? (
				<div className="adm-card" style={{ textAlign: 'center', padding: 40, color: '#71717a' }}>
					No uploaded media files in this folder yet.
				</div>
			) : (
				<div className="adm-media-grid">
					{filtered.map((item) => (
						<div key={item.id} className="adm-media-card">
							<div className="adm-media-preview">
								<img src={item.url} alt={item.altText || item.filename} loading="lazy" />
							</div>
							<div className="adm-media-info">
								<strong
									style={{
										whiteSpace: 'nowrap',
										overflow: 'hidden',
										textOverflow: 'ellipsis',
									}}
									title={item.filename}
								>
									{item.filename}
								</strong>
								<span className="adm-subtext">
									{item.folder || 'general'} ·{' '}
									{item.size ? `${Math.round(item.size / 1024)} KB` : item.mimeType}
								</span>
								<div className="adm-row-actions" style={{ marginTop: 4 }}>
									<button
										type="button"
										onClick={() => copyUrl(item)}
										className="adm-btn adm-btn-secondary adm-btn-sm"
										style={{ flex: 1 }}
									>
										{copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
										<span>{copiedId === item.id ? 'Copied' : 'Copy URL'}</span>
									</button>
									<button
										type="button"
										onClick={() => handleDelete(item)}
										className="adm-btn adm-btn-danger adm-btn-sm"
									>
										<Trash2 size={13} />
									</button>
								</div>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
