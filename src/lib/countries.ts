export type LanguageCode =
  | "fr"
  | "hi"
  | "es"
  | "de"
  | "ja"
  | "ko"
  | "it"
  | "pt"
  | "en"
  | "zh";

export type SeasonalThemeSlug =
  | "classic"
  | "christmas"
  | "garden"
  | "ocean"
  | "space";

export interface CountryThemeConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  countryName: string;
  countryCode: string;
  speechLang: string;
  greeting: string;
  companionIntro: string;
  cityName: string;
  landmarkName: string;
  roomTitle: string;
  palette: {
    wallTop: string;
    wallBottom: string;
    floor: string;
    accent: string;
    secondary: string;
    windowSky: string;
    trim: string;
    cardBg: string;
  };
  defaultOutfit: string;
  outfitName: string;
  props: string[];
  posterTitle: string;
  drinkLabel: string;
  ambienceName: string;
}

export const LANGUAGES: CountryThemeConfig[] = [
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    countryName: "France",
    countryCode: "FR",
    speechLang: "fr-FR",
    greeting: "Bonjour !",
    companionIntro: "Bonjour! Ready to explore a Parisian café and learn French today?",
    cityName: "Paris",
    landmarkName: "Eiffel Tower",
    roomTitle: "Parisian Loft",
    palette: {
      wallTop: "#f7eff8",
      wallBottom: "#f5e3ec",
      floor: "#d8b89a",
      accent: "#b56576",
      secondary: "#6d8ea0",
      windowSky: "#cfe3f8",
      trim: "#fffaf6",
      cardBg: "from-rose-50 via-purple-50 to-amber-50",
    },
    defaultOutfit: "paris-beret",
    outfitName: "Parisian Beret & Striped Knit",
    props: ["Croissant Plate", "Café Au Lait", "Lavender Vase", "Paris Postcards"],
    posterTitle: "CAFÉ DE PARIS",
    drinkLabel: "Café Crème",
    ambienceName: "Parisian Acoustic Waltz",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    countryName: "India",
    countryCode: "IN",
    speechLang: "hi-IN",
    greeting: "नमस्ते!",
    companionIntro: "Namaste! Let's enjoy warm masala chai and explore vibrant Hindi!",
    cityName: "Jaipur",
    landmarkName: "Hawa Mahal Arches",
    roomTitle: "Jaipur Courtyard Suite",
    palette: {
      wallTop: "#fff5e1",
      wallBottom: "#fde2b8",
      floor: "#c97a4b",
      accent: "#e07a16",
      secondary: "#2f855a",
      windowSky: "#fde68a",
      trim: "#fffbeb",
      cardBg: "from-amber-50 via-orange-50 to-rose-50",
    },
    defaultOutfit: "jaipur-kurti",
    outfitName: "Saffron Floral Kurti & Jhumkas",
    props: ["Brass Diya Lamp", "Masala Chai Kulhad", "Terracotta Planter", "Marigold Garland"],
    posterTitle: "JAIPUR HERITAGE",
    drinkLabel: "Masala Chai",
    ambienceName: "Sitar & Morning Courtyard",
  },
  {
    code: "ja",
    name: "Japanese",
    nativeName: "日本語",
    countryName: "Japan",
    countryCode: "JP",
    speechLang: "ja-JP",
    greeting: "こんにちは！",
    companionIntro: "Konnichiwa! Look at Mount Fuji & the cherry blossoms outside!",
    cityName: "Kyoto & Tokyo",
    landmarkName: "Mount Fuji",
    roomTitle: "Sakura Tatami Studio",
    palette: {
      wallTop: "#fdf4f5",
      wallBottom: "#fae6e8",
      floor: "#d8c89e",
      accent: "#e11d48",
      secondary: "#db2777",
      windowSky: "#dbeafe",
      trim: "#78553a",
      cardBg: "from-pink-50 via-rose-50 to-stone-50",
    },
    defaultOutfit: "tokyo-cardigan",
    outfitName: "Sakura Knit Cardigan & Ribbon",
    props: ["Matcha Tea Set", "Origami Crane", "Bonsai Tree", "Fountain Pen"],
    posterTitle: "桜 KYOTO",
    drinkLabel: "Warm Matcha",
    ambienceName: "Sakura Koto Breeze",
  },
  {
    code: "ko",
    name: "Korean",
    nativeName: "한국어",
    countryName: "South Korea",
    countryCode: "KR",
    speechLang: "ko-KR",
    greeting: "안녕하세요!",
    companionIntro: "Annyeonghaseyo! Seoul's skyline is glowing—ready for Korean practice?",
    cityName: "Seoul",
    landmarkName: "N Seoul Tower",
    roomTitle: "Seoul Pastel Studio",
    palette: {
      wallTop: "#f3f0ff",
      wallBottom: "#e9e3ff",
      floor: "#e2d4c0",
      accent: "#7c3aed",
      secondary: "#ec4899",
      windowSky: "#1e1b4b",
      trim: "#f8fafc",
      cardBg: "from-violet-50 via-fuchsia-50 to-sky-50",
    },
    defaultOutfit: "seoul-pastel",
    outfitName: "Seoul Pastel Oversized Knit",
    props: ["Iced Americano", "Pastel Stationery", "Hangul Wall Print", "Desk Fairy Lights"],
    posterTitle: "SEOUL CAFÉ",
    drinkLabel: "Iced Latte",
    ambienceName: "Seoul Lo-Fi Dusk",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    countryName: "Spain",
    countryCode: "ES",
    speechLang: "es-ES",
    greeting: "¡Hola!",
    companionIntro: "¡Hola! The Barcelona sunshine is bright—let's practice Spanish!",
    cityName: "Barcelona",
    landmarkName: "Sagrada & Mosaic Terrace",
    roomTitle: "Barcelona Sunlit Terrace",
    palette: {
      wallTop: "#fff7ed",
      wallBottom: "#fed7aa",
      floor: "#c26a4a",
      accent: "#dc2626",
      secondary: "#ea580c",
      windowSky: "#7dd3fc",
      trim: "#fffbeb",
      cardBg: "from-orange-50 via-amber-50 to-red-50",
    },
    defaultOutfit: "barcelona-sunny",
    outfitName: "Terracotta Linen Top & Hairpin",
    props: ["Mosaic Tile Vase", "Orange Bowl", "Spanish Guitar", "Tapas Menu"],
    posterTitle: "SOL DE BARCELONA",
    drinkLabel: "Café con Leche",
    ambienceName: "Mediterranean Guitar",
  },
  {
    code: "de",
    name: "German",
    nativeName: "Deutsch",
    countryName: "Germany",
    countryCode: "DE",
    speechLang: "de-DE",
    greeting: "Hallo!",
    companionIntro: "Hallo! Cozy Alpine peaks are waiting outside our German study room!",
    cityName: "Munich & Alps",
    landmarkName: "Alpine Timber Peaks",
    roomTitle: "Bavarian Pine Study",
    palette: {
      wallTop: "#f0fdf4",
      wallBottom: "#dcfce7",
      floor: "#9c6b43",
      accent: "#15803d",
      secondary: "#b45309",
      windowSky: "#bae6fd",
      trim: "#5c4033",
      cardBg: "from-emerald-50 via-green-50 to-amber-50",
    },
    defaultOutfit: "alpine-sweater",
    outfitName: "Forest Green Alpine Sweater",
    props: ["Pretzel Plate", "Hardcover Lexicon", "Pine Cone Lantern", "Hot Cocoa"],
    posterTitle: "ALPENBLICK",
    drinkLabel: "Warm Cocoa",
    ambienceName: "Alpine Woodland Calm",
  },
  {
    code: "it",
    name: "Italian",
    nativeName: "Italiano",
    countryName: "Italy",
    countryCode: "IT",
    speechLang: "it-IT",
    greeting: "Ciao!",
    companionIntro: "Ciao! Let's step into Rome and master Italian over an espresso!",
    cityName: "Rome",
    landmarkName: "Colosseum & Piazzas",
    roomTitle: "Roman Villa Studio",
    palette: {
      wallTop: "#fefce8",
      wallBottom: "#fef08a",
      floor: "#b45309",
      accent: "#b91c1c",
      secondary: "#4d7c0f",
      windowSky: "#93c5fd",
      trim: "#f5f5dc",
      cardBg: "from-amber-50 via-lime-50 to-stone-50",
    },
    defaultOutfit: "rome-espresso",
    outfitName: "Olive Trench & Silk Scarf",
    props: ["Moka Espresso Pot", "Olive Branch Vase", "Vintage Vespa Print", "Gelato Cup"],
    posterTitle: "ROMA BELLA",
    drinkLabel: "Cappuccino",
    ambienceName: "Roman Piazza Mandolin",
  },
  {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    countryName: "Portugal",
    countryCode: "PT",
    speechLang: "pt-PT",
    greeting: "Olá!",
    companionIntro: "Olá! Lisbon's blue tiles and golden tram are right outside!",
    cityName: "Lisbon",
    landmarkName: "Lisbon Tram & Coast",
    roomTitle: "Azulejo Coast Room",
    palette: {
      wallTop: "#eff6ff",
      wallBottom: "#dbeafe",
      floor: "#c49a6c",
      accent: "#1d4ed8",
      secondary: "#eab308",
      windowSky: "#60a5fa",
      trim: "#ffffff",
      cardBg: "from-blue-50 via-sky-50 to-amber-50",
    },
    defaultOutfit: "lisbon-azulejo",
    outfitName: "Cobalt Azulejo Cardigan",
    props: ["Pastel de Nata", "Ceramic Tile", "Acoustic Guitar", "Coast Postcard"],
    posterTitle: "LISBOA",
    drinkLabel: "Bica Coffee",
    ambienceName: "Lisbon Fado Breeze",
  },
  {
    code: "en",
    name: "English",
    nativeName: "English",
    countryName: "United Kingdom",
    countryCode: "GB",
    speechLang: "en-GB",
    greeting: "Hello!",
    companionIntro: "Hello! Grab a cup of Earl Grey in our cozy London book nook!",
    cityName: "London",
    landmarkName: "Elizabeth Tower (Big Ben)",
    roomTitle: "London Book Nook",
    palette: {
      wallTop: "#f1f5f9",
      wallBottom: "#e2e8f0",
      floor: "#7c5a43",
      accent: "#1e40af",
      secondary: "#be123c",
      windowSky: "#94a3b8",
      trim: "#ffffff",
      cardBg: "from-slate-50 via-blue-50 to-rose-50",
    },
    defaultOutfit: "london-trench",
    outfitName: "Classic Plaid Scarf & Blazer",
    props: ["Earl Grey Teapot", "Stack of Novels", "Brass Desk Clock", "Rain Umbrella"],
    posterTitle: "LONDON",
    drinkLabel: "Earl Grey Tea",
    ambienceName: "Rainy London Bookshop",
  },
  {
    code: "zh",
    name: "Mandarin Chinese",
    nativeName: "中文",
    countryName: "China",
    countryCode: "CN",
    speechLang: "zh-CN",
    greeting: "你好！",
    companionIntro: "Nǐ hǎo! Red lanterns and bamboo hills are glowing outside!",
    cityName: "Suzhou & Beijing",
    landmarkName: "Pagoda & Bamboo Mist",
    roomTitle: "Lantern Pavilion Study",
    palette: {
      wallTop: "#fff1f2",
      wallBottom: "#ffe4e6",
      floor: "#854d0e",
      accent: "#dc2626",
      secondary: "#ca8a04",
      windowSky: "#bae6fd",
      trim: "#7f1d1d",
      cardBg: "from-red-50 via-amber-50 to-stone-50",
    },
    defaultOutfit: "suzhou-collar",
    outfitName: "Crimson Mandarin Collar Jacket",
    props: ["Jade Teapot", "Calligraphy Brush", "Red Paper Lantern", "Bamboo Stalk"],
    posterTitle: "你好 CHINA",
    drinkLabel: "Jasmine Tea",
    ambienceName: "Guzheng Bamboo Mist",
  },
];

