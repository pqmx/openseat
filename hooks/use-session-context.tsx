import { createContext, useContext } from 'react';
import type { Session, AvatarColor, Anthem } from '../constants/data';

export type CurrentUser = {
  id: string;
  name: string;
  initials: string;
  color: AvatarColor;
  avatarUrl: string | null;
  year: string;
  major: string;
  interests: string[];
  music: string[];
  vibe: string;
  funFact: string;
  favoriteFood: string;
  hometown: string;
  orgs: string[];
  spotifyUrl: string;
  anthem?: Anthem;
  preferredMaps: 'apple' | 'google' | '';
};

export type CreateSessionInput = {
  intent: string;
  location: string;
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  time: string;
  spotsTotal: number;
  tag: string;
};

export type SessionData = {
  sessions: Session[];
  joinedSessionIds: string[];
  currentUser: CurrentUser | undefined;
  isLoading: boolean;
  refreshSessions: () => Promise<void>;
  joinSession: (sessionId: string) => Promise<void>;
  leaveSession: (sessionId: string) => Promise<void>;
  createSession: (input: CreateSessionInput) => Promise<string>;
  deleteSession: (sessionId: string) => Promise<void>;
  updateMyProfile: (updates: Partial<Omit<CurrentUser, 'id' | 'initials' | 'color' | 'avatarUrl'>>) => Promise<void>;
  updateAvatar: (localUri: string) => Promise<void>;
};

export const SessionContext = createContext<SessionData>({
  sessions: [],
  joinedSessionIds: [],
  currentUser: undefined,
  isLoading: true,
  refreshSessions: async () => {},
  joinSession: async () => {},
  leaveSession: async () => {},
  createSession: async () => '',
  deleteSession: async () => {},
  updateMyProfile: async () => {},
  updateAvatar: async () => {},
});

export const useSessionContext = () => useContext(SessionContext);
