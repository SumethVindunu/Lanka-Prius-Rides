'use client';

import { useState } from 'react';
import type { FaqRecord } from '@/lib/transport-data';

interface FaqAccordionProps {
	faqs: FaqRecord[];
}

export function FaqAccordion({ faqs }: FaqAccordionProps) {
	const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

	if (faqs.length === 0) return null;

	return (
		<div className="lr-faq-list">
			{faqs.map((faq) => {
				const isOpen = openId === faq.id;
				return (
					<div key={faq.id} className={`lr-faq-item ${isOpen ? 'is-open' : ''}`}>
						<button
							type="button"
							className="lr-faq-trigger"
							aria-expanded={isOpen}
							onClick={() => setOpenId(isOpen ? null : faq.id)}
						>
							<span>{faq.question}</span>
							<span className="lr-faq-icon">{isOpen ? '−' : '+'}</span>
						</button>
						{isOpen && <div className="lr-faq-answer">{faq.answer}</div>}
					</div>
				);
			})}
		</div>
	);
}