export const SEASONAL_THEMES: Array<{
  slug: SeasonalThemeSlug;
  name: string;
  description: string;
  accentColor: string;
  badge: string;
  ambienceTrack: string;
  priceCoins: number;
}> = [
  {
    slug: "classic",
    name: "Classic VocaVerse",
    description: "Signature crisp VocaVerse blue skies, warm sunlight, and clean modern ambience.",
    accentColor: "#145ef5",
    badge: "Default",
    ambienceTrack: "country-ambience",
    priceCoins: 0,
  },
  {
    slug: "christmas",
    name: "Christmas Wonderland",
    description: "Gentle snowfall outside the window, twinkling fairy lights, holly & festive cheer.",
    accentColor: "#dc2626",
    badge: "Festive",
    ambienceTrack: "christmas-wonderland",
    priceCoins: 0,
  },
  {
    slug: "garden",
    name: "Garden Paradise",
    description: "Floating blossoms, fluttering butterflies, lush greenery, and peaceful nature vibes.",
    accentColor: "#16a34a",
    badge: "Nature",
    ambienceTrack: "garden-paradise",
    priceCoins: 0,
  },
  {
    slug: "ocean",
    name: "Ocean Adventure",
    description: "Deep aqua glow, rising bubbles, gentle sea fish silhouettes, and calm coastal sound.",
    accentColor: "#0284c7",
    badge: "Coastal",
    ambienceTrack: "ocean-adventure",
    priceCoins: 0,
  },
  {
    slug: "space",
    name: "Space Explorer",
    description: "Starlit cosmos, drifting planets, shooting stars, and dreamy midnight focus.",
    accentColor: "#7c3aed",
    badge: "Cosmic",
    ambienceTrack: "space-explorer",
    priceCoins: 0,
  },
];

