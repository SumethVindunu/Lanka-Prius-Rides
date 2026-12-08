export interface DestinationActivity {
	title: string;
	category: string;
}

export interface DestinationFacts {
	fromAirport: string;
	fromColombo: string;
	weather: string;
	bestTime: string;
	elevation: string;
}

export interface DestinationSidebarMeta {
	popularRoute: string;
	suggestedDuration: string;
	recommendedVehicle: string;
	distanceFromCmb: string;
}

export interface HeroContentConfig {
	kicker: string;
	headline: string;
	subtext: string;
	primaryCtaLabel: string;
	primaryCtaHref: string;
	secondaryCtaLabel: string;
	secondaryCtaHref: string;
	heroImageUrl: string;
}

export interface AboutContentConfig {
	heroKicker: string;
	heroHeadline: string;
	storyTitle: string;
	storyIntro: string;
	hospitalityTitle: string;
	hospitalityBody: string;
	visionKicker: string;
	visionTitle: string;
	visionParagraph1: string;
	visionParagraph2: string;
	storyImages: string[];
	visionImages: string[];
}

export interface PreFooterContentConfig {
	headline: string;
	description: string;
	primaryCtaLabel: string;
	secondaryCtaLabel: string;
}

export const DEFAULT_SITE_SETTINGS = {
	id: 'default',
	appName: 'Lanka Rides',
	shortName: 'Lanka Rides',
	tagline: 'Private Rides · Local Knowledge',
	logoLightUrl: null as string | null,
	logoDarkUrl: null as string | null,
	faviconUrl: null as string | null,
	accentColor: '#f97316',
	phonePrimary: '+94 11 234 5678',
	phoneSecondary: '+94 77 123 4567',
	whatsappNumber: '+94771234567',
	showWhatsappFloat: true,
	contactEmail: 'hello@lankarides.lk',
	bookingsEmail: 'bookings@lankarides.lk',
	workingHours: '24/7',
	officeAddress: 'Colombo, Sri Lanka',
	mapsUrl: 'https://maps.google.com/?q=Colombo,Sri+Lanka',
	instagramUrl: '',
	facebookUrl: '',
	linkedinUrl: '',
	copyrightText: 'LANKA RIDES, ALL RIGHTS RESERVED.',
	seoTitle: 'Lanka Rides | Private Drivers & Island Tours in Sri Lanka',
	seoDescription:
		'From airport pickups to custom island tours, explore Sri Lanka with a trusted local driver.',
	seoKeywords: [
		'Sri Lanka private driver',
		'Colombo airport transfer',
		'Sri Lanka tours',
		'KDH van hire Sri Lanka',
		'SUV rental with driver Sri Lanka',
	],
	heroContent: {
		kicker: 'PRIVATE RIDES · LOCAL KNOWLEDGE',
		headline: 'Discover Sri Lanka, one ride at a time.',
		subtext:
			'From airport pickups to island tours, explore Sri Lanka with a trusted local driver.',
		primaryCtaLabel: 'Plan your ride',
		primaryCtaHref: '/booking',
		secondaryCtaLabel: 'Explore destinations',
		secondaryCtaHref: '/destinations',
		heroImageUrl: '',
	} satisfies HeroContentConfig,
	aboutContent: {
		heroKicker: 'A LOCAL PERSPECTIVE',
		heroHeadline: 'Good journeys begin with good people.',
		storyTitle: 'About Lanka Rides',
		storyIntro:
			'We pair clean, comfortable private vehicles with English-speaking Sri Lankan drivers who know every hill road, scenic lookout, and hidden stop.',
		hospitalityTitle: 'Local Drivers Committed to Real Hospitality',
		hospitalityBody:
			'Every transfer and multi-day journey is flexible—stop for fresh king coconut along the coast, pause at a tea estate in the highlands, or adjust your schedule as you travel.',
		visionKicker: 'OUR VISION',
		visionTitle: 'Guiding Every Island Journey With Confidence',
		visionParagraph1:
			'Traveling across Sri Lanka should feel effortless, transparent, and welcoming from the moment you step out of Bandaranaike International Airport.',
		visionParagraph2:
			'Whether you need a quick hotel transfer or a 14-day round-island itinerary, our team focuses on punctual pickups, clear pricing, and genuine local insight.',
		storyImages: [],
		visionImages: [],
	} satisfies AboutContentConfig,
	preFooterContent: {
		headline: 'Planning a journey across Sri Lanka?',
		description:
			'We pair comfortable private vehicles with trusted local drivers for airport transfers and custom island tours.',
		primaryCtaLabel: 'Book a ride',
		secondaryCtaLabel: 'Explore destinations',
	} satisfies PreFooterContentConfig,
};

