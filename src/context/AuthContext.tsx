import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, type AppUser } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface AuthContextValue {
  user: AppUser | null;
  ready: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  ready: false,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);

  const loadUser = async (session: Session | null) => {
    if (!session?.user) {
      setUser(null);
      return;
    }
    const u = session.user;
    const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
    let city = 'Novi Sad';
    let fullName = (meta.full_name as string) || u.email?.split('@')[0] || 'Korisnik';
    try {
      const { data } = await supabase
        .from('profiles')
        .select('full_name, city')
        .eq('id', u.id)
        .maybeSingle();
      if (data) {
        if (data.full_name) fullName = data.full_name;
        if (data.city) city = data.city;
      }
    } catch {
      // profile row may not exist yet; fall back to metadata
    }
    setUser({ id: u.id, email: u.email ?? null, fullName, city });
  };

  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    await loadUser(data.session);
  };

  useEffect(() => {
    (async () => {
      await refresh();
      setReady(true);
    })();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        await loadUser(session);
      })();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, ready, refresh, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