export const OUTFIT_CATALOG = [
  { slug: "paris-beret", name: "Parisian Beret Knit", country: "fr", category: "Country", price: 0, topColor: "#2563eb", accentColor: "#f43f5e", hat: "beret" },
  { slug: "jaipur-kurti", name: "Saffron Festive Kurti", country: "hi", category: "Country", price: 0, topColor: "#f59e0b", accentColor: "#dc2626", hat: "none" },
  { slug: "tokyo-cardigan", name: "Sakura School Cardigan", country: "ja", category: "Country", price: 0, topColor: "#fb7185", accentColor: "#fef08a", hat: "ribbon" },
  { slug: "seoul-pastel", name: "Seoul Pastel Hoodie", country: "ko", category: "Country", price: 0, topColor: "#a78bfa", accentColor: "#f472b6", hat: "none" },
  { slug: "barcelona-sunny", name: "Terracotta Breeze Top", country: "es", category: "Country", price: 0, topColor: "#ea580c", accentColor: "#fbbf24", hat: "flower" },
  { slug: "alpine-sweater", name: "Bavarian Forest Knit", country: "de", category: "Country", price: 0, topColor: "#15803d", accentColor: "#fde047", hat: "none" },
  { slug: "rome-espresso", name: "Roman Olive Blazer", country: "it", category: "Country", price: 0, topColor: "#65a30d", accentColor: "#b91c1c", hat: "none" },
  { slug: "lisbon-azulejo", name: "Cobalt Azulejo Knit", country: "pt", category: "Country", price: 0, topColor: "#1d4ed8", accentColor: "#facc15", hat: "none" },
  { slug: "london-trench", name: "London Check Coat", country: "en", category: "Country", price: 0, topColor: "#334155", accentColor: "#e11d48", hat: "none" },
  { slug: "suzhou-collar", name: "Crimson Mandarin Coat", country: "zh", category: "Country", price: 0, topColor: "#dc2626", accentColor: "#facc15", hat: "none" },
  { slug: "cozy-hoodie", name: "VocaVerse Sky Hoodie", country: null, category: "Everyday", price: 0, topColor: "#3b82f6", accentColor: "#fbbf24", hat: "none" },
  { slug: "winter-santa", name: "Snowflake Cozy Sweater", country: null, category: "Seasonal", price: 60, topColor: "#b91c1c", accentColor: "#fef08a", hat: "santa" },
  { slug: "galaxy-jacket", name: "Cosmic Explorer Jacket", country: null, category: "Special", price: 90, topColor: "#4c1d95", accentColor: "#38bdf8", hat: "starclip" },
];

