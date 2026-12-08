'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Palette, Phone, FileText, Mail, ShieldCheck } from 'lucide-react';
import type { SiteSettingsData } from '@/lib/site-settings';
import type { EmailSettingsClientView } from '@/lib/mail-settings';
import { ImageUploadField } from './image-upload-field';

interface SettingsManagerProps {
	initialSettings: SiteSettingsData;
	initialEmailSettings: EmailSettingsClientView;
}

type SettingsTab = 'brand' | 'contact' | 'copy' | 'email';

export function SettingsManager({
	initialSettings,
	initialEmailSettings,
}: SettingsManagerProps) {
	const router = useRouter();
	const [activeTab, setActiveTab] = useState<SettingsTab>('brand');
	const [form, setForm] = useState<SiteSettingsData>(() => {
		const storyImgs = [...initialSettings.aboutContent.storyImages];
		while (storyImgs.length < 4) storyImgs.push('');
		const visionImgs = [...initialSettings.aboutContent.visionImages];
		while (visionImgs.length < 3) visionImgs.push('');
		return {
			...initialSettings,
			aboutContent: {
				...initialSettings.aboutContent,
				storyImages: storyImgs.slice(0, 4),
				visionImages: visionImgs.slice(0, 3),
			},
		};
	});
	const [keywordsText, setKeywordsText] = useState(initialSettings.seoKeywords.join(', '));
	const [emailForm, setEmailForm] = useState(initialEmailSettings);
	const [smtpPassword, setSmtpPassword] = useState('');
	const [clearPassword, setClearPassword] = useState(false);

	const [saving, setSaving] = useState(false);
	const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

	async function handleSaveSite(e: React.FormEvent) {
		e.preventDefault();
		setSaving(true);
		setNotice(null);

		const payload = {
			...form,
			seoKeywords: keywordsText
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean),
			aboutContent: {
				...form.aboutContent,
				storyImages: form.aboutContent.storyImages.filter(Boolean),
				visionImages: form.aboutContent.visionImages.filter(Boolean),
			},
		};

		try {
			const res = await fetch('/api/admin/settings', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save settings.' });
			} else {
				setNotice({ type: 'ok', text: 'Brand, contact, and page settings saved.' });
				router.refresh();
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error while saving settings.' });
		} finally {
			setSaving(false);
		}
	}

	async function handleSaveEmail(e: React.FormEvent) {
		e.preventDefault();
		setSaving(true);
		setNotice(null);

		try {
			const res = await fetch('/api/admin/email-settings', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					smtpEmail: emailForm.smtpEmail,
					smtpPassword: smtpPassword || undefined,
					clearPassword,
					companyName: emailForm.companyName,
					senderName: emailForm.senderName,
					senderRole: emailForm.senderRole,
					officePhone: emailForm.officePhone,
					mobilePhone: emailForm.mobilePhone,
					websiteUrl: emailForm.websiteUrl,
				}),
			});
			const data = await res.json();
			if (!res.ok) {
				setNotice({ type: 'err', text: data.error || 'Failed to save SMTP settings.' });
			} else {
				setEmailForm(data.emailSettings);
				setSmtpPassword('');
				setClearPassword(false);
				setNotice({ type: 'ok', text: 'Encrypted Gmail SMTP settings saved.' });
			}
		} catch {
			setNotice({ type: 'err', text: 'Network error while saving SMTP settings.' });
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className="adm-stack">
			<div className="adm-tabs">
				<button
					type="button"
					onClick={() => setActiveTab('brand')}
					className={`adm-tab ${activeTab === 'brand' ? 'is-active' : ''}`}
				>
					<Palette size={16} />
					<span>Brand &amp; Identity</span>
				</button>
				<button
					type="button"
					onClick={() => setActiveTab('contact')}
					className={`adm-tab ${activeTab === 'contact' ? 'is-active' : ''}`}
				>
					<Phone size={16} />
					<span>Contact &amp; Social</span>
				</button>
				<button
					type="button"
					onClick={() => setActiveTab('copy')}
					className={`adm-tab ${activeTab === 'copy' ? 'is-active' : ''}`}
				>
					<FileText size={16} />
					<span>Page Copy &amp; Hero</span>
				</button>
				<button
					type="button"
					onClick={() => setActiveTab('email')}
					className={`adm-tab ${activeTab === 'email' ? 'is-active' : ''}`}
				>
					<Mail size={16} />
					<span>Email SMTP</span>
				</button>
			</div>

			{notice && (
				<div className={`adm-alert ${notice.type === 'ok' ? 'adm-alert-success' : 'adm-alert-error'}`}>
					{notice.text}
				</div>
			)}

			{activeTab !== 'email' ? (
				<form onSubmit={handleSaveSite} className="adm-stack">
					{activeTab === 'brand' && (
						<div className="adm-card adm-stack">
							<div className="adm-card-head">
								<div>
									<h2>White-Label Brand &amp; SEO Identity</h2>
									<p>Update your site name, logos, favicon, accent color, and metadata dynamically.</p>
								</div>
							</div>

							<div className="adm-grid-2">
								<label className="adm-field">
									<span>App Name</span>
									<input
										className="adm-input"
										required
										value={form.appName}
										onChange={(e) => setForm({ ...form, appName: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Short Name (Navbar &amp; Pills)</span>
									<input
										className="adm-input"
										required
										value={form.shortName}
										onChange={(e) => setForm({ ...form, shortName: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Brand Tagline</span>
									<input
										className="adm-input"
										value={form.tagline}
										onChange={(e) => setForm({ ...form, tagline: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Accent Color (CSS --accent)</span>
									<div className="adm-color-row">
										<input
											type="color"
											value={form.accentColor}
											onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
										/>
										<input
											className="adm-input"
											value={form.accentColor}
											onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
											pattern="^#[0-9a-fA-F]{6}$"
										/>
									</div>
								</label>
							</div>

							<ImageUploadField
								label="Light Surface Logo (Navbar on light pages)"
								folder="logos"
								value={form.logoLightUrl || ''}
								onChange={(url) => setForm({ ...form, logoLightUrl: url || null })}
								hint="PNG, SVG, or WebP with transparent background recommended."
							/>

							<ImageUploadField
								label="Dark Surface Logo (Footer & Admin Sidebar)"
								folder="logos"
								value={form.logoDarkUrl || ''}
								onChange={(url) => setForm({ ...form, logoDarkUrl: url || null })}
							/>

							<ImageUploadField
								label="Favicon (Browser Tab Icon)"
								folder="logos"
								value={form.faviconUrl || ''}
								onChange={(url) => setForm({ ...form, faviconUrl: url || null })}
								hint="Square ICO, PNG, or SVG (32×32 or 64×64)."
							/>

							<div className="adm-grid-2">
								<label className="adm-field adm-col-span-2">
									<span>Footer Copyright Text</span>
									<input
										className="adm-input"
										value={form.copyrightText}
										onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
									/>
								</label>
								<label className="adm-field adm-col-span-2">
									<span>Default SEO Title</span>
									<input
										className="adm-input"
										required
										value={form.seoTitle}
										onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
									/>
								</label>
								<label className="adm-field adm-col-span-2">
									<span>Default SEO Description</span>
									<textarea
										className="adm-textarea"
										rows={3}
										value={form.seoDescription}
										onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
									/>
								</label>
								<label className="adm-field adm-col-span-2">
									<span>SEO Keywords (comma-separated)</span>
									<input
										className="adm-input"
										value={keywordsText}
										onChange={(e) => setKeywordsText(e.target.value)}
									/>
								</label>
							</div>
						</div>
					)}

					{activeTab === 'contact' && (
						<div className="adm-card adm-stack">
							<div className="adm-card-head">
								<div>
									<h2>Contact Details, WhatsApp &amp; Social Links</h2>
									<p>Displayed across the Footer, Booking Contact section, and optional WhatsApp float.</p>
								</div>
							</div>

							<div className="adm-grid-2">
								<label className="adm-field">
									<span>Primary Phone</span>
									<input
										className="adm-input"
										required
										value={form.phonePrimary}
										onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Secondary Phone / Mobile</span>
									<input
										className="adm-input"
										value={form.phoneSecondary || ''}
										onChange={(e) => setForm({ ...form, phoneSecondary: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>WhatsApp Number (international format, e.g. +94771234567)</span>
									<input
										className="adm-input"
										value={form.whatsappNumber || ''}
										onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
									/>
								</label>
								<label className="adm-field adm-checkbox-field">
									<input
										type="checkbox"
										checked={form.showWhatsappFloat}
										onChange={(e) => setForm({ ...form, showWhatsappFloat: e.target.checked })}
									/>
									<span>Show Floating WhatsApp CTA Button on Public Pages</span>
								</label>
								<label className="adm-field">
									<span>Public Contact Email</span>
									<input
										className="adm-input"
										type="email"
										required
										value={form.contactEmail}
										onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Bookings Notification Email</span>
									<input
										className="adm-input"
										type="email"
										value={form.bookingsEmail || ''}
										onChange={(e) => setForm({ ...form, bookingsEmail: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Working Hours</span>
									<input
										className="adm-input"
										value={form.workingHours}
										onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Office Address</span>
									<input
										className="adm-input"
										value={form.officeAddress}
										onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
									/>
								</label>
								<label className="adm-field adm-col-span-2">
									<span>Maps Location Link</span>
									<input
										className="adm-input"
										value={form.mapsUrl || ''}
										onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
									/>
								</label>
								<label className="adm-field">
									<span>Instagram URL</span>
									<input
										className="adm-input"
										value={form.instagramUrl || ''}
										onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
										placeholder="https://instagram.com/..."
									/>
								</label>
								<label className="adm-field">
									<span>Facebook URL</span>
									<input
										className="adm-input"
										value={form.facebookUrl || ''}
										onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
										placeholder="https://facebook.com/..."
									/>
								</label>
								<label className="adm-field adm-col-span-2">
									<span>LinkedIn URL</span>
									<input
										className="adm-input"
										value={form.linkedinUrl || ''}
										onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
										placeholder="https://linkedin.com/company/..."
									/>
								</label>
							</div>
						</div>
					)}

					{activeTab === 'copy' && (
						<div className="adm-stack">
							<div className="adm-card adm-stack">
								<div className="adm-card-head">
									<div>
										<h2>Homepage Hero Section</h2>
										<p>Controls the rounded full-width hero banner on the Home page.</p>
									</div>
								</div>
								<div className="adm-grid-2">
									<label className="adm-field">
										<span>Hero Kicker</span>
										<input
											className="adm-input"
											value={form.heroContent.kicker}
											onChange={(e) =>
												setForm({
													...form,
													heroContent: { ...form.heroContent, kicker: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Hero Headline</span>
										<input
											className="adm-input"
											value={form.heroContent.headline}
											onChange={(e) =>
												setForm({
													...form,
													heroContent: { ...form.heroContent, headline: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field adm-col-span-2">
										<span>Hero Subtext</span>
										<textarea
											className="adm-textarea"
											rows={2}
											value={form.heroContent.subtext}
											onChange={(e) =>
												setForm({
													...form,
													heroContent: { ...form.heroContent, subtext: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Primary CTA Label</span>
										<input
											className="adm-input"
											value={form.heroContent.primaryCtaLabel}
											onChange={(e) =>
												setForm({
													...form,
													heroContent: { ...form.heroContent, primaryCtaLabel: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Secondary CTA Label</span>
										<input
											className="adm-input"
											value={form.heroContent.secondaryCtaLabel}
											onChange={(e) =>
												setForm({
													...form,
													heroContent: { ...form.heroContent, secondaryCtaLabel: e.target.value },
												})
											}
										/>
									</label>
								</div>
								<ImageUploadField
									label="Hero Background Photo"
									folder="general"
									value={form.heroContent.heroImageUrl}
									onChange={(url) =>
										setForm({
											...form,
											heroContent: { ...form.heroContent, heroImageUrl: url },
										})
									}
									hint="High-resolution Sri Lanka landscape photo (1600×960+ recommended)."
								/>
							</div>

							<div className="adm-card adm-stack">
								<div className="adm-card-head">
									<div>
										<h2>About Us Story, Hospitality &amp; Vision</h2>
										<p>Controls copy and photo grids on /about and the Services page preview.</p>
									</div>
								</div>
								<div className="adm-grid-2">
									<label className="adm-field">
										<span>About Hero Kicker</span>
										<input
											className="adm-input"
											value={form.aboutContent.heroKicker}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, heroKicker: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>About Hero Headline</span>
										<input
											className="adm-input"
											value={form.aboutContent.heroHeadline}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, heroHeadline: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Story Title</span>
										<input
											className="adm-input"
											value={form.aboutContent.storyTitle}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, storyTitle: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Hospitality Title</span>
										<input
											className="adm-input"
											value={form.aboutContent.hospitalityTitle}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, hospitalityTitle: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field adm-col-span-2">
										<span>Story Introduction</span>
										<textarea
											className="adm-textarea"
											rows={2}
											value={form.aboutContent.storyIntro}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, storyIntro: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field adm-col-span-2">
										<span>Hospitality Body</span>
										<textarea
											className="adm-textarea"
											rows={2}
											value={form.aboutContent.hospitalityBody}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, hospitalityBody: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Vision Kicker</span>
										<input
											className="adm-input"
											value={form.aboutContent.visionKicker}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, visionKicker: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Vision Title</span>
										<input
											className="adm-input"
											value={form.aboutContent.visionTitle}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, visionTitle: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Vision Paragraph 1</span>
										<textarea
											className="adm-textarea"
											rows={3}
											value={form.aboutContent.visionParagraph1}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, visionParagraph1: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field">
										<span>Vision Paragraph 2</span>
										<textarea
											className="adm-textarea"
											rows={3}
											value={form.aboutContent.visionParagraph2}
											onChange={(e) =>
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, visionParagraph2: e.target.value },
												})
											}
										/>
									</label>
								</div>

								<div className="adm-grid-2">
									{[0, 1, 2, 3].map((idx) => (
										<ImageUploadField
											key={`story-${idx}`}
											label={`Story Grid Photo ${idx + 1}`}
											folder="about"
											value={form.aboutContent.storyImages[idx] || ''}
											onChange={(url) => {
												const next = [...form.aboutContent.storyImages];
												next[idx] = url;
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, storyImages: next },
												});
											}}
										/>
									))}
								</div>

								<div className="adm-grid-2">
									{[0, 1, 2].map((idx) => (
										<ImageUploadField
											key={`vision-${idx}`}
											label={`Vision Grid Photo ${idx + 1}`}
											folder="about"
											value={form.aboutContent.visionImages[idx] || ''}
											onChange={(url) => {
												const next = [...form.aboutContent.visionImages];
												next[idx] = url;
												setForm({
													...form,
													aboutContent: { ...form.aboutContent, visionImages: next },
												});
											}}
										/>
									))}
								</div>
							</div>

							<div className="adm-card adm-stack">
								<div className="adm-card-head">
									<div>
										<h2>Shared Pre-Footer CTA Banner</h2>
										<p>Appears above the footer alongside featured route cards.</p>
									</div>
								</div>
								<div className="adm-grid-2">
									<label className="adm-field adm-col-span-2">
										<span>Pre-Footer Headline</span>
										<input
											className="adm-input"
											value={form.preFooterContent.headline}
											onChange={(e) =>
												setForm({
													...form,
													preFooterContent: { ...form.preFooterContent, headline: e.target.value },
												})
											}
										/>
									</label>
									<label className="adm-field adm-col-span-2">
										<span>Pre-Footer Description</span>
										<textarea
											className="adm-textarea"
											rows={2}
											value={form.preFooterContent.description}
											onChange={(e) =>
												setForm({
													...form,
													preFooterContent: {
														...form.preFooterContent,
														description: e.target.value,
													},
												})
											}
										/>
									</label>
								</div>
							</div>
						</div>
					)}

					<div className="adm-form-actions">
						<button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{saving ? 'Saving Changes...' : 'Save Site Settings'}</span>
						</button>
					</div>
				</form>
			) : (
				<form onSubmit={handleSaveEmail} className="adm-stack">
					<div className="adm-card adm-stack">
						<div className="adm-card-head">
							<div>
								<h2>Gmail SMTP &amp; Encrypted App Password</h2>
								<p>
									Used to send branded Quote, Confirmation, and Decline emails directly from the
									Bookings Inbox. Stored encrypted with AES-256-GCM.
								</p>
							</div>
							{emailForm.hasSmtpPassword && (
								<span className="adm-pill adm-pill-ok">
									<ShieldCheck size={14} /> Encrypted Password Saved
								</span>
							)}
						</div>

						<div className="adm-grid-2">
							<label className="adm-field">
								<span>Gmail SMTP Address</span>
								<input
									className="adm-input"
									type="email"
									placeholder="bookings@gmail.com"
									value={emailForm.smtpEmail}
									onChange={(e) => setEmailForm({ ...emailForm, smtpEmail: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>
									Gmail 16-Character App Password{' '}
									{emailForm.hasSmtpPassword ? '(leave blank to keep current)' : ''}
								</span>
								<input
									className="adm-input"
									type="password"
									placeholder="xxxx xxxx xxxx xxxx"
									value={smtpPassword}
									onChange={(e) => setSmtpPassword(e.target.value)}
								/>
							</label>
							{emailForm.hasSmtpPassword && (
								<label className="adm-field adm-checkbox-field adm-col-span-2">
									<input
										type="checkbox"
										checked={clearPassword}
										onChange={(e) => setClearPassword(e.target.checked)}
									/>
									<span>Clear stored SMTP App Password</span>
								</label>
							)}
							<label className="adm-field">
								<span>Company Name</span>
								<input
									className="adm-input"
									required
									value={emailForm.companyName}
									onChange={(e) => setEmailForm({ ...emailForm, companyName: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>Sender Name</span>
								<input
									className="adm-input"
									required
									value={emailForm.senderName}
									onChange={(e) => setEmailForm({ ...emailForm, senderName: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>Sender Role / Title</span>
								<input
									className="adm-input"
									required
									value={emailForm.senderRole}
									onChange={(e) => setEmailForm({ ...emailForm, senderRole: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>Website URL in Signature</span>
								<input
									className="adm-input"
									value={emailForm.websiteUrl}
									onChange={(e) => setEmailForm({ ...emailForm, websiteUrl: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>Office Phone</span>
								<input
									className="adm-input"
									value={emailForm.officePhone}
									onChange={(e) => setEmailForm({ ...emailForm, officePhone: e.target.value })}
								/>
							</label>
							<label className="adm-field">
								<span>WhatsApp / Mobile Phone</span>
								<input
									className="adm-input"
									value={emailForm.mobilePhone}
									onChange={(e) => setEmailForm({ ...emailForm, mobilePhone: e.target.value })}
								/>
							</label>
						</div>

						<div className="adm-signature-preview">
							<div className="adm-kicker">LIVE EMAIL SIGNATURE PREVIEW</div>
							<div className="adm-signature-box">
								<strong>{emailForm.senderName || 'Sender Name'}</strong>
								<div>
									{emailForm.senderRole || 'Travel Coordinator'} ·{' '}
									{emailForm.companyName || 'Lanka Rides'}
								</div>
								<div>
									{emailForm.officePhone && `Tel: ${emailForm.officePhone} `}
									{emailForm.mobilePhone && `· WhatsApp: ${emailForm.mobilePhone}`}
								</div>
								{emailForm.websiteUrl && (
									<div style={{ color: form.accentColor }}>{emailForm.websiteUrl}</div>
								)}
							</div>
						</div>
					</div>

					<div className="adm-form-actions">
						<button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
							<Save size={16} />
							<span>{saving ? 'Saving SMTP...' : 'Save Email SMTP Settings'}</span>
						</button>
					</div>
				</form>
			)}
		</div>
	);
}
