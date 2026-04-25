-- Performance indexes for common query patterns, RLS policies, and JOIN paths

-- sessions: ORDER BY created_at in fetchSessions
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON public.sessions (created_at);

-- sessions: RLS delete policy + app filter on host_id
CREATE INDEX IF NOT EXISTS idx_sessions_host_id ON public.sessions (host_id);

-- attendees: FK join from sessions → attendees, cascade deletes
CREATE INDEX IF NOT EXISTS idx_attendees_session_id ON public.attendees (session_id);

-- attendees: RLS delete policy + app filter on user_id
CREATE INDEX IF NOT EXISTS idx_attendees_user_id ON public.attendees (user_id);
