import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { LogIn, UserPlus, Mail, Lock, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const inputClass =
  'w-full rounded-xl border border-neutral-200 pl-10 pr-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';

export default function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const friendlyError = (msg: string) => {
    if (msg.includes('Invalid login credentials')) return 'Pogrešan email ili lozinka.';
    if (msg.includes('already registered') || msg.includes('already exists'))
      return 'Ovaj email je već registrovan. Probaj prijavu.';
    if (msg.includes('Password')) return 'Lozinka mora imati najmanje 6 znakova.';
    if (msg.includes('valid email')) return 'Unesi ispravan email.';
    return msg;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw error;
        await supabase.auth.signInWithPassword({ email, password });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      onSuccess();
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : 'Greška. Probaj ponovo.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-neutral-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl animate-slide-up sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            {mode === 'login' ? 'Prijavi se' : 'Napravi nalog'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            aria-label="Zatvori"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-0.5 text-sm text-neutral-500">
          {mode === 'login'
            ? 'Prijavi se da bi mogao/la da uskočiš i objaviš oglase.'
            : 'Registracija je besplatna i traje manje od minuta.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'signup' && (
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ime i prezime"
                required
                className={inputClass}
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className={inputClass}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Lozinka (min. 6 znakova)"
              required
              minLength={6}
              className={inputClass}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {loading ? 'Sačekaj...' : mode === 'login' ? 'Prijavi se' : 'Registruj se'}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setError(null);
          }}
          className="mt-4 flex w-full items-center justify-center gap-1.5 text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-800"
        >
          {mode === 'login' ? (
            <>
              <UserPlus className="h-4 w-4" /> Nemate nalog? Registrujte se
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" /> Već imate nalog? Prijavite se
            </>
          )}
        </button>
      </div>
    </div>
  );
}
