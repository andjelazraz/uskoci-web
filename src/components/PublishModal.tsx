import { useState, type FormEvent } from 'react';
import { X, MapPin, Clock, Wallet, Type, Tag, CalendarDays } from 'lucide-react';
import {
  CATEGORIES,
  PRICE_TYPES,
  type CategoryId,
  type Listing,
  type PriceType,
} from '@/data';

interface PublishModalProps {
  onClose: () => void;
  onPublish: (listing: Listing) => void;
}

const inputClass =
  'w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';

const FLEXIBLE_PRICE_CATEGORIES: CategoryId[] = ['sport', 'termin', 'kviz'];

export default function PublishModal({ onClose, onPublish }: PublishModalProps) {
  const [category, setCategory] = useState<CategoryId>('sport');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [priceType, setPriceType] = useState<PriceType>('fiksna');
  const [price, setPrice] = useState('');
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');

  const allowsFlexiblePrice = FLEXIBLE_PRICE_CATEGORIES.includes(category);

  const pickCategory = (id: CategoryId) => {
    setCategory(id);
    if (!FLEXIBLE_PRICE_CATEGORIES.includes(id)) {
      setPriceType('fiksna');
    }
  };

  const minDateTime = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const eventDate = new Date(time);
    if (
      !title.trim() ||
      !location.trim() ||
      isNaN(eventDate.getTime()) ||
      eventDate.getTime() <= Date.now()
    ) {
      return;
    }
    if (priceType === 'fiksna' && !price) return;
    if (priceType === 'oddo' && (!priceFrom || !priceTo)) return;

    const colors: Record<string, string> = {
      sport: 'bg-emerald-600',
      termin: 'bg-sky-600',
      kviz: 'bg-amber-500',
      karte: 'bg-rose-500',
    };

    const dateLabel = eventDate.toLocaleDateString('sr-RS', {
      weekday: 'short',
      day: 'numeric',
      month: 'numeric',
    });
    const timeLabel = `${dateLabel} u ${eventDate.toLocaleTimeString('sr-RS', {
      hour: '2-digit',
      minute: '2-digit',
    })}h`;

    const listing: Listing = {
      id: Date.now(),
      category: category as Exclude<CategoryId, 'sve'>,
      title: title.trim(),
      location: location.trim(),
      time: timeLabel,
      price: priceType === 'fiksna' ? Number(price) : Number(priceFrom || priceTo || 0),
      priceType,
      priceFrom: priceType === 'oddo' ? Number(priceFrom) : undefined,
      priceTo: priceType === 'oddo' ? Number(priceTo) : undefined,
      eventDate: eventDate.toISOString(),
      author: 'Ti',
      avatarColor: colors[category] ?? 'bg-emerald-600',
      type:
        category === 'sport'
          ? { kind: 'sport', level: 'Rekreativni', slotsLeft: 1 }
          : category === 'termin'
            ? { kind: 'termin', venue: location.trim() }
            : category === 'kviz'
              ? { kind: 'kviz', teamSize: 2 }
              : { kind: 'karte', ticketCount: 2 },
      description: `Objavio/la si: "${title.trim()}" u ${location.trim()}, ${timeLabel}.`,
    };
    onPublish(listing);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-neutral-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl animate-slide-up sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">Objavi oglas</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Zatvori"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-0.5 text-sm text-neutral-500">
          Popuni detalje i neko će uskoro uskočiti.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-600">
              <Tag className="h-3.5 w-3.5" /> Kategorija
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.filter((c) => c.id !== 'sve').map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCategory(c.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    category === c.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="pub-title"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-neutral-600"
            >
              <Type className="h-3.5 w-3.5" /> Naslov
            </label>
            <input
              id="pub-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="npr. Fali 1 za fudbal večeras"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="pub-time"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-neutral-600"
            >
              <CalendarDays className="h-3.5 w-3.5" /> Datum i vreme događaja
            </label>
            <input
              id="pub-time"
              type="datetime-local"
              value={time}
              min={minDateTime()}
              onChange={(e) => setTime(e.target.value)}
              required
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-neutral-400">
              Oglasi čiji datum prođe automatski nestaju sa feed-a.
            </p>
          </div>

          <div>
            <label
              htmlFor="pub-location"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-neutral-600"
            >
              <MapPin className="h-3.5 w-3.5" /> Lokacija
            </label>
            <input
              id="pub-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="npr. Liman"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-600">
              <Wallet className="h-3.5 w-3.5" /> Tip cene
            </label>
            <div className="flex flex-wrap gap-2">
              {PRICE_TYPES.map((p) => {
                const disabled = p.id !== 'fiksna' && !allowsFlexiblePrice;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPriceType(p.id)}
                    title={
                      disabled ? 'Za karte je dostupna samo fiksna cena' : undefined
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      priceType === p.id
                        ? 'bg-neutral-900 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    } ${disabled ? 'cursor-not-allowed opacity-40 hover:bg-neutral-100' : ''}`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {priceType === 'fiksna' && (
            <div>
              <label
                htmlFor="pub-price"
                className="mb-1 block text-xs font-semibold text-neutral-600"
              >
                Cena (RSD)
              </label>
              <input
                id="pub-price"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))}
                inputMode="numeric"
                placeholder="npr. 700"
                required
                className={inputClass}
              />
            </div>
          )}

          {priceType === 'oddo' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pub-price-from"
                  className="mb-1 block text-xs font-semibold text-neutral-600"
                >
                  Od (RSD)
                </label>
                <input
                  id="pub-price-from"
                  value={priceFrom}
                  onChange={(e) => setPriceFrom(e.target.value.replace(/\D/g, ''))}
                  inputMode="numeric"
                  placeholder="npr. 1.000"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="pub-price-to"
                  className="mb-1 block text-xs font-semibold text-neutral-600"
                >
                  Do (RSD)
                </label>
                <input
                  id="pub-price-to"
                  value={priceTo}
                  onChange={(e) => setPriceTo(e.target.value.replace(/\D/g, ''))}
                  inputMode="numeric"
                  placeholder="npr. 1.500"
                  required
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {priceType === 'besplatno' && (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
              Oglas će biti označen kao "Besplatno / Dogovor".
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] hover:bg-emerald-700"
          >
            Objavi
          </button>
        </form>
      </div>
    </div>
  );
}
