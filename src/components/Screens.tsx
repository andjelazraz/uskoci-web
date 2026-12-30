import { useState } from 'react';
import {
  Search as SearchIcon,
  MessageCircle,
  Bell,
  Sparkles,
  SlidersHorizontal,
  X,
  Star,
  LogOut,
  LogIn,
} from 'lucide-react';
import { formatPrice, type Listing, type Review, type Signup } from '@/data';
import { averageStars, Stars } from '@/components/UserProfileModal';

interface SearchScreenProps {
  listings: Listing[];
  onOpen: (listing: Listing) => void;
}

export function SearchScreen({ listings, onOpen }: SearchScreenProps) {
  const [query, setQuery] = useState('');

  const results = listings.filter(
    (l) =>
      l.title.toLowerCase().includes(query.toLowerCase()) ||
      l.location.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-neutral-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži: padel, kviz, šišanje..."
          className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        <SlidersHorizontal className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200/70">
          <SearchIcon className="mx-auto h-8 w-8 text-neutral-300" />
          <p className="mt-3 text-sm font-semibold text-neutral-700">Nema rezultata</p>
          <p className="mt-1 text-xs text-neutral-500">
            Probaj sa drugom rečju — "padel", "kviz", "karte"...
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {results.map((l) => (
            <button
              key={l.id}
              onClick={() => onOpen(l)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-left shadow-sm ring-1 ring-neutral-200/70 transition-colors hover:bg-neutral-50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {l.title}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {l.location} · {l.time}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-emerald-700">
                {formatPrice(l)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface MessagesScreenProps {
  signups: Signup[];
  currentUserName?: string;
  onRate: (name: string, userId: string | null | undefined, avatarColor: string) => void;
}

export function MessagesScreen({
  signups,
  currentUserName,
  onRate,
}: MessagesScreenProps) {
  const sent = signups.filter((s) => !s.isIncoming);
  const incoming = signups.filter((s) => s.isIncoming);

  if (signups.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200/70">
        <MessageCircle className="mx-auto h-8 w-8 text-neutral-300" />
        <p className="mt-3 text-sm font-semibold text-neutral-700">Još nema poruka</p>
        <p className="mt-1 text-xs text-neutral-500">
          Kada klikneš "Uskoči" na neki oglas ili se neko prijavi na tvoj, ovde ćeš videti dogovore.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {incoming.length > 0 && (
        <div className="space-y-2.5">
          <p className="px-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Prijave za tvoje oglase
          </p>
          {incoming.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-200/80"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {s.listingTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Prijavio se: {s.senderName} · {s.time}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                  Nova prijava
                </span>
              </div>
              <p className="mt-2.5 rounded-xl bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-700">
                {s.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {sent.length > 0 && (
        <div className="space-y-2.5">
          <p className="px-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">
            Moje poslate prijave
          </p>
          {sent.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {s.listingTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Objavio/la: {s.listingAuthor} · {s.priceLabel}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                  Poslato · Čeka se odgovor
                </span>
              </div>
              <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-neutral-50 p-3">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${s.avatarColor}`}
                >
                  {s.senderName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-neutral-600">
                    {s.senderName} · {s.time}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    {s.message}
                  </p>
                </div>
              </div>
              {s.listingAuthor !== currentUserName && (
                <button
                  onClick={() =>
                    onRate(s.listingAuthor, s.listingOwnerId, s.avatarColor)
                  }
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-neutral-100 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200"
                >
                  <Star className="h-3.5 w-3.5 text-amber-500" /> Oceni korisnika
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ProfileScreenProps {
  userName: string | null;
  userEmail: string | null;
  city: string;
  publishedCount: number;
  joinedCount: number;
  reviews: Review[];
  onViewReviews: () => void;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export function ProfileScreen({
  userName,
  userEmail,
  city,
  publishedCount,
  joinedCount,
  reviews,
  onViewReviews,
  onLoginClick,
  onLogoutClick,
}: ProfileScreenProps) {
  if (!userName) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-neutral-200/70">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <LogIn className="h-7 w-7" />
        </span>
        <h2 className="mt-3 text-lg font-bold text-neutral-900">Nisi ulogovan/a</h2>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          Prijavi se ili napravi besplatan nalog da bi video/la svoje oglase, prijave i ocene.
        </p>
        <button
          onClick={onLoginClick}
          className="mt-4 w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Prijava / Registracija
        </button>
      </div>
    );
  }

  const avg = averageStars(reviews);
  const stats = [
    { label: 'Uskočeno', value: String(joinedCount) },
    { label: 'Objavljeno', value: String(publishedCount) },
    { label: 'Ocena', value: avg > 0 ? avg.toFixed(1) : '—' },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-neutral-200/70">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </span>
        <h2 className="mt-3 text-lg font-bold text-neutral-900">{userName}</h2>
        <p className="text-xs text-neutral-500">
          {city} · {userEmail}
        </p>

        <div className="mt-5 grid grid-cols-3 divide-x divide-neutral-100">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-lg font-extrabold text-emerald-700">{s.value}</p>
              <p className="text-[11px] font-medium text-neutral-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onViewReviews}
        className="w-full rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-neutral-200/70 transition-colors hover:bg-neutral-50"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-neutral-800">
              Recenzije i komentari ({reviews.length})
            </p>
            <div className="mt-1 flex items-center gap-2">
              <Stars value={avg} size="h-3.5 w-3.5" />
              <span className="text-xs text-neutral-500">
                {avg > 0 ? `${avg.toFixed(1)} prosečna ocena` : 'Još nema ocena'}
              </span>
            </div>
          </div>
          <Star className="h-5 w-5 shrink-0 text-amber-400" />
        </div>
      </button>

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70">
        <p className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
          <Sparkles className="h-4 w-4 text-emerald-600" /> Savet
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
          Budi tačan/na i jasan/na u dogovoru kako bi skupljao/la odlične recenzije.
        </p>
      </div>

      <button
        onClick={onLogoutClick}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white p-3.5 text-sm font-semibold text-rose-600 shadow-sm ring-1 ring-neutral-200/70 hover:bg-rose-50"
      >
        <LogOut className="h-4 w-4" /> Odjavi se
      </button>
    </div>
  );
}

const mockNotifications = [
  { id: 1, text: 'Dobrodošli na Uskoči! Objavite ili preuzmite slobodno mesto.', time: 'sada' },
];

export function NotificationsSheet({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-neutral-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl animate-slide-up sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-neutral-900">
            <Bell className="h-5 w-5 text-emerald-600" /> Obaveštenja
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Zatvori"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {mockNotifications.map((n) => (
            <div
              key={n.id}
              className="flex items-start justify-between gap-3 rounded-2xl bg-neutral-50 p-3.5"
            >
              <p className="text-sm text-neutral-700">{n.text}</p>
              <span className="shrink-0 text-[11px] font-medium text-neutral-400">
                {n.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}