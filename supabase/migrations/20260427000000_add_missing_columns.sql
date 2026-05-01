-- Fix schema drift: add columns that the app code references but migrations never created

-- ============================================================
-- sessions: rename "time" → "start_time", add location fields
-- ============================================================
ALTER TABLE public.sessions RENAME COLUMN time TO start_time;

ALTER TABLE public.sessions
  ADD COLUMN IF NOT EXISTS location_address text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS latitude         double precision NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS longitude        double precision NOT NULL DEFAULT 0;

-- ============================================================
-- profiles: add all missing columns used by updateMyProfile
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url      text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS vibe            text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS music           text[]  NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS fun_fact        text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS hometown        text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS orgs            text[]  NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS favorite_food   text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS spotify_url     text    NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS preferred_maps  text    NOT NULL DEFAULT '';

-- ============================================================
-- UPDATE RLS policies (only SELECT/INSERT/DELETE existed before)
-- ============================================================

-- sessions: host can update their own sessions
DROP POLICY IF EXISTS "sessions_update_own" ON public.sessions;
CREATE POLICY "sessions_update_own" ON public.sessions
  FOR UPDATE USING (auth.uid() = host_id);

-- profiles: users can update their own profile
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own"  ON public.profiles;

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
