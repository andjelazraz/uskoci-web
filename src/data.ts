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
  id: string | number;
  userId?: string | null;
  category: Exclude<CategoryId, 'sve'>;
  title: string;
  location: string;
  city?: string;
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

export function formatPrice(
  listing: Pick<Listing, 'priceType' | 'price' | 'priceFrom' | 'priceTo'>,
): string {
  if (listing.priceType === 'besplatno') return 'Besplatno / Dogovor';
  if (listing.priceType === 'oddo') {
    const from = new Intl.NumberFormat('sr-RS').format(listing.priceFrom ?? 0);
    const to = new Intl.NumberFormat('sr-RS').format(listing.priceTo ?? 0);
    if (
      listing.priceFrom != null &&
      listing.priceTo != null &&
      listing.priceFrom !== listing.priceTo
    ) {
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
  id: string | number;
  listingId?: string | number;
  listingTitle: string;
  listingAuthor: string;
  listingOwnerId?: string | null;
  avatarColor: string;
  message: string;
  senderName: string;
  priceLabel: string;
  time: string;
  status: 'Čeka se odgovor';
  isIncoming?: boolean;
}

export interface Review {
  id: string | number;
  reviewer: string;
  avatarColor: string;
  stars: number;
  date: string;
  text: string;
}

export const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-sky-600',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-600',
];

export function colorForName(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export function mapDbCategory(raw: string): Exclude<CategoryId, 'sve'> {
  const s = raw.toLowerCase();
  if (s.includes('sport')) return 'sport';
  if (s.includes('termin')) return 'termin';
  if (s.includes('kviz')) return 'kviz';
  if (s.includes('kart')) return 'karte';
  return 'sport';
}

export function mapDbPriceType(raw: string | null): PriceType {
  if (raw === 'besplatno' || raw === 'free') return 'besplatno';
  if (raw === 'oddo' || raw === 'range' || raw === 'approx') return 'oddo';
  return 'fiksna';
}

export function formatEventTimeLabel(isoDate: string): string {
  const d = new Date(isoDate);
  const dateLabel = d.toLocaleDateString('sr-RS', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
  });
  const timePart = d.toLocaleTimeString('sr-RS', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dateLabel} u ${timePart}h`;
}

export interface DbListingRow {
  id: string;
  user_id: string | null;
  author_name: string;
  category: string;
  title: string;
  description: string | null;
  location: string;
  city: string | null;
  event_date: string;
  price_type: string | null;
  price_min: number | null;
  price_max: number | null;
  spots_total: number | null;
  skill_level: string | null;
}

export function mapDbListing(row: DbListingRow): Listing {
  const cat = mapDbCategory(row.category);
  const priceType = mapDbPriceType(row.price_type);
  const priceMin = row.price_min ?? 0;
  const priceMax = row.price_max ?? undefined;
  const spots = row.spots_total ?? 1;

  const type: ListingType =
    cat === 'sport'
      ? { kind: 'sport', level: row.skill_level || 'Rekreativni', slotsLeft: spots }
      : cat === 'termin'
      ? { kind: 'termin', venue: row.location }
      : cat === 'kviz'
      ? { kind: 'kviz', teamSize: spots }
      : { kind: 'karte', ticketCount: spots };

  return {
    id: row.id,
    userId: row.user_id,
    category: cat,
    title: row.title,
    location: row.location,
    city: row.city ?? 'Novi Sad',
    time: formatEventTimeLabel(row.event_date),
    price: priceMin,
    priceType,
    priceFrom: priceType === 'oddo' ? priceMin : undefined,
    priceTo: priceType === 'oddo' ? (priceMax ?? priceMin) : undefined,
    eventDate: row.event_date,
    author: row.author_name,
    avatarColor: colorForName(row.author_name),
    type,
    description: row.description || '',
  };
}

export const MOCK_REVIEWS: Record<string, Review[]> = {
  'Marko N.': [
    {
      id: 101,
      reviewer: 'Ana P.',
      avatarColor: 'bg-rose-500',
      stars: 5,
      date: '21. decembar 2026.',
      text: 'Sve ispoštovano po dogovoru, došao 10 minuta ranije na padel. Spreman teren i loptice.',
    },
  ],
  'Salon Prestige': [
    {
      id: 201,
      reviewer: 'Miloš D.',
      avatarColor: 'bg-emerald-600',
      stars: 5,
      date: '18. decembar 2026.',
      text: 'Termin potvrđen odmah, frizer je bio vrhunski. Salon uredan i tačan.',
    },
  ],
  'Jelena M.': [
    {
      id: 301,
      reviewer: 'Luka S.',
      avatarColor: 'bg-sky-600',
      stars: 5,
      date: '22. decembar 2026.',
      text: 'Super organizacija kviza, tim se odmah dogovorio. Sve tačno kako je objavljeno.',
    },
  ],
};

export const MOCK_DEALS: Record<string, number> = {
  'Marko N.': 23,
  'Salon Prestige': 41,
  'Jelena M.': 12,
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