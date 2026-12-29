import { useEffect, useState, type FormEvent } from 'react';
import { X, CheckCircle2, MapPin, Clock, Wallet } from 'lucide-react';
import { formatPrice, type Listing } from '@/data';
import { useAuth } from '@/context/AuthContext';
import { createApplication } from '@/lib/api';

interface JoinModalProps {
  listing: Listing | null;
  onClose: () => void;
  onJoined: () => void;
  onNeedAuth: () => void;
}

export default function JoinModal({ listing, onClose, onJoined, onNeedAuth }: JoinModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(user?.fullName ?? '');
    setMessage('');
    setDone(false);
    setError(null);
  }, [listing, user]);

  if (!listing) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      onNeedAuth();
      return;
    }
    if (!name.trim() || !message.trim()) return;
    setLoading(true);
    try {
      await createApplication(user.id, listing, name.trim(), message.trim());
      setDone(true);
      onJoined();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prijava nije uspela. Probaj ponovo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-neutral-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl animate-slide-up sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">{listing.title}</h2>
            <p className="mt-0.5 text-sm text-neutral-500">{listing.author}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Zatvori"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          {listing.description}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-neutral-50 p-3 text-center">
          <div>
            <MapPin className="mx-auto h-4 w-4 text-emerald-600" />
            <p className="mt-1 text-[11px] font-medium text-neutral-500">Lokacija</p>
            <p className="text-xs font-semibold text-neutral-800">{listing.location}</p>
          </div>
          <div>
            <Clock className="mx-auto h-4 w-4 text-emerald-600" />
            <p className="mt-1 text-[11px] font-medium text-neutral-500">Vreme</p>
            <p className="text-xs font-semibold text-neutral-800">{listing.time}</p>
          </div>
          <div>
            <Wallet className="mx-auto h-4 w-4 text-emerald-600" />
            <p className="mt-1 text-[11px] font-medium text-neutral-500">Cena</p>
            <p className="text-xs font-semibold text-neutral-800">
              {formatPrice(listing)}
            </p>
          </div>
        </div>

        {done ? (
          <div className="mt-5 flex flex-col items-center rounded-2xl bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            <p className="mt-2 text-base font-bold text-emerald-800">Uspešno prijavljen!</p>
            <p className="mt-1 text-sm text-emerald-700">
              {listing.author} će te uskoro kontaktirati.
            </p>
            <button
              onClick={onClose}
              className="mt-4 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Zatvori
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="join-name"
                className="mb-1 block text-xs font-semibold text-neutral-600"
              >
                Tvoje ime
              </label>
              <input
                id="join-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="npr. Milan"
                required
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label
                htmlFor="join-message"
                className="mb-1 block text-xs font-semibold text-neutral-600"
              >
                Poruka
              </label>
              <textarea
                id="join-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Upoznaj organizatora sa sobom..."
                rows={2}
                required
                className="w-full resize-none rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !name.trim() || !message.trim()}
              className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
            >
              {loading ? 'Šaljem...' : user ? 'Prijavi se' : 'Prijavi se (potrebna prijava)'} —{' '}
              {formatPrice(listing)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
