'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Search, X, Check } from 'lucide-react';
import { SRI_LANKA_PRESET_LOCATIONS, type SriLankaPresetLocation } from '@/lib/visuals';

interface SriLankaLocationPickerProps {
	title: string;
	initialValue: string;
	onSelect: (locationName: string) => void;
	onClose: () => void;
}

interface NominatimItem {
	display_name: string;
	lat: string;
	lon: string;
}

declare global {
	interface Window {
		L?: {
			map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
			tileLayer: (url: string, opts?: Record<string, unknown>) => { addTo: (m: LeafletMap) => void };
			circleMarker: (
				latlng: [number, number],
				opts?: Record<string, unknown>
			) => LeafletMarker;
		};
	}
}

interface LeafletMap {
	setView: (latlng: [number, number], zoom: number) => void;
	on: (event: string, cb: (e: { latlng: { lat: number; lng: number } }) => void) => void;
	remove: () => void;
}

interface LeafletMarker {
	addTo: (m: LeafletMap) => LeafletMarker;
	setLatLng: (latlng: [number, number]) => void;
	bindPopup: (html: string) => LeafletMarker;
	openPopup: () => void;
}

function loadLeafletAssets(): Promise<boolean> {
	if (typeof window === 'undefined') return Promise.resolve(false);
	if (window.L) return Promise.resolve(true);

	return new Promise((resolve) => {
		if (!document.getElementById('leaflet-css-cdn')) {
			const link = document.createElement('link');
			link.id = 'leaflet-css-cdn';
			link.rel = 'stylesheet';
			link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
			document.head.appendChild(link);
		}

		const existingScript = document.getElementById('leaflet-js-cdn') as HTMLScriptElement | null;
		if (existingScript) {
			existingScript.addEventListener('load', () => resolve(Boolean(window.L)));
			existingScript.addEventListener('error', () => resolve(false));
			return;
		}

		const script = document.createElement('script');
		script.id = 'leaflet-js-cdn';
		script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
		script.async = true;
		script.onload = () => resolve(Boolean(window.L));
		script.onerror = () => resolve(false);
		document.head.appendChild(script);
	});
}

function findNearestPreset(lat: number, lng: number): SriLankaPresetLocation {
	let best = SRI_LANKA_PRESET_LOCATIONS[0];
	let bestDist = Infinity;
	for (const loc of SRI_LANKA_PRESET_LOCATIONS) {
		const d = (loc.lat - lat) ** 2 + (loc.lng - lng) ** 2;
		if (d < bestDist) {
			bestDist = d;
			best = loc;
		}
	}
	return best;
}

