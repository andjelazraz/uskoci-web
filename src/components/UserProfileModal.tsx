import { useMemo, useState, type FormEvent } from 'react';
import { X, Star, BadgeCheck, Handshake, MessageSquareQuote } from 'lucide-react';
import { MOCK_DEALS, type Review } from '@/data';

export function averageStars(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length;
}

export function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size} ${
            i <= Math.round(value)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-neutral-200 text-neutral-200'
          }`}
        />
      ))}
    </span>
  );
}

function ReviewForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (stars: number, text: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (stars === 0 || !text.trim() || saving) return;
    setSaving(true);
    await onSubmit(stars, text.trim());
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-2xl bg-neutral-50 p-4">
      <p className="text-xs font-semibold text-neutral-700">Oceni korisnika</p>
      <div className="mt-2 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStars(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            aria-label={`${i} ${i === 1 ? 'zvezdica' : 'zvezdice'}`}
            className="transition-transform active:scale-90"
          >
            <Star
              className={`h-7 w-7 ${
                i <= (hover || stars)
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-neutral-200 text-neutral-200'
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Da li je dogovor ispoštovan? Napiši kratko iskustvo..."
        rows={3}
        required
        className="mt-3 w-full resize-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-full bg-neutral-100 py-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-200"
        >
          Odustani
        </button>
        <button
          type="submit"
          disabled={stars === 0 || !text.trim() || saving}
          className="flex-1 rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
        >
          {saving ? 'Slanje...' : 'Pošalji ocenu'}
        </button>
      </div>
    </form>
  );
}

interface UserProfileModalProps {
  name: string;
  userId?: string | null;
  avatarColor: string;
  isSelf?: boolean;
  reviews: Review[];
  onClose: () => void;
  onAddReview: (
    name: string,
    userId: string | null | undefined,
    stars: number,
    text: string,
  ) => Promise<boolean>;
}

export default function UserProfileModal({
  name,
  userId,
  avatarColor,
  isSelf = false,
  reviews,
  onClose,
  onAddReview,
}: UserProfileModalProps) {
  const [showForm, setShowForm] = useState(false);

  const avg = useMemo(() => averageStars(reviews), [reviews]);
  const deals = MOCK_DEALS[name] ?? reviews.length;

  const handleAdd = async (stars: number, text: string) => {
    const ok = await onAddReview(name, userId, stars, text);
    if (ok) setShowForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-neutral-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl animate-slide-up sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white ${avatarColor}`}
            >
              {name.charAt(0).toUpperCase()}
            </span>
            <div>
              <h2 className="text-lg font-bold leading-tight text-neutral-900">{name}</h2>
              {isSelf && (
                <span className="mt-0.5 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Tvoj profil
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Zatvori"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-neutral-50 p-3 text-center">
            <p className="text-xl font-extrabold text-neutral-900">
              {avg > 0 ? avg.toFixed(1) : '—'}
            </p>
            <Stars value={avg} />
            <p className="mt-1 text-[11px] font-medium text-neutral-500">
              prosečna ocena
            </p>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-3 text-center">
            <Handshake className="mx-auto h-5 w-5 text-emerald-600" />
            <p className="mt-0.5 text-xl font-extrabold text-neutral-900">{deals}</p>
            <p className="text-[11px] font-medium text-neutral-500">
              uspešnih dogovora
            </p>
          </div>
        </div>

        {!isSelf && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] hover:bg-emerald-700"
          >
            <Star className="h-4 w-4" /> Oceni korisnika
          </button>
        )}

        {showForm && (
          <ReviewForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />
        )}

        <div className="mt-5">
          <p className="flex items-center gap-2 text-sm font-bold text-neutral-900">
            <MessageSquareQuote className="h-4 w-4 text-emerald-600" />
            Recenzije i komentari
            <span className="font-medium text-neutral-400">({reviews.length})</span>
          </p>

          {reviews.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-neutral-50 p-4 text-center text-xs text-neutral-500">
              Još nema recenzija za ovog korisnika.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-neutral-50 p-3.5 ring-1 ring-neutral-200/60"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${r.avatarColor}`}
                    >
                      {r.reviewer.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 truncate text-xs font-semibold text-neutral-800">
                        {r.reviewer}
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <Stars value={r.stars} size="h-3 w-3" />
                        <span className="text-[10px] text-neutral-400">{r.date}</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-neutral-600">
                    {r.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}