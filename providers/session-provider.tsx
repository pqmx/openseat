import { PropsWithChildren, useCallback, useEffect, useRef, useState } from 'react';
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
  time,
  duration,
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
    time: String(row.time ?? ''),
    duration: String(row.duration ?? ''),
    spotsTotal: Number(row.spots_total ?? 4),
    spotsTaken: Number(row.spots_taken ?? 0),
    avatars,
    host: String(row.host ?? ''),
    hostInitials: String(row.host_initials ?? ''),
    hostColor: (row.host_color ?? 'blue') as AvatarColor,
    attendees,
  };
}

export default function SessionProvider({ children }: PropsWithChildren) {
  const { user, profile, refreshProfile } = useAuthContext();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [rawSessions, setRawSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select(SESSIONS_SELECT)
        .order('created_at', { ascending: true });

      if (error) throw error;
      const rows = data ?? [];
      setRawSessions(rows);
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
    if (!user?.id) {
      setSessions([]);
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

  const joinedSessionIds: string[] = user?.id
    ? rawSessions
        .filter((row) => {
          const isHost = row.host_id === user.id;
          const isAttendee = (row.attendees ?? []).some((a: any) => a.user_id === user.id);
          return isHost || isAttendee;
        })
        .map((row) => String(row.id))
    : [];

  const currentUser: CurrentUser | undefined = user?.id
    ? {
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
      }
    : undefined;

  const joinSession = async (sessionId: string) => {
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
    await fetchSessions();
  };

  const leaveSession = async (sessionId: string) => {
    if (!user?.id) throw new Error('Not logged in');
    const { error } = await supabase
      .from('attendees')
      .delete()
      .eq('session_id', sessionId)
      .eq('user_id', user.id);
    if (error) throw error;
    await fetchSessions();
  };

  const createSession = async (input: CreateSessionInput): Promise<string> => {
    if (!user?.id || !currentUser) throw new Error('Not logged in');
    const id = Crypto.randomUUID();
    const { error } = await supabase.from('sessions').insert({
      id,
      host_id: user.id,
      tag: input.tag,
      intent: input.intent,
      location: input.location,
      time: input.time,
      duration: input.duration,
      spots_total: input.spotsTotal,
      spots_taken: 0,
      host: currentUser.name,
      host_initials: currentUser.initials,
      host_color: currentUser.color,
    });
    if (error) throw error;
    await fetchSessions();
    return id;
  };

  const deleteSession = async (sessionId: string) => {
    if (!user?.id) throw new Error('Not logged in');
    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', sessionId)
      .eq('host_id', user.id);
    if (error) throw error;
    await fetchSessions();
  };

  const updateMyProfile = async (updates: Partial<Omit<CurrentUser, 'id' | 'initials' | 'color' | 'avatarUrl'>>) => {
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
    }, { onConflict: 'id' });
    if (error) throw error;
    await refreshProfile();
    await fetchSessions();
  };

  const updateAvatar = async (localUri: string) => {
    if (!user?.id) throw new Error('Not logged in');

    const response = await fetch(localUri);
    const blob = await response.blob();
    const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, blob, { upsert: true, contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}` });
    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', user.id);
    if (profileError) throw profileError;

    await refreshProfile();
    await fetchSessions();
  };

  return (
    <SessionContext.Provider value={{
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
    }}>
      {children}
    </SessionContext.Provider>
  );
}