export const HEADPHONE_OPTIONS = [
  { slug: "sky-blue", name: "Sky Blue Studio", color: "#38bdf8", trim: "#1d4ed8", price: 0 },
  { slug: "rose-pink", name: "Blush Pink Cat-Ear", color: "#f472b6", trim: "#be185d", price: 40 },
  { slug: "mint-breeze", name: "Mint Green Cozy", color: "#34d399", trim: "#047857", price: 40 },
  { slug: "gold-pro", name: "Golden Studio Pro", color: "#fbbf24", trim: "#b45309", price: 75 },
];

export const ROOM_CUSTOMIZATION_OPTIONS = {
  lighting: [
    { slug: "warm-lamp", name: "Warm Amber Desk Lamp", price: 0 },
    { slug: "fairy-lights", name: "Twinkling Fairy String", price: 0 },
    { slug: "neon-cloud", name: "Pastel Neon Sign", price: 50 },
  ],
  plants: [
    { slug: "lavender-pot", name: "Lavender & Terracotta", price: 0 },
    { slug: "bonsai-mini", name: "Miniature Bonsai", price: 35 },
    { slug: "monstera-leaf", name: "Lush Monstera", price: 45 },
  ],
  deskObjects: [
    { slug: "notebook-coffee", name: "Journal & Warm Cup", price: 0 },
    { slug: "globe-books", name: "Mini World Globe", price: 40 },
    { slug: "polaroid-camera", name: "Travel Camera", price: 55 },
  ],
};