export function SriLankaLocationPicker({
	title,
	initialValue,
	onSelect,
	onClose,
}: SriLankaLocationPickerProps) {
	const matchedPreset =
		SRI_LANKA_PRESET_LOCATIONS.find(
			(p) =>
				p.name.toLowerCase() === initialValue.trim().toLowerCase() ||
				p.shortLabel.toLowerCase() === initialValue.trim().toLowerCase()
		) || SRI_LANKA_PRESET_LOCATIONS[0];

	const [search, setSearch] = useState('');
	const [selectedLabel, setSelectedLabel] = useState(initialValue.trim() || matchedPreset.name);
	const [coords, setCoords] = useState<{ lat: number; lng: number }>({
		lat: matchedPreset.lat,
		lng: matchedPreset.lng,
	});
	const [remoteResults, setRemoteResults] = useState<NominatimItem[]>([]);
	const [searchingRemote, setSearchingRemote] = useState(false);
	const [leafletReady, setLeafletReady] = useState(false);

	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapInstanceRef = useRef<LeafletMap | null>(null);
	const markerRef = useRef<LeafletMarker | null>(null);

	useEffect(() => {
		let cancelled = false;

		loadLeafletAssets().then((ok) => {
			if (cancelled || !ok || !mapContainerRef.current || !window.L) return;
			setLeafletReady(true);

			const L = window.L;
			const map = L.map(mapContainerRef.current, {
				center: [coords.lat, coords.lng],
				zoom: 8,
			});

			L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; OpenStreetMap contributors',
				maxZoom: 18,
			}).addTo(map);

			const activeMarker = L.circleMarker([coords.lat, coords.lng], {
				radius: 10,
				color: '#ffffff',
				weight: 3,
				fillColor: '#f97316',
				fillOpacity: 1,
			}).addTo(map);

			map.on('click', async (e) => {
				const { lat, lng } = e.latlng;
				setCoords({ lat, lng });
				activeMarker.setLatLng([lat, lng]);

				try {
					const res = await fetch(
						`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
						{ headers: { Accept: 'application/json' } }
					);
					if (res.ok) {
						const data = await res.json();
						if (data?.display_name) {
							const short = String(data.display_name)
								.split(',')
								.slice(0, 3)
								.map((s: string) => s.trim())
								.join(', ');
							setSelectedLabel(short);
							return;
						}
					}
				} catch {
					// Fallback to nearest Sri Lanka town
				}

				const nearest = findNearestPreset(lat, lng);
				setSelectedLabel(`Near ${nearest.shortLabel} (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
			});

			mapInstanceRef.current = map;
			markerRef.current = activeMarker;
		});

		return () => {
			cancelled = true;
			if (mapInstanceRef.current) {
				mapInstanceRef.current.remove();
				mapInstanceRef.current = null;
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	function pickLocation(label: string, lat: number, lng: number) {
		setSelectedLabel(label);
		setCoords({ lat, lng });
		if (mapInstanceRef.current && markerRef.current) {
			mapInstanceRef.current.setView([lat, lng], 11);
			markerRef.current.setLatLng([lat, lng]);
		}
	}

	async function handleRemoteSearch(e: React.FormEvent) {
		e.preventDefault();
		if (!search.trim()) return;
		setSearchingRemote(true);
		try {
			const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=lk&limit=5&q=${encodeURIComponent(
				search.trim()
			)}`;
			const res = await fetch(url, { headers: { Accept: 'application/json' } });
			if (res.ok) {
				const items = (await res.json()) as NominatimItem[];
				setRemoteResults(items);
			}
		} catch {
			setRemoteResults([]);
		} finally {
			setSearchingRemote(false);
		}
	}

	const localFiltered = search.trim()
		? SRI_LANKA_PRESET_LOCATIONS.filter(
				(loc) =>
					loc.name.toLowerCase().includes(search.toLowerCase()) ||
					loc.region.toLowerCase().includes(search.toLowerCase())
			)
		: SRI_LANKA_PRESET_LOCATIONS.filter((loc) => loc.featured);

	return (
		<div className="lr-modal-backdrop" onClick={onClose}>
			<div className="lr-modal-card" onClick={(e) => e.stopPropagation()}>
				<div className="lr-modal-head">
					<div>
						<span className="lr-kicker">SRI LANKA OPENSTREETMAP PICKER</span>
						<h3 style={{ margin: '4px 0 0', fontSize: 22 }}>{title}</h3>
					</div>
					<button type="button" onClick={onClose} className="lr-circle-btn" aria-label="Close">
						<X size={18} />
					</button>
				</div>

				{/* Search Bar */}
				<form onSubmit={handleRemoteSearch} style={{ display: 'flex', gap: 8 }}>
					<div style={{ position: 'relative', flex: 1 }}>
						<Search
							size={16}
							style={{
								position: 'absolute',
								left: 13,
								top: '50%',
								transform: 'translateY(-50%)',
								color: 'var(--ink-soft)',
							}}
						/>
						<input
							type="text"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search any hotel, airport, town, or beach in Sri Lanka..."
							className="lr-input"
							style={{ paddingLeft: 38 }}
						/>
					</div>
					<button type="submit" disabled={searchingRemote} className="lr-btn lr-btn-dark">
						{searchingRemote ? 'Searching...' : 'Search Map'}
					</button>
				</form>

				{/* Quick Preset Chips */}
				<div className="lr-preset-chips">
					{localFiltered.map((preset) => (
						<button
							key={preset.name}
							type="button"
							onClick={() => pickLocation(preset.name, preset.lat, preset.lng)}
							className={`lr-preset-chip ${selectedLabel === preset.name ? 'is-selected' : ''}`}
						>
							{preset.shortLabel}
						</button>
					))}
				</div>

				{/* OpenStreetMap Nominatim Results */}
				{remoteResults.length > 0 && (
					<div
						style={{
							marginBottom: 14,
							display: 'flex',
							flexDirection: 'column',
							gap: 6,
							maxHeight: 140,
							overflowY: 'auto',
						}}
					>
						{remoteResults.map((item, idx) => {
							const cleanLabel = item.display_name
								.split(',')
								.slice(0, 3)
								.map((s) => s.trim())
								.join(', ');
							return (
								<button
									key={idx}
									type="button"
									onClick={() => {
										pickLocation(cleanLabel, Number(item.lat), Number(item.lon));
										setRemoteResults([]);
									}}
									style={{
										textAlign: 'left',
										padding: '9px 12px',
										borderRadius: 10,
										border: '1px solid var(--border)',
										background: '#fafafa',
										cursor: 'pointer',
										fontSize: 13,
									}}
								>
									<MapPin size={13} style={{ display: 'inline', marginRight: 6, color: 'var(--accent)' }} />
									{item.display_name}
								</button>
							);
						})}
					</div>
				)}

				{/* Interactive Leaflet OpenStreetMap Canvas */}
				<div ref={mapContainerRef} className="lr-map-canvas">
					{!leafletReady && (
						<div
							style={{
								height: '100%',
								display: 'grid',
								placeItems: 'center',
								padding: 20,
								textAlign: 'center',
								color: 'var(--ink-muted)',
								fontSize: 14,
							}}
						>
							<div>
								<MapPin size={26} color="var(--accent)" style={{ margin: '0 auto 8px' }} />
								<div>Loading interactive Sri Lanka OpenStreetMap...</div>
								<small>You can also select any preset chip above or type a custom address below.</small>
							</div>
						</div>
					)}
				</div>

				<p style={{ margin: '10px 0 14px', fontSize: 12.5, color: 'var(--ink-soft)' }}>
					Tip: Click anywhere on the Sri Lanka map to drop a pin, choose a preset chip, or refine
					your exact hotel/villa name below.
				</p>

				{/* Selected Location Confirmation */}
				<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
					<input
						type="text"
						value={selectedLabel}
						onChange={(e) => setSelectedLabel(e.target.value)}
						className="lr-input"
						style={{ flex: 1, minWidth: 240 }}
						placeholder="Selected pickup or drop-off location"
					/>
					<button
						type="button"
						onClick={() => {
							if (selectedLabel.trim()) {
								onSelect(selectedLabel.trim());
							}
						}}
						className="lr-btn lr-btn-accent"
					>
						<Check size={16} />
						<span>Confirm Location</span>
					</button>
				</div>
			</div>
		</div>
	);
}
