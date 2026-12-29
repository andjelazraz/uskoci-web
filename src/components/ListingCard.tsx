import {
  Activity,
  CalendarX2,
  MapPin,
  Ticket,
  Users,
  Beer,
  ArrowRight,
} from 'lucide-react';
import { formatPrice, type Listing } from '@/data';

function CategoryBadge({ listing }: { listing: Listing }) {
  const base =
    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold';
  switch (listing.category) {
    case 'sport':
      return (
        <span className={`${base} bg-emerald-100 text-emerald-700`}>
          <Activity className="h-3 w-3" /> Fali igrač
        </span>
      );
    case 'termin':
      return (
        <span className={`${base} bg-sky-100 text-sky-700`}>
          <CalendarX2 className="h-3 w-3" /> Otkazan termin
        </span>
      );
    case 'kviz':
      return (
        <span className={`${base} bg-amber-100 text-amber-700`}>
          <Beer className="h-3 w-3" /> Kviz & Zabava
        </span>
      );
    case 'karte':
      return (
        <span className={`${base} bg-rose-100 text-rose-700`}>
          <Ticket className="h-3 w-3" /> Karte & Događaji
        </span>
      );
  }
}

function Meta({ listing }: { listing: Listing }) {
  switch (listing.type.kind) {
    case 'sport':
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Traži se još {listing.type.slotsLeft}{' '}
            {listing.type.slotsLeft === 1 ? 'igrač' : 'igrača'}
          </span>
          <span>Nivo: {listing.type.level}</span>
        </div>
      );
    case 'termin':
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
          <span>{listing.type.venue}</span>
        </div>
      );
    case 'kviz':
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Fale {listing.type.teamSize} osobe u tim
          </span>
        </div>
      );
    case 'karte':
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
          <span>{listing.type.ticketCount}x karta dostupna</span>
        </div>
      );
  }
}

interface ListingCardProps {
  listing: Listing;
  onOpen: (listing: Listing) => void;
  onOpenAuthor: (listing: Listing) => void;
}

export default function ListingCard({ listing, onOpen, onOpenAuthor }: ListingCardProps) {
  const initial = listing.author.charAt(0);
  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <CategoryBadge listing={listing} />
        <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
          <MapPin className="h-3.5 w-3.5" /> {listing.location}
        </span>
      </div>

      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-neutral-900">
        {listing.title}
      </h3>

      <div className="mt-1.5">
        <Meta listing={listing} />
      </div>

      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-700">
        <span className="h-1 w-1 rounded-full bg-neutral-300" />
        {listing.time}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          onClick={() => onOpenAuthor(listing)}
          className="flex items-center gap-2.5 rounded-full text-left transition-colors hover:opacity-80"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${listing.avatarColor}`}
          >
            {initial}
          </span>
          <div className="leading-tight">
            <p className="text-xs font-medium text-neutral-600">{listing.author}</p>
            <p className="text-sm font-bold text-neutral-900">
              {formatPrice(listing)}
            </p>
          </div>
        </button>

        <button
          onClick={() => onOpen(listing)}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-95 hover:bg-emerald-700"
        >
          Uskoči <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
