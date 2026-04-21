import { User } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';

export type AuthData = {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: User | null;
  profile: any | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthData>({
  isLoading: true,
  isLoggedIn: false,
  user: null,
  profile: null,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const useAuthContext = () => useContext(AuthContext);