export const TRAVEL_LOCATIONS_TEMPLATE = [
  {
    slug: "bedroom",
    orderIndex: 1,
    nameByLang: {
      fr: "Paris Bedroom",
      hi: "Jaipur Study Room",
      ja: "Kyoto Tatami Room",
      ko: "Seoul Studio",
      es: "Barcelona Terrace Room",
      de: "Munich Study",
      it: "Roman Studio",
      pt: "Lisbon Azulejo Room",
      en: "London Book Nook",
      zh: "Suzhou Pavilion Room",
    },
    subtitle: "Home base & first words",
    sceneType: "bedroom",
    requiredXp: 0,
    rewardXp: 25,
    rewardCoins: 15,
    topicSlug: "greetings",
  },
  {
    slug: "street",
    orderIndex: 2,
    nameByLang: {
      fr: "Montmartre Street",
      hi: "Pink City Bazaar",
      ja: "Shibuya Blossom Walk",
      ko: "Hongdae Street",
      es: "Las Ramblas Walk",
      de: "Marienplatz Lane",
      it: "Via del Corso",
      pt: "Alfama Cobblestone",
      en: "Covent Garden Walk",
      zh: "Lantern Alley",
    },
    subtitle: "Greetings & asking directions",
    sceneType: "street",
    requiredXp: 20,
    rewardXp: 35,
    rewardCoins: 20,
    topicSlug: "directions",
  },
  {
    slug: "bakery",
    orderIndex: 3,
    nameByLang: {
      fr: "Boulangerie Artisanale",
      hi: "Sweet Mithai Corner",
      ja: "Melonpan Bakery",
      ko: "Seoul Pastry House",
      es: "Churrería y Panadería",
      de: "Bäckerei Brezel",
      it: "Pasticceria Roma",
      pt: "Pastelaria Lisboa",
      en: "Corner Scone Bakery",
      zh: "Mooncake Bakery",
    },
    subtitle: "Numbers, quantities & polite requests",
    sceneType: "bakery",
    requiredXp: 50,
    rewardXp: 40,
    rewardCoins: 20,
    topicSlug: "numbers",
  },
  {
    slug: "cafe",
    orderIndex: 4,
    nameByLang: {
      fr: "Café de Flore",
      hi: "Masala Chai Tapri",
      ja: "Kyoto Matcha Café",
      ko: "Gangnam Dessert Café",
      es: "Café Barcelona",
      de: "Kaffeehaus Wien-Style",
      it: "Espresso Bar Roma",
      pt: "Café A Brasileira",
      en: "Bloomsbury Tea Room",
      zh: "Jasmine Tea House",
    },
    subtitle: "Ordering coffee, tea & paying politely",
    sceneType: "cafe",
    requiredXp: 80,
    rewardXp: 50,
    rewardCoins: 30,
    topicSlug: "ordering-coffee",
  },
  {
    slug: "restaurant",
    orderIndex: 5,
    nameByLang: {
      fr: "Bistro Lumière",
      hi: "Royal Spice Kitchen",
      ja: "Izakaya Blossom",
      ko: "Myeongdong BBQ House",
      es: "Tapas del Sol",
      de: "Gasthaus Wald",
      it: "Trattoria Bella",
      pt: "Tasca do Mar",
      en: "Thames Bistro",
      zh: "Golden Dumpling House",
    },
    subtitle: "Menus, preferences & connectors",
    sceneType: "restaurant",
    requiredXp: 130,
    rewardXp: 55,
    rewardCoins: 30,
    topicSlug: "restaurant",
  },
  {
    slug: "shopping",
    orderIndex: 6,
    nameByLang: {
      fr: "Champs-Élysées Boutique",
      hi: "Johari Market",
      ja: "Harajuku Style Arcade",
      ko: "Garosu-gil Boutique",
      es: "Mercado Boquería",
      de: "Viktualienmarkt",
      it: "Galleria Milanese",
      pt: "Chiado Boutiques",
      en: "Oxford Street Shops",
      zh: "Silk Market",
    },
    subtitle: "Prices, colours & sizes",
    sceneType: "shopping",
    requiredXp: 180,
    rewardXp: 60,
    rewardCoins: 35,
    topicSlug: "shopping",
  },
  {
    slug: "station",
    orderIndex: 7,
    nameByLang: {
      fr: "Gare du Nord",
      hi: "Jaipur Junction",
      ja: "Shinkansen Station",
      ko: "Seoul Express Station",
      es: "Estación de Sants",
      de: "München Hauptbahnhof",
      it: "Roma Termini",
      pt: "Estação do Rossio",
      en: "King's Cross Station",
      zh: "Beijing South Rail",
    },
    subtitle: "Tickets, schedules & travel",
    sceneType: "station",
    requiredXp: 240,
    rewardXp: 65,
    rewardCoins: 35,
    topicSlug: "travel",
  },
  {
    slug: "landmark",
    orderIndex: 8,
    nameByLang: {
      fr: "Eiffel Tower Overlook",
      hi: "Amber Fort Terrace",
      ja: "Mount Fuji Observatory",
      ko: "N Seoul Observatory",
      es: "Park Güell Panorama",
      de: "Neuschwanstein Vista",
      it: "Colosseum Piazza",
      pt: "Belém Waterfront",
      en: "Tower Bridge View",
      zh: "Great Wall Watchtower",
    },
    subtitle: "Master conversations & storytelling",
    sceneType: "landmark",
    requiredXp: 300,
    rewardXp: 80,
    rewardCoins: 50,
    topicSlug: "conversations",
  },
];

export function getCountryConfig(code?: string | null): CountryThemeConfig {
  const found = LANGUAGES.find((l) => l.code === code);
  return found ?? LANGUAGES[0];
}

export function getSeasonalConfig(slug?: string | null) {
  return (
    SEASONAL_THEMES.find((t) => t.slug === slug) ?? SEASONAL_THEMES[0]
  );
}
