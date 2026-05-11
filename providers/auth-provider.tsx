import { AuthContext } from '../hooks/use-auth-context';
import { supabase } from '../lib/supabase';
import { Session } from '@supabase/supabase-js';
import { PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState } from 'react';

// TODO: REMOVE — hardcoded dummy session for screenshots
const DEMO_MODE = true;

const DUMMY_PROFILE = {
  id: 'demo-user-001',
  name: 'Preston',
  bio: 'UCLA student who loves trying new food spots 🍜',
  avatar_url: null,
  major: 'Computer Science',
  year: 'Junior',
};

export default function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const sessionRef = useRef<Session | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    setProfile(data ?? null);
  }, []);

  // Use a ref so refreshProfile never goes stale and never triggers context identity changes
  sessionRef.current = session;

  const refreshProfile = useCallback(async () => {
    const uid = sessionRef.current?.user?.id;
    if (uid) await loadProfile(uid);
  }, [loadProfile]);

  useEffect(() => {
    if (DEMO_MODE) {
      setProfile(DUMMY_PROFILE);
      setSession({ user: { id: 'demo-user-001' } } as any);
      setIsLoading(false);
      return;
    }

    const init = async () => {
      const { data: { session: s } } = await supabase.auth.getSession();
      setSession(s ?? null);
      if (s?.user) await loadProfile(s.user.id);
      setIsLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, s) => {
      if (_event === 'INITIAL_SESSION') return;
      setSession(s ?? null);
      if (s?.user) await loadProfile(s.user.id);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const user = session?.user ?? null;

  const value = useMemo(() => ({
    isLoading,
    isLoggedIn: !!session,
    user,
    profile,
    signOut,
    refreshProfile,
  }), [isLoading, session, user, profile, signOut, refreshProfile]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
