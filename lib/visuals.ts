export interface SriLankaPresetLocation {
	name: string;
	shortLabel: string;
	region: string;
	lat: number;
	lng: number;
	featured?: boolean;
}

export const SRI_LANKA_PRESET_LOCATIONS: SriLankaPresetLocation[] = [
	{
		name: 'Bandaranaike International Airport (CMB)',
		shortLabel: 'Airport (CMB)',
		region: 'Katunayake · Western Province',
		lat: 7.1808,
		lng: 79.8841,
		featured: true,
	},
	{
		name: 'Colombo City',
		shortLabel: 'Colombo',
		region: 'Commercial Capital · West Coast',
		lat: 6.9271,
		lng: 79.8612,
		featured: true,
	},
	{
		name: 'Kandy',
		shortLabel: 'Kandy',
		region: 'Cultural Capital · Central Province',
		lat: 7.2906,
		lng: 80.6337,
		featured: true,
	},
	{
		name: 'Ella',
		shortLabel: 'Ella',
		region: 'Hill Country · Badulla District',
		lat: 6.8667,
		lng: 81.0466,
		featured: true,
	},
	{
		name: 'Galle Fort',
		shortLabel: 'Galle Fort',
		region: 'UNESCO Heritage · Southern Coast',
		lat: 6.0269,
		lng: 80.217,
		featured: true,
	},
	{
		name: 'Mirissa',
		shortLabel: 'Mirissa',
		region: 'Whale Watching & Beaches · South Coast',
		lat: 5.9483,
		lng: 80.4716,
		featured: true,
	},
	{
		name: 'Arugam Bay',
		shortLabel: 'Arugam Bay',
		region: 'Surf Point · Eastern Province',
		lat: 6.839,
		lng: 81.8364,
		featured: true,
	},
	{
		name: 'Sigiriya',
		shortLabel: 'Sigiriya',
		region: 'Cultural Triangle · Lion Rock',
		lat: 7.957,
		lng: 80.7603,
		featured: true,
	},
	{
		name: 'Nuwara Eliya',
		shortLabel: 'Nuwara Eliya',
		region: 'Tea Highlands · Central Province',
		lat: 6.9497,
		lng: 80.7891,
	},
	{
		name: 'Yala National Park (Tissamaharama)',
		shortLabel: 'Yala',
		region: 'Wildlife Safari · Southeast Coast',
		lat: 6.2833,
		lng: 81.2833,
	},
	{
		name: 'Negombo Beach',
		shortLabel: 'Negombo',
		region: 'Lagoon & Beach · Near Airport',
		lat: 7.2083,
		lng: 79.8358,
	},
	{
		name: 'Bentota',
		shortLabel: 'Bentota',
		region: 'Resort Coast · Southwest',
		lat: 6.4259,
		lng: 79.9952,
	},
	{
		name: 'Weligama Bay',
		shortLabel: 'Weligama',
		region: 'Surf Cove · Southern Province',
		lat: 5.9748,
		lng: 80.4295,
	},
	{
		name: 'Hiriketiya Beach',
		shortLabel: 'Hiriketiya',
		region: 'Horseshoe Bay · Dickwella',
		lat: 5.9628,
		lng: 80.7069,
	},
	{
		name: 'Udawalawe National Park',
		shortLabel: 'Udawalawe',
		region: 'Elephant Sanctuary · Sabaragamuwa',
		lat: 6.4389,
		lng: 80.8886,
	},
	{
		name: 'Dambulla Cave Temple',
		shortLabel: 'Dambulla',
		region: 'Cultural Triangle · Matale',
		lat: 7.8567,
		lng: 80.6492,
	},
	{
		name: 'Trincomalee & Nilaveli',
		shortLabel: 'Trincomalee',
		region: 'East Coast Bays · Eastern Province',
		lat: 8.5874,
		lng: 81.2152,
	},
	{
		name: 'Anuradhapura Sacred City',
		shortLabel: 'Anuradhapura',
		region: 'Ancient Capital · North Central',
		lat: 8.3114,
		lng: 80.4037,
	},
	{
		name: 'Polonnaruwa Ancient City',
		shortLabel: 'Polonnaruwa',
		region: 'Cultural Triangle · North Central',
		lat: 7.9403,
		lng: 81.0188,
	},
	{
		name: 'Jaffna',
		shortLabel: 'Jaffna',
		region: 'Northern Peninsula · Northern Province',
		lat: 9.6615,
		lng: 80.0255,
	},
];

