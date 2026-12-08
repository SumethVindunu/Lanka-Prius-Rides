'use client';

import { useState } from 'react';

interface DestinationDescriptionToggleProps {
	shortDescription: string;
	fullDescription: string | null;
}

export function DestinationDescriptionToggle({
	shortDescription,
	fullDescription,
}: DestinationDescriptionToggleProps) {
	const [expanded, setExpanded] = useState(false);
	const hasExtra = Boolean(fullDescription && fullDescription.trim() && fullDescription !== shortDescription);

	return (
		<div style={{ marginBottom: 36 }}>
			<p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--ink)', margin: '0 0 12px' }}>
				{shortDescription}
			</p>
			{hasExtra && expanded && (
				<p style={{ fontSize: 15.5, lineHeight: 1.75, color: 'var(--ink-muted)', margin: '0 0 12px' }}>
					{fullDescription}
				</p>
			)}
			{hasExtra && (
				<button
					type="button"
					onClick={() => setExpanded((v) => !v)}
					style={{
						background: 'none',
						border: 'none',
						padding: 0,
						color: 'var(--accent)',
						fontWeight: 700,
						fontSize: 14,
						cursor: 'pointer',
					}}
				>
					{expanded ? 'Read Less ↑' : 'Read More ↓'}
				</button>
			)}
		</div>
	);
}
