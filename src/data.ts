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
  id: string;
  dbId?: string;
  category: Exclude<CategoryId, 'sve'>;
  title: string;
  location: string;
  city?: string;
  time: string;
  eventDate: string;
  price: number;
  priceType: PriceType;
  priceFrom?: number;
  priceTo?: number;
  author: string;
  authorId?: string;
  avatarColor: string;
  spotsTotal?: number;
  skillLevel?: string;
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

export interface Application {
  id: string;
  listingId: string;
  listingTitle: string;
  listingAuthorId: string | null;
  listingAuthor: string;
  avatarColor: string;
  message: string;
  senderName: string;
  priceLabel: string;
  time: string;
  status: string;
  mine: boolean;
}

export interface Review {
  id: string;
  reviewer: string;
  avatarColor: string;
  stars: number;
  date: string;
  text: string;
  reviewedUserId: string;
}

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
