'use client';

import { useRef, useState } from 'react';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import type { UploadFolder } from '@/lib/upload-folders';

interface ImageUploadFieldProps {
	label: string;
	value: string;
	folder: UploadFolder;
	onChange: (url: string) => void;
	placeholder?: string;
	hint?: string;
}

export function ImageUploadField({
	label,
	value,
	folder,
	onChange,
	placeholder = '/uploads/... or https://...',
	hint,
}: ImageUploadFieldProps) {
	const fileRef = useRef<HTMLInputElement>(null);
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState('');

	async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		setError('');
		setUploading(true);

		try {
			const formData = new FormData();
			formData.append('file', file);
			const res = await fetch(`/api/admin/uploads/${folder}`, {
				method: 'POST',
				body: formData,
			});
			const data = await res.json();
			if (!res.ok) {
				setError(data.error || 'Upload failed.');
			} else if (data.asset?.url) {
				onChange(data.asset.url);
			}
		} catch {
			setError('Network error during upload.');
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = '';
		}
	}

	return (
		<div className="adm-upload-field">
			<span className="adm-label">{label}</span>
			<div className="adm-upload-row">
				<div className="adm-upload-thumb">
					{value ? (
						<img src={value} alt={label} />
					) : (
						<ImageIcon size={20} className="adm-muted-icon" />
					)}
				</div>
				<div className="adm-upload-controls">
					<div className="adm-upload-inputs">
						<input
							type="text"
							value={value}
							onChange={(e) => onChange(e.target.value)}
							placeholder={placeholder}
							className="adm-input"
						/>
						<input
							ref={fileRef}
							type="file"
							accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon"
							onChange={handleFileSelect}
							style={{ display: 'none' }}
						/>
						<button
							type="button"
							disabled={uploading}
							onClick={() => fileRef.current?.click()}
							className="adm-btn adm-btn-secondary"
						>
							<Upload size={15} />
							<span>{uploading ? 'Uploading...' : 'Upload'}</span>
						</button>
						{value && (
							<button
								type="button"
								onClick={() => onChange('')}
								className="adm-btn adm-btn-ghost"
								title="Clear image"
							>
								<Trash2 size={15} />
							</button>
						)}
					</div>
					{hint && <small className="adm-hint">{hint}</small>}
					{error && <small className="adm-text-error">{error}</small>}
				</div>
			</div>
		</div>
	);
}