export const DEFAULT_VEHICLES = [
	{
		name: 'Sedan',
		slug: 'sedan',
		subtitle: 'Long Distance Comfort',
		category: 'Sedan',
		ratePerKm: 120,
		currency: 'LKR',
		seats: 3,
		luggage: 3,
		rating: 5.0,
		reviewCount: 120,
		description:
			'Smooth air-conditioned saloon ideal for couples, airport transfers, and city-to-coast highway trips.',
		features: ['Air Conditioning', 'English-Speaking Driver', 'Bottled Water', 'Highway Tolls Ready'],
		featured: true,
		sortOrder: 1,
	},
	{
		name: 'SUV',
		slug: 'suv',
		subtitle: 'Island Explorer (Prado Style)',
		category: 'SUV',
		ratePerKm: 250,
		currency: 'LKR',
		seats: 4,
		luggage: 4,
		rating: 4.9,
		reviewCount: 145,
		description:
			'Elevated comfort and power built for hill country passes, national park approaches, and multi-day island tours.',
		features: ['4x4 Comfort', 'Hill Country Ready', 'Spacious Legroom', 'USB Charging'],
		featured: true,
		sortOrder: 2,
	},
	{
		name: 'Hatchback',
		slug: 'hatchback',
		subtitle: 'City & Coastal Hopper',
		category: 'Hatchback',
		ratePerKm: 95,
		currency: 'LKR',
		seats: 3,
		luggage: 2,
		rating: 4.8,
		reviewCount: 90,
		description:
			'Agile, fuel-efficient ride for solo travelers or pairs hopping between Colombo, Galle, and southern beaches.',
		features: ['Budget Friendly', 'Air Conditioning', 'Easy City Access', 'Flexible Stops'],
		featured: true,
		sortOrder: 3,
	},
	{
		name: 'Van',
		slug: 'van',
		subtitle: 'Group & Family Travel (KDH)',
		category: 'Van',
		ratePerKm: 280,
		currency: 'LKR',
		seats: 9,
		luggage: 8,
		rating: 4.9,
		reviewCount: 210,
		description:
			'Spacious high-roof Toyota KDH van with dual A/C and generous luggage capacity for families and surf or tour groups.',
		features: ['High-Roof Cabin', 'Dual A/C', 'Surfboard & Luggage Space', 'Reclining Seats'],
		featured: true,
		sortOrder: 4,
	},
];

export const DEFAULT_SERVICES = [
	{
		title: 'Airport Transfers',
		slug: 'airport-transfers',
		summary:
			'Meet-and-greet pickups from Bandaranaike International Airport (CMB) to Colombo, Negombo, Kandy, Galle, or anywhere on the island.',
		icon: 'plane',
		isHighlighted: true,
		sortOrder: 1,
	},
	{
		title: 'Private Day Trips',
		slug: 'private-day-trips',
		summary:
			'Curated full-day excursions to Sigiriya, Galle Fort, Kandy, or Udawalawe with flexible photo and dining stops.',
		icon: 'sun',
		isHighlighted: false,
		sortOrder: 2,
	},
	{
		title: 'Multi-Day Journeys',
		slug: 'multi-day-journeys',
		summary:
			'Travel with one dedicated local driver across Sri Lanka’s Cultural Triangle, misty tea highlands, and south coast.',
		icon: 'map',
		isHighlighted: false,
		sortOrder: 3,
	},
	{
		title: 'Custom Itineraries',
		slug: 'custom-itineraries',
		summary:
			'Share your bucket list and travel pace—we help plan realistic drive times, scenic routes, and hidden viewpoints.',
		icon: 'compass',
		isHighlighted: false,
		sortOrder: 4,
	},
	{
		title: 'City & Hotel Transfers',
		slug: 'city-hotel-transfers',
		summary:
			'Point-to-point private transfers between resorts, villas, and railway stations with reliable door-to-door service.',
		icon: 'building',
		isHighlighted: false,
		sortOrder: 5,
	},
	{
		title: 'Safari & Park Rides',
		slug: 'safari-park-rides',
		summary:
			'Seamless transfers to Yala, Udawalawe, Minneriya, and Wilpattu paired with trusted local safari jeep coordination.',
		icon: 'trees',
		isHighlighted: false,
		sortOrder: 6,
	},
];

