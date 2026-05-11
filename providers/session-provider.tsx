import { PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Crypto from 'expo-crypto';
import { supabase } from '../lib/supabase';
import { useAuthContext } from '../hooks/use-auth-context';
import { SessionContext, CreateSessionInput, CurrentUser } from '../hooks/use-session-context';
import { getInitials, getAvatarColor } from '../lib/avatar';
import type { Session, Attendee, AvatarData, AvatarColor, Anthem } from '../constants/data';

const SESSIONS_SELECT = `
  id,
  tag,
  intent,
  location,
  location_address,
  latitude,
  longitude,
  start_time,
  spots_total,
  spots_taken,
  host,
  host_initials,
  host_color,
  host_id,
  attendees (
    user_id,
    initials,
    color,
    name,
    year,
    major,
    interests
  )
` as const;

function formatSessionTime(raw: string): string {
  if (!raw) return '';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw; // fallback for legacy strings
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    d.getDate() === tomorrow.getDate() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getFullYear() === tomorrow.getFullYear();

  const h = d.getHours();
  const m = d.getMinutes();
  const ampm = h < 12 ? 'am' : 'pm';
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const minStr = m === 0 ? '' : `:${m.toString().padStart(2, '0')}`;
  const timeStr = `${display}${minStr} ${ampm}`;

  if (isToday) return `today ${timeStr}`;
  if (isTomorrow) return `tmrw ${timeStr}`;
  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
  return `${dayName} ${timeStr}`;
}

function rowToSession(row: any): Session {
  const attendees: Attendee[] = (row.attendees ?? []).map((a: any) => ({
    initials: String(a.initials ?? ''),
    color: (a.color ?? 'blue') as AvatarColor,
    name: String(a.name ?? ''),
    year: String(a.year ?? ''),
    major: String(a.major ?? ''),
    interests: Array.isArray(a.interests) ? a.interests : [],
  }));

  const avatars: AvatarData[] = attendees.slice(0, 3).map((a) => ({
    initials: a.initials,
    color: a.color,
  }));

  return {
    id: String(row.id),
    tag: String(row.tag ?? ''),
    intent: String(row.intent ?? ''),
    location: String(row.location ?? ''),
    locationAddress: String(row.location_address ?? ''),
    latitude: Number(row.latitude ?? 0),
    longitude: Number(row.longitude ?? 0),
    time: formatSessionTime(row.start_time ?? ''),
    spotsTotal: Number(row.spots_total ?? 4),
    spotsTaken: Number(row.spots_taken ?? 0),
    avatars,
    host: String(row.host ?? ''),
    hostInitials: String(row.host_initials ?? ''),
    hostColor: (row.host_color ?? 'blue') as AvatarColor,
    attendees,
  };
}

// TODO: REMOVE — dummy data for screenshots
const DEMO_MODE = true;

const DUMMY_SESSIONS: Session[] = [
  {
    id: 'demo-1',
    tag: 'lunch',
    intent: "Trying that new ramen spot on Westwood - who's down?",
    location: 'Tatsu Ramen',
    locationAddress: '1041 Westwood Blvd, Los Angeles, CA',
    latitude: 34.0590,
    longitude: -118.4440,
    time: 'today 12:30 pm',
    spotsTotal: 4,
    spotsTaken: 2,
    avatars: [
      { initials: 'JL', color: 'teal' },
      { initials: 'MK', color: 'coral' },
    ],
    host: 'Jordan Lee',
    hostInitials: 'JL',
    hostColor: 'teal',
    attendees: [
      { initials: 'JL', color: 'teal', name: 'Jordan Lee', year: 'Senior', major: 'Economics', interests: ['foodie', 'hiking'] },
      { initials: 'MK', color: 'coral', name: 'Maya Kim', year: 'Junior', major: 'Design', interests: ['photography', 'coffee'] },
    ],
  },
  {
    id: 'demo-2',
    tag: 'coffee',
    intent: 'Need a study break - anyone want to grab coffee?',
    location: 'Kerckhoff Coffee House',
    locationAddress: '308 Westwood Plaza, Los Angeles, CA',
    latitude: 34.0700,
    longitude: -118.4430,
    time: 'today 3 pm',
    spotsTotal: 3,
    spotsTaken: 1,
    avatars: [
      { initials: 'AP', color: 'purple' },
    ],
    host: 'Alex Park',
    hostInitials: 'AP',
    hostColor: 'purple',
    attendees: [
      { initials: 'AP', color: 'purple', name: 'Alex Park', year: 'Sophomore', major: 'Computer Science', interests: ['gaming', 'music'] },
    ],
  },
  {
    id: 'demo-3',
    tag: 'dinner',
    intent: "Taco Tuesday at Pinches - let's go!",
    location: 'Pinches Tacos',
    locationAddress: '1099 Gayley Ave, Los Angeles, CA',
    latitude: 34.0620,
    longitude: -118.4470,
    time: 'tmrw 6 pm',
    spotsTotal: 5,
    spotsTaken: 3,
    avatars: [
      { initials: 'SR', color: 'amber' },
      { initials: 'DW', color: 'blue' },
      { initials: 'NP', color: 'green' },
    ],
    host: 'Sofia Rodriguez',
    hostInitials: 'SR',
    hostColor: 'amber',
    attendees: [
      { initials: 'SR', color: 'amber', name: 'Sofia Rodriguez', year: 'Senior', major: 'Political Science', interests: ['debate', 'travel'] },
      { initials: 'DW', color: 'blue', name: 'David Wang', year: 'Junior', major: 'Biology', interests: ['volleyball', 'cooking'] },
      { initials: 'NP', color: 'green', name: 'Nina Patel', year: 'Freshman', major: 'Psychology', interests: ['yoga', 'art'] },
    ],
  },
  {
    id: 'demo-4',
    tag: 'lunch',
    intent: 'Pizza run between classes - quick bite at 800 Degrees',
    location: '800 Degrees Pizza',
    locationAddress: '10889 Lindbrook Dr, Los Angeles, CA',
    latitude: 34.0615,
    longitude: -118.4460,
    time: 'tmrw 12 pm',
    spotsTotal: 4,
    spotsTaken: 1,
    avatars: [
      { initials: 'CJ', color: 'pink' },
    ],
    host: 'Chris Johnson',
    hostInitials: 'CJ',
    hostColor: 'pink',
    attendees: [
      { initials: 'CJ', color: 'pink', name: 'Chris Johnson', year: 'Junior', major: 'Film', interests: ['cinema', 'skateboarding'] },
    ],
  },
];

export default function SessionProvider({ children }: PropsWithChildren) {
  const { user, profile, refreshProfile } = useAuthContext();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Keep raw rows in a ref — only needed for joinedSessionIds derivation, not renders
  const rawRowsRef = useRef<any[]>([]);

  const fetchSessions = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select(SESSIONS_SELECT)
        .order('created_at', { ascending: true });

      if (error) throw error;
      const rows = data ?? [];
      rawRowsRef.current = rows;
      setSessions(rows.map(rowToSession));
    } catch (e) {
      if (__DEV__) console.error('fetchSessions failed:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      refreshTimerRef.current = null;
      void fetchSessions();
    }, 250);
  }, [fetchSessions]);

  useEffect(() => {
    if (DEMO_MODE) {
      setSessions(DUMMY_SESSIONS);
      setIsLoading(false);
      return;
    }

    if (!user?.id) {
      setSessions([]);
      rawRowsRef.current = [];
      setIsLoading(false);
      return;
    }

    void fetchSessions();

    const channel = supabase
      .channel('openseat-sessions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendees' }, scheduleRefresh)
      .subscribe();

    const appStateSub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'active') void fetchSessions();
    });

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      supabase.removeChannel(channel);
      appStateSub.remove();
    };
  }, [fetchSessions, scheduleRefresh, user?.id]);

  // Memoize derived values to prevent unnecessary re-renders of consumers
  const joinedSessionIds = useMemo(() => {
    if (!user?.id) return [];
    return rawRowsRef.current
      .filter((row) => {
        const isHost = row.host_id === user.id;
        const isAttendee = (row.attendees ?? []).some((a: any) => a.user_id === user.id);
        return isHost || isAttendee;
      })
      .map((row) => String(row.id));
    // sessions is the render trigger — rawRowsRef is updated in sync with it
  }, [user?.id, sessions]);

  const currentUser: CurrentUser | undefined = useMemo(() => {
    if (!user?.id) return undefined;
    return {
      id: user.id,
      name: String(profile?.name ?? user?.user_metadata?.name ?? user?.email ?? ''),
      initials: String(profile?.initials ?? getInitials(profile?.name ?? user?.user_metadata?.name ?? '')),
      color: (profile?.color ?? getAvatarColor(user.id)) as AvatarColor,
      avatarUrl: profile?.avatar_url ?? null,
      year: String(profile?.year ?? ''),
      major: String(profile?.major ?? ''),
      interests: Array.isArray(profile?.interests) ? profile.interests : [],
      music: Array.isArray(profile?.music) ? profile.music : [],
      vibe: String(profile?.vibe ?? ''),
      funFact: String(profile?.fun_fact ?? ''),
      favoriteFood: String(profile?.favorite_food ?? ''),
      hometown: String(profile?.hometown ?? ''),
      orgs: Array.isArray(profile?.orgs) ? profile.orgs : [],
      spotifyUrl: String(profile?.spotify_url ?? ''),
      anthem: profile?.anthem ? (profile.anthem as Anthem) : undefined,
      preferredMaps: (profile?.preferred_maps as 'apple' | 'google' | '') ?? '',
    };
  }, [user?.id, user?.user_metadata?.name, user?.email, profile]);

  const joinSession = useCallback(async (sessionId: string) => {
    if (!user?.id || !currentUser) throw new Error('Not logged in');
    const { error } = await supabase.from('attendees').insert({
      id: Crypto.randomUUID(),
      session_id: sessionId,
      user_id: user.id,
      initials: currentUser.initials,
      color: currentUser.color,
      name: currentUser.name,
      year: currentUser.year,
      major: currentUser.major,
      interests: currentUser.interests,
    });
    if (error) throw error;
    // Realtime subscription handles the refresh — no need for await fetchSessions()
  }, [user?.id, currentUser]);

  const leaveSession = useCallback(async (sessionId: string) => {
    if (!user?.id) throw new Error('Not logged in');
    const { error } = await supabase
      .from('attendees')
      .delete()
      .eq('session_id', sessionId)
      .eq('user_id', user.id);
    if (error) throw error;
  }, [user?.id]);

  const createSession = useCallback(async (input: CreateSessionInput): Promise<string> => {
    if (!user?.id || !currentUser) throw new Error('Not logged in');
    const id = Crypto.randomUUID();
    const { error } = await supabase.from('sessions').insert({
      id,
      host_id: user.id,
      tag: input.tag,
      intent: input.intent,
      location: input.location,
      location_address: input.locationAddress ?? '',
      latitude: input.latitude ?? 0,
      longitude: input.longitude ?? 0,
      start_time: input.time,
      spots_total: input.spotsTotal,
      spots_taken: 0,
      host: currentUser.name,
      host_initials: currentUser.initials,
      host_color: currentUser.color,
    });
    if (error) throw error;
    await fetchSessions();
    return id;
  }, [user?.id, currentUser, fetchSessions]);

  const deleteSession = useCallback(async (sessionId: string) => {
    if (!user?.id) throw new Error('Not logged in');
    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', sessionId)
      .eq('host_id', user.id);
    if (error) throw error;
    await fetchSessions();
  }, [user?.id, fetchSessions]);

  const updateMyProfile = useCallback(async (updates: Partial<Omit<CurrentUser, 'id' | 'initials' | 'color' | 'avatarUrl'>>) => {
    if (!user?.id) throw new Error('Not logged in');
    const name = updates.name ?? currentUser?.name ?? '';
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      name,
      initials: getInitials(name),
      year: updates.year,
      major: updates.major,
      interests: updates.interests,
      vibe: updates.vibe,
      music: updates.music,
      fun_fact: updates.funFact,
      hometown: updates.hometown,
      orgs: updates.orgs,
      favorite_food: updates.favoriteFood,
      spotify_url: updates.spotifyUrl,
      anthem: updates.anthem ?? null,
      preferred_maps: updates.preferredMaps ?? '',
    }, { onConflict: 'id' });
    if (error) throw error;
    // Refresh profile in parallel — sessions will auto-update via realtime
    await refreshProfile();
  }, [user?.id, currentUser?.name, refreshProfile]);

  const updateAvatar = useCallback(async (localUri: string) => {
    if (!user?.id) throw new Error('Not logged in');

    // Always JPEG — the caller pre-compresses via ImageManipulator
    const path = `${user.id}/avatar.jpg`;
    const mimeType = 'image/jpeg';

    // Compute the public URL upfront (deterministic, no network call)
    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    const formData = new FormData();
    formData.append('file', { uri: localUri, name: 'avatar.jpg', type: mimeType } as any);

    // Upload file and update profile URL in parallel
    const [uploadResult, profileResult] = await Promise.all([
      supabase.storage
        .from('avatars')
        .upload(path, formData, { upsert: true, contentType: mimeType }),
      supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id),
    ]);
    if (uploadResult.error) throw uploadResult.error;
    if (profileResult.error) throw profileResult.error;

    await refreshProfile();
  }, [user?.id, refreshProfile]);

  const value = useMemo(() => ({
    sessions,
    joinedSessionIds,
    currentUser,
    isLoading,
    refreshSessions: fetchSessions,
    joinSession,
    leaveSession,
    createSession,
    deleteSession,
    updateMyProfile,
    updateAvatar,
  }), [
    sessions,
    joinedSessionIds,
    currentUser,
    isLoading,
    fetchSessions,
    joinSession,
    leaveSession,
    createSession,
    deleteSession,
    updateMyProfile,
    updateAvatar,
  ]);

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}
