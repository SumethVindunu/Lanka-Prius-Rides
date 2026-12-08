import { MessageCircle } from 'lucide-react';

interface WhatsappFloatProps {
	whatsappNumber: string | null;
	enabled: boolean;
	appName: string;
}

export function WhatsappFloat({ whatsappNumber, enabled, appName }: WhatsappFloatProps) {
	if (!enabled || !whatsappNumber) return null;
	const digits = whatsappNumber.replace(/[^0-9]/g, '');
	if (!digits) return null;

	const text = encodeURIComponent(
		`Hello ${appName}! I would like to inquire about a private ride in Sri Lanka.`
	);

	return (
		<a
			href={`https://wa.me/${digits}?text=${text}`}
			target="_blank"
			rel="noreferrer"
			className="lr-whatsapp-float"
			aria-label="Chat on WhatsApp"
		>
			<MessageCircle size={18} />
			<span>WhatsApp Us</span>
		</a>
	);
}
