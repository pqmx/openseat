-- Automatically create a profiles row when a new user signs up via Supabase Auth.
-- This ensures every user has a profiles record from the moment they first log in,
-- preventing null-profile states throughout the app.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, year, major, interest, about, icebreaker)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''),
    '',
    '',
    '{}',
    '',
    ''
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Drop the trigger first in case this migration is re-run
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
