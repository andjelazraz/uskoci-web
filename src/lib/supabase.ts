import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://ipsxjhyzhsluuyocwgxg.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_cYnvGGVbjlbzp-nYhmvWjw_bvG2PuiL';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export type AppUser = {
  id: string;
  email: string | null;
  fullName: string;
  city: string;
};

export type DbListing = {
  id: string;
  user_id: string | null;
  author_name: string;
  category: string;
  title: string;
  description: string;
  location: string;
  city: string;
  event_date: string;
  price_type: 'fixed' | 'range' | 'free';
  price_min: number | null;
  price_max: number | null;
  spots_total: number | null;
  skill_level: string | null;
  status: string;
  created_at: string;
};

export type DbApplication = {
  id: string;
  listing_id: string;
  applicant_id: string | null;
  applicant_name: string;
  message: string;
  status: string;
  created_at: string;
};

export type DbReview = {
  id: string;
  reviewer_id: string | null;
  reviewer_name: string;
  reviewed_user_id: string;
  rating: number;
  comment: string;
  created_at: string;
};

export function mapDbListing(row: DbListing): import('@/data').Listing {
  return {
    id: row.id,
    dbId: row.id,
    category: categoryFromDb(row.category),
    title: row.title,
    location: row.location,
    city: row.city,
    time: formatEventDate(row.event_date),
    eventDate: row.event_date,
    price: row.price_min ?? 0,
    priceType: priceTypeFromDb(row.price_type),
    priceFrom: row.price_min ?? undefined,
    priceTo: row.price_max ?? undefined,
    author: row.author_name,
    authorId: row.user_id ?? undefined,
    avatarColor: avatarColorFor(row.author_name),
    spotsTotal: row.spots_total ?? undefined,
    skillLevel: row.skill_level ?? undefined,
    type:
      categoryFromDb(row.category) === 'sport'
        ? {
            kind: 'sport',
            level: row.skill_level ?? 'Rekreativni',
            slotsLeft: row.spots_total ?? 1,
          }
        : categoryFromDb(row.category) === 'termin'
          ? { kind: 'termin', venue: row.location }
          : categoryFromDb(row.category) === 'kviz'
            ? { kind: 'kviz', teamSize: row.spots_total ?? 2 }
            : { kind: 'karte', ticketCount: row.spots_total ?? 2 },
    description: row.description,
  };
}

export function categoryFromDb(category: string): 'sport' | 'termin' | 'kviz' | 'karte' {
  const c = category.toLowerCase();
  if (c.includes('sport') || c.includes('igra')) return 'sport';
  if (c.includes('termin')) return 'termin';
  if (c.includes('kviz') || c.includes('zabava')) return 'kviz';
  return 'karte';
}

export function categoryToDb(category: 'sport' | 'termin' | 'kviz' | 'karte'): string {
  switch (category) {
    case 'sport':
      return 'Sport (Fali igrač)';
    case 'termin':
      return 'Otkazani termini';
    case 'kviz':
      return 'Kviz & Zabava';
    case 'karte':
      return 'Karte & Događaji';
  }
}

export function priceTypeFromDb(t: string): 'fiksna' | 'oddo' | 'besplatno' {
  if (t === 'range') return 'oddo';
  if (t === 'free') return 'besplatno';
  return 'fiksna';
}

export function priceTypeToDb(t: 'fiksna' | 'oddo' | 'besplatno'): 'fixed' | 'range' | 'free' {
  if (t === 'oddo') return 'range';
  if (t === 'besplatno') return 'free';
  return 'fixed';
}

export function formatEventDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const time = d.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' });
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  if (sameDay(d, today)) return `Danas u ${time}h`;
  if (sameDay(d, tomorrow)) return `Sutra u ${time}h`;
  return `${d.toLocaleDateString('sr-RS', { weekday: 'short', day: 'numeric', month: 'numeric' })} u ${time}h`;
}

export function avatarColorFor(name: string): string {
  const colors = [
    'bg-emerald-600',
    'bg-sky-600',
    'bg-amber-500',
    'bg-rose-500',
    'bg-teal-600',
    'bg-orange-500',
  ];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}