export const DEFAULT_DESTINATIONS = [
	{
		name: 'Ella',
		slug: 'ella',
		kicker: 'HILL COUNTRY ESCAPE',
		tagline: 'Mountain views and scenic train rides.',
		district: 'Badulla District, Central Highlands',
		rating: 4.9,
		shortDescription:
			'Misty tea valleys, iconic stone viaducts, and relaxed mountain cafes make Ella a favorite highland stop.',
		fullDescription:
			'Nestled in the central highlands, Ella offers cool mountain air, sweeping views across Ella Gap, and easy trails like Little Adam’s Peak. Pair a scenic train segment from Nanu Oya with your private driver waiting with your luggage at the station.',
		activities: [
			{ title: 'Nine Arch Bridge Walk', category: 'Sightseeing' },
			{ title: 'Little Adam’s Peak Hike', category: 'Trails' },
			{ title: 'Ravana Falls Stop', category: 'Waterfalls' },
			{ title: 'Tea Factory Tour', category: 'Culture' },
			{ title: 'Ella Rock Viewpoint', category: 'Trekking' },
			{ title: 'Flying Ravana Zipline', category: 'Adventure' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '5.5 – 6.5 hrs',
			fromColombo: '5.5 hrs (210 km)',
			weather: '18°C – 26°C',
			bestTime: 'Jan – May',
			elevation: '1,041 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Kandy → Nuwara Eliya → Ella',
			suggestedDuration: '2 – 3 Days',
			recommendedVehicle: 'SUV or High-Roof Van',
			distanceFromCmb: '235 km',
		} satisfies DestinationSidebarMeta,
		featured: true,
		sortOrder: 1,
	},
	{
		name: 'Kandy',
		slug: 'kandy',
		kicker: 'CULTURAL HEART',
		tagline: 'Sacred heritage beside a tranquil highland lake.',
		district: 'Kandy District, Central Province',
		rating: 4.9,
		shortDescription:
			'Home to the Temple of the Sacred Tooth Relic, royal botanical gardens, and lush hillside viewpoints.',
		fullDescription:
			'Surrounded by verdant hills and the Mahaweli River, Kandy is Sri Lanka’s cultural capital. Explore centuries-old Kandyan traditions, spice gardens, and vibrant evening cultural performances before continuing into tea country.',
		activities: [
			{ title: 'Temple of the Tooth Relic', category: 'Heritage' },
			{ title: 'Peradeniya Botanical Gardens', category: 'Nature' },
			{ title: 'Kandy Lake Walk', category: 'Relaxation' },
			{ title: 'Bahirawakanda Viewpoint', category: 'Sightseeing' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '3 – 3.5 hrs',
			fromColombo: '3.5 hrs (115 km)',
			weather: '20°C – 29°C',
			bestTime: 'Dec – Apr',
			elevation: '500 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Airport (CMB) → Pinnawala → Kandy',
			suggestedDuration: '1 – 2 Days',
			recommendedVehicle: 'Comfort Sedan or SUV',
			distanceFromCmb: '105 km',
		} satisfies DestinationSidebarMeta,
		featured: true,
		sortOrder: 2,
	},
	{
		name: 'Galle',
		slug: 'galle',
		kicker: 'COASTAL HERITAGE',
		tagline: 'Cobblestone ramparts and Indian Ocean sunsets.',
		district: 'Galle District, Southern Province',
		rating: 4.9,
		shortDescription:
			'A UNESCO-listed Dutch fort lined with boutique cafes, galleries, and dramatic oceanfront walls.',
		fullDescription:
			'Easily reached via the Southern Expressway, Galle Fort blends colonial architecture with modern Sri Lankan hospitality. Stroll the lighthouse ramparts at sunset and base yourself here for nearby southern beaches.',
		activities: [
			{ title: 'Galle Fort Rampart Walk', category: 'Heritage' },
			{ title: 'Galle Lighthouse Sunset', category: 'Sightseeing' },
			{ title: 'Unawatuna & Jungle Beach', category: 'Beaches' },
			{ title: 'Koggala Lake Boat Ride', category: 'Nature' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '2.5 hrs',
			fromColombo: '2 hrs (125 km)',
			weather: '26°C – 31°C',
			bestTime: 'Nov – Apr',
			elevation: '12 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Airport (CMB) → Bentota → Galle',
			suggestedDuration: '1 – 2 Days',
			recommendedVehicle: 'Sedan or Hatchback',
			distanceFromCmb: '155 km',
		} satisfies DestinationSidebarMeta,
		featured: true,
		sortOrder: 3,
	},
	{
		name: 'Mirissa',
		slug: 'mirissa',
		kicker: 'SOUTHERN COAST',
		tagline: 'Palm-fringed bays, surf breaks, and blue whales.',
		district: 'Matara District, Southern Province',
		rating: 4.8,
		shortDescription:
			'Golden crescent beaches, Coconut Tree Hill, and seasonal whale-watching excursions on the south coast.',
		fullDescription:
			'Mirissa is the laid-back hub of Sri Lanka’s south coast. Wake up early for offshore whale watching, snorkel with sea turtles in nearby Polhena or Weligama, and enjoy fresh seafood right on the sand.',
		activities: [
			{ title: 'Coconut Tree Hill Sunrise', category: 'Sightseeing' },
			{ title: 'Seasonal Whale Watching', category: 'Marine Life' },
			{ title: 'Secret Beach Cove', category: 'Beaches' },
			{ title: 'Weligama Surf Lessons', category: 'Surfing' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '3 hrs',
			fromColombo: '2.5 hrs (150 km)',
			weather: '26°C – 32°C',
			bestTime: 'Nov – Apr',
			elevation: '4 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Galle → Mirissa → Yala',
			suggestedDuration: '2 – 3 Days',
			recommendedVehicle: 'Sedan or KDH Van',
			distanceFromCmb: '180 km',
		} satisfies DestinationSidebarMeta,
		featured: true,
		sortOrder: 4,
	},
	{
		name: 'Arugam Bay',
		slug: 'arugam-bay',
		kicker: 'EAST COAST SURF',
		tagline: 'World-class right-hand point breaks and lagoon safaris.',
		district: 'Ampara District, Eastern Province',
		rating: 4.8,
		shortDescription:
			'Sri Lanka’s iconic east coast surf town with laid-back beach vibes and Kumana wildlife nearby.',
		fullDescription:
			'During the May-to-September east coast season, Arugam Bay comes alive with warm swells, breezy beach cafes, and tranquil lagoon safaris teeming with elephants and migratory birds.',
		activities: [
			{ title: 'Main Point Surfing', category: 'Surfing' },
			{ title: 'Pottuvil Lagoon Safari', category: 'Wildlife' },
			{ title: 'Elephant Rock Sunset', category: 'Viewpoints' },
			{ title: 'Kumana National Park', category: 'Safari' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '6.5 – 7 hrs',
			fromColombo: '6.5 hrs (320 km)',
			weather: '27°C – 33°C',
			bestTime: 'May – Sep',
			elevation: '5 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Ella → Arugam Bay',
			suggestedDuration: '3 – 4 Days',
			recommendedVehicle: 'SUV or High-Roof Van',
			distanceFromCmb: '335 km',
		} satisfies DestinationSidebarMeta,
		featured: true,
		sortOrder: 5,
	},
	{
		name: 'Sigiriya',
		slug: 'sigiriya',
		kicker: 'CULTURAL TRIANGLE',
		tagline: 'Ancient sky palace rising above emerald jungle.',
		district: 'Matale District, Central Province',
		rating: 4.9,
		shortDescription:
			'Climb the 5th-century Lion Rock fortress, explore Dambulla cave temples, and spot wild elephants nearby.',
		fullDescription:
			'Sigiriya anchors Sri Lanka’s Cultural Triangle. Pair a sunrise climb up Sigiriya or Pidurangala Rock with an afternoon elephant gathering safari in Minneriya or Kaudulla National Park.',
		activities: [
			{ title: 'Sigiriya Lion Rock Fortress', category: 'UNESCO Heritage' },
			{ title: 'Pidurangala Sunrise Climb', category: 'Hiking' },
			{ title: 'Minneriya Elephant Safari', category: 'Wildlife' },
			{ title: 'Dambulla Cave Temple', category: 'Culture' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '3.5 – 4 hrs',
			fromColombo: '4 hrs (175 km)',
			weather: '24°C – 33°C',
			bestTime: 'Jan – Sep',
			elevation: '200 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Airport (CMB) → Sigiriya → Kandy',
			suggestedDuration: '2 Days',
			recommendedVehicle: 'Comfort Sedan or SUV',
			distanceFromCmb: '150 km',
		} satisfies DestinationSidebarMeta,
		featured: false,
		sortOrder: 6,
	},
	{
		name: 'Nuwara Eliya',
		slug: 'nuwara-eliya',
		kicker: 'TEA COUNTRY',
		tagline: 'Rolling emerald estates and cool highland mist.',
		district: 'Nuwara Eliya District, Central Highlands',
		rating: 4.8,
		shortDescription:
			'Historic Ceylon tea plantations, colonial bungalows, Gregory Lake, and Horton Plains cloud forest.',
		fullDescription:
			'Known as Little England, Nuwara Eliya sits high among Sri Lanka’s finest tea slopes. Enjoy fresh Ceylon tea straight from estate factories and venture out to World’s End at Horton Plains.',
		activities: [
			{ title: 'Ceylon Tea Estate Tour', category: 'Culture' },
			{ title: 'Horton Plains & World’s End', category: 'Hiking' },
			{ title: 'Gregory Lake Promenade', category: 'Relaxation' },
			{ title: 'Ramboda Falls Stop', category: 'Waterfalls' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '4.5 – 5 hrs',
			fromColombo: '5 hrs (165 km)',
			weather: '12°C – 21°C',
			bestTime: 'Feb – May',
			elevation: '1,868 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Kandy → Nuwara Eliya → Ella',
			suggestedDuration: '1 – 2 Days',
			recommendedVehicle: 'SUV or Sedan',
			distanceFromCmb: '160 km',
		} satisfies DestinationSidebarMeta,
		featured: false,
		sortOrder: 7,
	},
	{
		name: 'Yala National Park',
		slug: 'yala-national-park',
		kicker: 'WILDLIFE SAFARI',
		tagline: 'Leopards, elephants, and untamed coastal wilderness.',
		district: 'Hambantota District, Southern Province',
		rating: 4.9,
		shortDescription:
			'Sri Lanka’s most celebrated national park, home to leopards, sloth bears, elephants, and coastal lagoons.',
		fullDescription:
			'Located in the island’s southeast, Yala combines dry monsoon forest with dramatic ocean dunes. We transfer you comfortably from Ella or the south coast to Tissamaharama and coordinate trusted safari jeeps.',
		activities: [
			{ title: 'Morning Leopard Safari', category: 'Wildlife' },
			{ title: 'Tissa Wewa Sunset', category: 'Nature' },
			{ title: 'Bundala Bird Sanctuary', category: 'Birdwatching' },
		] satisfies DestinationActivity[],
		facts: {
			fromAirport: '4.5 hrs',
			fromColombo: '4.5 hrs (270 km)',
			weather: '26°C – 33°C',
			bestTime: 'Feb – Jul',
			elevation: '30 m',
		} satisfies DestinationFacts,
		sidebarMeta: {
			popularRoute: 'Ella → Yala → Mirissa',
			suggestedDuration: '1 – 2 Days',
			recommendedVehicle: 'SUV or KDH Van',
			distanceFromCmb: '285 km',
		} satisfies DestinationSidebarMeta,
		featured: false,
		sortOrder: 8,
	},
];

export const DEFAULT_TOURS = [
	{
		title: 'Ella Mountain Escape',
		slug: 'ella-mountain-escape',
		routeLabel: 'Colombo → Ella',
		vehicleLabel: 'SUV (Prado)',
		duration: '3 Days · Private Journey',
		priceLabel: 'Custom Quote',
		summary:
			'Wind through misty tea estates, cross Nine Arch Bridge, and wake up to panoramic views over Ella Gap.',
		destinationSlug: 'ella',
		showInPreFooter: true,
		featured: true,
		sortOrder: 1,
	},
	{
		title: 'South Coast & Safari Trail',
		slug: 'south-coast-safari-trail',
		routeLabel: 'Galle → Mirissa & Yala',
		vehicleLabel: 'High-Roof Van (KDH)',
		duration: '4 Days · Private Journey',
		priceLabel: 'Custom Quote',
		summary:
			'Combine Dutch fort sunsets in Galle, palm-lined beaches in Mirissa, and an early-morning Yala leopard safari.',
		destinationSlug: 'mirissa',
		showInPreFooter: true,
		featured: true,
		sortOrder: 2,
	},
	{
		title: 'Airport to Galle Express',
		slug: 'airport-to-galle-express',
		routeLabel: 'Airport (CMB) → Galle',
		vehicleLabel: 'Comfort Sedan',
		duration: '2.5 Hours · Direct Transfer',
		priceLabel: 'From LKR 18,500',
		summary:
			'Smooth Southern Expressway pickup directly from arrivals to your villa or boutique hotel in Galle Fort.',
		destinationSlug: 'galle',
		showInPreFooter: true,
		featured: true,
		sortOrder: 3,
	},
	{
		title: 'Nuwara Eliya Highlands',
		slug: 'nuwara-eliya-highlands',
		routeLabel: 'Kandy → Nuwara Eliya',
		vehicleLabel: 'Saloon / SUV',
		duration: '2 Days · Private Journey',
		priceLabel: 'Custom Quote',
		summary:
			'Pause at Ramboda waterfalls, tour a working Ceylon tea factory, and experience the cool highland climate.',
		destinationSlug: 'nuwara-eliya',
		showInPreFooter: false,
		featured: true,
		sortOrder: 4,
	},
	{
		title: 'Kandy Cultural Journey',
		slug: 'kandy-cultural-journey',
		routeLabel: 'Colombo → Sigiriya → Kandy',
		vehicleLabel: 'SUV / Sedan',
		duration: '3 Days · Private Journey',
		priceLabel: 'Custom Quote',
		summary:
			'Explore Sri Lanka’s Cultural Triangle from Lion Rock fortress to the sacred temples and gardens of Kandy.',
		destinationSlug: 'kandy',
		showInPreFooter: false,
		featured: true,
		sortOrder: 5,
	},
	{
		title: 'East Coast Surf Run',
		slug: 'east-coast-surf-run',
		routeLabel: 'Ella → Arugam Bay',
		vehicleLabel: 'SUV / KDH Van',
		duration: '3 Hours · Scenic Transfer',
		priceLabel: 'Custom Quote',
		summary:
			'Descend from the cool highlands straight to Arugam Bay’s golden surf breaks with room for boards and bags.',
		destinationSlug: 'arugam-bay',
		showInPreFooter: false,
		featured: true,
		sortOrder: 6,
	},
];

export const DEFAULT_FAQS = [
	{
		question: 'How do I book a private ride or island tour?',
		answer:
			'Submit your trip details through our Booking page with your pickup point, destination, travel dates, and preferred vehicle. Our team responds quickly via email or WhatsApp with a transparent all-inclusive quote.',
		sortOrder: 1,
	},
	{
		question: 'Can I customize my itinerary or add stops along the way?',
		answer:
			'Yes. Every ride is 100% private and flexible—you can add scenic viewpoints, tea factories, spice gardens, or lunch stops along your route at any time.',
		sortOrder: 2,
	},
	{
		question: 'What types of vehicles are available for hire?',
		answer:
			'We offer air-conditioned Hatchbacks, Comfort Sedans, spacious SUVs for hill country and adventure routes, and Toyota KDH high-roof vans for families and larger groups.',
		sortOrder: 3,
	},
	{
		question: 'Are driver fees and fuel included in the booking?',
		answer:
			'Yes, our quotes clearly outline vehicle hire, fuel, and English-speaking driver charges—including driver accommodation on multi-day tours—so there are no surprise extras.',
		sortOrder: 4,
	},
	{
		question: 'How far in advance should I reserve my ride?',
		answer:
			'For airport transfers, 24–48 hours in advance is usually enough. For multi-day island tours during peak season (December–April and July–August), we recommend booking 1–3 weeks ahead.',
		sortOrder: 5,
	},
];