function svgToDataUri(svg: string): string {
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DESTINATION_THEMES: Record<string, { c1: string; c2: string; c3: string; accent: string }> = {
	ella: { c1: '#0f2922', c2: '#1d4d3e', c3: '#3b7a57', accent: '#f59e0b' },
	kandy: { c1: '#23192d', c2: '#482c5c', c3: '#7c4d8b', accent: '#fbbf24' },
	galle: { c1: '#17253b', c2: '#254b6e', c3: '#d97706', accent: '#fde68a' },
	mirissa: { c1: '#0c2d48', c2: '#145da0', c3: '#2e8bc0', accent: '#fb923c' },
	'arugam-bay': { c1: '#1a2a3a', c2: '#0f6275', c3: '#e07a5f', accent: '#fcd34d' },
	sigiriya: { c1: '#241c15', c2: '#5c3a21', c3: '#2d5a27', accent: '#f97316' },
	'nuwara-eliya': { c1: '#102a25', c2: '#1f5e4b', c3: '#529471', accent: '#a7f3d0' },
	'yala-national-park': { c1: '#2b2114', c2: '#6b4c2a', c3: '#a8763e', accent: '#fbbf24' },
};

export function getDestinationVisualUrl(
	slug: string,
	customUrl?: string | null,
	variant = 0
): string {
	if (customUrl && customUrl.trim()) {
		return customUrl.trim();
	}

	const base = DESTINATION_THEMES[slug] ?? {
		c1: '#18181b',
		c2: '#27272a',
		c3: '#3f3f46',
		accent: '#f97316',
	};

	const sunX = variant === 1 ? 260 : variant === 2 ? 920 : 780;
	const sunY = variant === 1 ? 210 : 180;

	return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${base.c1}" />
      <stop offset="55%" stop-color="${base.c2}" />
      <stop offset="100%" stop-color="${base.c3}" />
    </linearGradient>
    <radialGradient id="glow" cx="65%" cy="25%" r="55%">
      <stop offset="0%" stop-color="${base.accent}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="${base.accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)" />
  <rect width="1200" height="800" fill="url(#glow)" />
  <circle cx="${sunX}" cy="${sunY}" r="74" fill="${base.accent}" fill-opacity="0.32" />
  <circle cx="${sunX}" cy="${sunY}" r="42" fill="${base.accent}" fill-opacity="0.65" />
  <path d="M0 540 Q260 390 540 490 T1200 450 L1200 800 L0 800 Z" fill="${base.c2}" fill-opacity="0.72" />
  <path d="M0 620 Q340 500 690 590 T1200 560 L1200 800 L0 800 Z" fill="${base.c1}" fill-opacity="0.88" />
  <path d="M0 710 Q420 650 860 705 T1200 685 L1200 800 L0 800 Z" fill="#09090b" fill-opacity="0.65" />
</svg>`);
}

export function getHeroVisualUrl(customUrl?: string | null): string {
	if (customUrl && customUrl.trim()) {
		return customUrl.trim();
	}
	return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0d1b1e" />
      <stop offset="48%" stop-color="#1b3a36" />
      <stop offset="100%" stop-color="#2c221e" />
    </linearGradient>
    <radialGradient id="sunrise" cx="76%" cy="28%" r="48%">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.52" />
      <stop offset="55%" stop-color="#fb923c" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1600" height="960" fill="url(#bg)" />
  <rect width="1600" height="960" fill="url(#sunrise)" />
  <circle cx="1210" cy="260" r="105" fill="#fb923c" fill-opacity="0.24" />
  <circle cx="1210" cy="260" r="58" fill="#fed7aa" fill-opacity="0.48" />
  <path d="M0 590 Q320 430 680 540 T1600 470 L1600 960 L0 960 Z" fill="#132a28" fill-opacity="0.82" />
  <path d="M0 680 Q460 545 920 655 T1600 615 L1600 960 L0 960 Z" fill="#0e1b1a" fill-opacity="0.9" />
  <path d="M0 790 Q540 720 1100 780 T1600 750 L1600 960 L0 960 Z" fill="#09090b" fill-opacity="0.92" />
</svg>`);
}

export function getVehicleVisualUrl(categoryOrSlug: string, customUrl?: string | null): string {
	if (customUrl && customUrl.trim()) {
		return customUrl.trim();
	}
	const key = categoryOrSlug.toLowerCase();
	let silhouette =
		'M210 350 L275 340 L355 270 L575 270 L665 335 L750 350 L755 395 L205 395 Z'; // Sedan
	let accent = '#f97316';

	if (key.includes('suv')) {
		silhouette =
			'M195 350 L260 338 L330 255 L650 255 L715 328 L765 345 L765 398 L195 398 Z';
		accent = '#ea580c';
	} else if (key.includes('van')) {
		silhouette =
			'M185 395 L185 270 Q185 245 215 245 L675 245 Q725 245 755 315 L770 355 L770 398 Z';
		accent = '#f59e0b';
	} else if (key.includes('hatch')) {
		silhouette =
			'M245 352 L305 340 L380 272 L585 272 L655 345 L705 358 L705 396 L240 396 Z';
		accent = '#fb923c';
	}

	return svgToDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 560" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="studio" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#18181b" />
      <stop offset="60%" stop-color="#27272a" />
      <stop offset="100%" stop-color="#111111" />
    </linearGradient>
    <radialGradient id="spot" cx="50%" cy="42%" r="52%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="960" height="560" fill="url(#studio)" />
  <rect width="960" height="560" fill="url(#spot)" />
  <ellipse cx="480" cy="424" rx="310" ry="22" fill="#000000" fill-opacity="0.55" />
  <path d="${silhouette}" fill="#f4f4f5" fill-opacity="0.92" />
  <path d="M365 282 L565 282 L630 332 L315 332 Z" fill="#18181b" fill-opacity="0.82" />
  <circle cx="315" cy="398" r="42" fill="#18181b" stroke="#52525b" stroke-width="8" />
  <circle cx="315" cy="398" r="16" fill="#d4d4d8" />
  <circle cx="645" cy="398" r="42" fill="#18181b" stroke="#52525b" stroke-width="8" />
  <circle cx="645" cy="398" r="16" fill="#d4d4d8" />
</svg>`);
}
