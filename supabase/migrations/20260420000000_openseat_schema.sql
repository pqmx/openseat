-- openseat schema: tables match Session/Attendee/USER types in constants/data.ts exactly

-- Add openseat columns to existing profiles table (non-destructive, swipes columns untouched)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS initials text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS color    text NOT NULL DEFAULT 'blue',
  ADD COLUMN IF NOT EXISTS interests text[] NOT NULL DEFAULT '{}';

-- sessions: mirrors Session type in constants/data.ts
CREATE TABLE IF NOT EXISTS public.sessions (
  id           uuid    DEFAULT gen_random_uuid() PRIMARY KEY,
  tag          text    NOT NULL DEFAULT '',
  intent       text    NOT NULL DEFAULT '',
  location     text    NOT NULL DEFAULT '',
  time         text    NOT NULL DEFAULT '',        -- "12:00 PM" stored as string
  duration     text    NOT NULL DEFAULT '',        -- "45 min" stored as string
  spots_total  integer NOT NULL DEFAULT 4,
  spots_taken  integer NOT NULL DEFAULT 0,
  host         text    NOT NULL DEFAULT '',   
  host_initials text   NOT NULL DEFAULT '',
  host_color   text    NOT NULL DEFAULT 'blue',
  host_id      uuid    REFERENCES auth.users(id),
  created_at   timestamptz DEFAULT now()
);

-- attendees: mirrors Attendee type in constants/data.ts
CREATE TABLE IF NOT EXISTS public.attendees (
  id         uuid    DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id uuid    REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id    uuid    REFERENCES auth.users(id),
  initials   text    NOT NULL DEFAULT '',
  color      text    NOT NULL DEFAULT 'blue',
  name       text    NOT NULL DEFAULT '',
  year       text    NOT NULL DEFAULT '',
  major      text    NOT NULL DEFAULT '',
  interests  text[]  NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE(session_id, user_id)
);

-- Keep spots_taken in sync automatically
CREATE OR REPLACE FUNCTION public.update_spots_taken()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.sessions SET spots_taken = spots_taken + 1 WHERE id = NEW.session_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.sessions SET spots_taken = spots_taken - 1 WHERE id = OLD.session_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_attendee_change ON public.attendees;
CREATE TRIGGER on_attendee_change
  AFTER INSERT OR DELETE ON public.attendees
  FOR EACH ROW EXECUTE FUNCTION public.update_spots_taken();

-- RLS
ALTER TABLE public.sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sessions_select_all"   ON public.sessions;
DROP POLICY IF EXISTS "sessions_insert_auth"  ON public.sessions;
DROP POLICY IF EXISTS "sessions_delete_own"   ON public.sessions;

CREATE POLICY "sessions_select_all"  ON public.sessions FOR SELECT USING (true);
CREATE POLICY "sessions_insert_auth" ON public.sessions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "sessions_delete_own"  ON public.sessions FOR DELETE USING (auth.uid() = host_id);

DROP POLICY IF EXISTS "attendees_select_all"  ON public.attendees;
DROP POLICY IF EXISTS "attendees_insert_auth" ON public.attendees;
DROP POLICY IF EXISTS "attendees_delete_own"  ON public.attendees;

CREATE POLICY "attendees_select_all"  ON public.attendees FOR SELECT USING (true);
CREATE POLICY "attendees_insert_auth" ON public.attendees FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "attendees_delete_own"  ON public.attendees FOR DELETE USING (auth.uid() = user_id);

-- Update signup trigger to populate initials + color
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  _name     text;
  _initials text;
BEGIN
  _name     := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1)
  );
  _initials := UPPER(
    LEFT(split_part(_name, ' ', 1), 1) ||
    LEFT(split_part(_name, ' ', 2), 1)
  );
  INSERT INTO public.profiles (id, name, initials, color)
  VALUES (NEW.id, _name, _initials, 'blue')
  ON CONFLICT (id) DO UPDATE SET
    initials = CASE WHEN profiles.initials = '' THEN EXCLUDED.initials ELSE profiles.initials END,
    color    = CASE WHEN profiles.color    = '' THEN EXCLUDED.color    ELSE profiles.color    END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
