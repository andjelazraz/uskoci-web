export type CategoryId = 'sve' | 'sport' | 'termin' | 'kviz' | 'karte';

export interface Category {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: Category[] = [
  { id: 'sve', label: 'Sve' },
  { id: 'sport', label: 'Sport (Fali igrač)' },
  { id: 'termin', label: 'Otkazani termini' },
  { id: 'kviz', label: 'Kviz & Zabava' },
  { id: 'karte', label: 'Karte & Događaji' },
];

export type PriceType = 'fiksna' | 'oddo' | 'besplatno';

export const PRICE_TYPES: { id: PriceType; label: string }[] = [
  { id: 'fiksna', label: 'Fiksna cena' },
  { id: 'oddo', label: 'Okvirno / Od-Do' },
  { id: 'besplatno', label: 'Besplatno / Dogovor' },
];

export type ListingType =
  | { kind: 'sport'; level: string; slotsLeft: number }
  | { kind: 'termin'; venue: string }
  | { kind: 'kviz'; teamSize: number }
  | { kind: 'karte'; ticketCount: number };

export interface Listing {
  id: number;
  category: Exclude<CategoryId, 'sve'>;
  title: string;
  location: string;
  time: string;
  price: number;
  priceType: PriceType;
  priceFrom?: number;
  priceTo?: number;
  eventDate: string;
  author: string;
  avatarColor: string;
  type: ListingType;
  description: string;
}

export function formatPrice(listing: Pick<Listing, 'priceType' | 'price' | 'priceFrom' | 'priceTo'>): string {
  if (listing.priceType === 'besplatno') return 'Besplatno / Dogovor';
  if (listing.priceType === 'oddo') {
    const from = new Intl.NumberFormat('sr-RS').format(listing.priceFrom ?? 0);
    const to = new Intl.NumberFormat('sr-RS').format(listing.priceTo ?? 0);
    if (listing.priceFrom != null && listing.priceTo != null && listing.priceFrom !== listing.priceTo) {
      return `${from} - ${to} RSD`;
    }
    return `Oko ${from} RSD`;
  }
  return new Intl.NumberFormat('sr-RS').format(listing.price) + ' RSD';
}

export function isUpcoming(listing: Listing, now: Date = new Date()): boolean {
  return new Date(listing.eventDate).getTime() > now.getTime();
}

export interface Signup {
  id: number;
  listingTitle: string;
  listingAuthor: string;
  avatarColor: string;
  message: string;
  senderName: string;
  priceLabel: string;
  time: string;
  status: 'Čeka se odgovor';
}

export interface Review {
  id: number;
  reviewer: string;
  avatarColor: string;
  stars: number;
  date: string;
  text: string;
}

export const MOCK_REVIEWS: Record<string, Review[]> = {
  'Marko V.': [
    {
      id: 101,
      reviewer: 'Ana P.',
      avatarColor: 'bg-rose-500',
      stars: 5,
      date: '21. decembar 2026.',
      text: 'Sve ispoštovano po dogovoru, došao 10 minuta ranije na padel. Spreman teren i loptice.',
    },
    {
      id: 102,
      reviewer: 'Nikola T.',
      avatarColor: 'bg-sky-600',
      stars: 5,
      date: '14. decembar 2026.',
      text: 'Odličan družabnik, odmah odgovorio na poruku i potvrdio termin. Toplo preporučujem.',
    },
    {
      id: 103,
      reviewer: 'Iva M.',
      avatarColor: 'bg-amber-500',
      stars: 4,
      date: '2. decembar 2026.',
      text: 'Dogovor ispoštovan, jedino je teren bio malo zakazan pa smo čekali par minuta.',
    },
  ],
  'Salon "Prestige"': [
    {
      id: 201,
      reviewer: 'Miloš D.',
      avatarColor: 'bg-emerald-600',
      stars: 5,
      date: '18. decembar 2026.',
      text: 'Termin potvrđen odmah, frizer je bio vrhunski. Salon uredan i tačan.',
    },
    {
      id: 202,
      reviewer: 'Tijana K.',
      avatarColor: 'bg-rose-500',
      stars: 4,
      date: '9. decembar 2026.',
      text: 'Sve po dogovoru, cena ista kao objavljena. Jedino se malo čekalo na kraj.',
    },
  ],
  'Jovana S.': [
    {
      id: 301,
      reviewer: 'Luka S.',
      avatarColor: 'bg-sky-600',
      stars: 5,
      date: '22. decembar 2026.',
      text: 'Super organizacija kviza, tim se odmah dogovorio. Sve tačno kako je objavljeno.',
    },
    {
      id: 302,
      reviewer: 'Elena R.',
      avatarColor: 'bg-emerald-600',
      stars: 5,
      date: '11. decembar 2026.',
      text: 'Kotizacija tačno po dogovoru, drustvo odlično. Uskočila sam i sledeći put idem opet.',
    },
  ],
  'Stefan L.': [
    {
      id: 401,
      reviewer: 'Petar Ž.',
      avatarColor: 'bg-amber-500',
      stars: 5,
      date: '19. decembar 2026.',
      text: 'Karta poslata odmah, maksimalno korektno. Cena baš kao u oglasu.',
    },
    {
      id: 402,
      reviewer: 'Sara V.',
      avatarColor: 'bg-sky-600',
      stars: 5,
      date: '8. decembar 2026.',
      text: 'Sve ispoštovano — karte ispod cene, predate u roku od 10 minuta. Preporuka!',
    },
    {
      id: 403,
      reviewer: 'Dušan B.',
      avatarColor: 'bg-emerald-600',
      stars: 4,
      date: '27. novembar 2026.',
      text: 'Dogovor ispoštovan, ali je odgovor kasnio par sati. Inače sve korektno.',
    },
  ],
  Ti: [
    {
      id: 501,
      reviewer: 'Marko V.',
      avatarColor: 'bg-emerald-600',
      stars: 5,
      date: '20. decembar 2026.',
      text: 'Došao tačno na vrijeme, igrao fer i platio odmah. Ugostio bih ga opet.',
    },
    {
      id: 502,
      reviewer: 'Jovana S.',
      avatarColor: 'bg-amber-500',
      stars: 5,
      date: '12. decembar 2026.',
      text: 'Sve po dogovoru, komunikacija brza i jasna. Maksimalno korektan čovek.',
    },
  ],
};

export const MOCK_DEALS: Record<string, number> = {
  'Marko V.': 23,
  'Salon "Prestige"': 41,
  'Jovana S.': 12,
  'Stefan L.': 9,
  Ti: 7,
};

export const CITIES = [
  'Beograd',
  'Novi Sad',
  'Niš',
  'Kragujevac',
  'Subotica',
  'Zrenjanin',
  'Čačak',
  'Novi Pazar',
];

function todayAt(hours: number, minutes = 0): string {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

function tomorrowAt(hours: number, minutes = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

function nextFridayAt(hours: number, minutes = 0): string {
  const d = new Date();
  const days = (5 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 1,
    category: 'sport',
    title: 'Fali 1 za padel večeras',
    location: 'Sajam',
    time: '19:00h',
    price: 700,
    priceType: 'oddo',
    priceFrom: 600,
    priceTo: 800,
    eventDate: todayAt(19),
    author: 'Marko V.',
    avatarColor: 'bg-emerald-600',
    type: { kind: 'sport', level: 'Rekreativni', slotsLeft: 1 },
    description:
      'Rezervisan teren na Sajmu za večeras u 19h. Igramo rekreativno, ali volimo da se pomučimo. Reket mogu da pozajmim, loptice imamo. Uskoči!',
  },
  {
    id: 2,
    category: 'termin',
    title: 'Otkazan termin za muško šišanje',
    location: 'Bulevar',
    time: 'Danas u 14:30h',
    price: 1200,
    priceType: 'fiksna',
    eventDate: todayAt(14, 30),
    author: 'Salon "Prestige"',
    avatarColor: 'bg-sky-600',
    type: { kind: 'termin', venue: 'Salon "Prestige"' },
    description:
      'Salon "Prestige" na Bulevaru ima slobodan termin danas u 14:30 zbog otkazivanja. Muško šišanje + styling. Prvi koji uskoči dobija termin.',
  },
  {
    id: 3,
    category: 'kviz',
    title: 'Traže se 2 osobe za Pub Kviz',
    location: 'Centar',
    time: 'Sutra 20:00h',
    price: 300,
    priceType: 'fiksna',
    eventDate: tomorrowAt(20),
    author: 'Jovana S.',
    avatarColor: 'bg-amber-500',
    type: { kind: 'kviz', teamSize: 2 },
    description:
      'Imamo tim od 4, fale nam 2 osobe za pub kviz u centru sutra u 20h. Kotizacija 300 RSD po osobi. Društvo je super, pitanja opuštena.',
  },
  {
    id: 4,
    category: 'karte',
    title: '2x karte za koncert (ispod cene)',
    location: 'Spens',
    time: 'Petak 21:00h',
    price: 1500,
    priceType: 'fiksna',
    eventDate: nextFridayAt(21),
    author: 'Stefan L.',
    avatarColor: 'bg-rose-500',
    type: { kind: 'karte', ticketCount: 2 },
    description:
      'Kupio sam 2 karte za koncert u Spensu za petak, ali ne mogu da dođem. Prodajem ispod cene — 1.500 RSD po karti. Kontinuirani ulaz, parter.',
  },
];
