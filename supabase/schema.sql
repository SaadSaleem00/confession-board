-- Confession Board database setup.
-- Paste this into the Supabase SQL Editor and run it. Safe to run more than once.
--
-- Only the Next.js server (using the Secret key) can touch these tables. Row
-- Level Security is on with no public policies, which keeps post authors
-- private and stops anyone skipping moderation or rate limits by calling the
-- database directly with the publishable key.

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null unique check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  bio        text not null default '' check (char_length(bio) <= 200),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.confessions (
  id                 uuid primary key default gen_random_uuid(),
  content            text not null check (char_length(content) between 1 and 500),
  anonymous_username text not null,
  category           text check (category in ('Relationships', 'Work', 'School', 'Life', 'Funny')),
  mood               text check (mood in ('happy', 'sad', 'angry', 'funny', 'neutral')),
  -- Author, used only for delete permission. Null for logged-out posts.
  -- Never send this to clients: it would reveal who wrote an anonymous post.
  user_id            uuid references auth.users (id) on delete set null,
  created_at         timestamptz not null default now()
);

-- Which pen the author picked. Only changes how the note looks.
alter table public.confessions
  add column if not exists pen text not null default 'biro'
  check (pen in ('biro', 'marker', 'lipstick', 'pencil'));

-- The wall is read in pages, newest first. These indexes let Postgres jump
-- straight to any page, however many confessions there are.
drop index if exists public.confessions_created_at_idx;
create index if not exists confessions_page_idx
  on public.confessions (created_at desc, id desc);
create index if not exists confessions_category_page_idx
  on public.confessions (category, created_at desc, id desc);
create index if not exists confessions_user_id_idx on public.confessions (user_id);

create table if not exists public.rate_limits (
  key      text primary key,
  hits     integer not null,
  reset_at timestamptz not null
);

create index if not exists rate_limits_reset_at_idx on public.rate_limits (reset_at);

alter table public.profiles enable row level security;
alter table public.confessions enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.profiles, public.confessions, public.rate_limits from anon, authenticated;
grant select, insert, update, delete
  on public.profiles, public.confessions, public.rate_limits
  to service_role;

-- Every new account gets a random username. It is never taken from the GitHub
-- or Google name, because that would put a real name on a public profile.
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'user_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_profile_for_new_user() from public, anon, authenticated;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

-- Counts one hit and returns true while the caller is within the limit.
create or replace function public.check_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  current_hits integer;
begin
  delete from public.rate_limits where reset_at < now() - interval '1 day';

  insert into public.rate_limits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set hits     = case when r.reset_at <= now() then 1 else r.hits + 1 end,
        reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
  returning hits into current_hits;

  return current_hits <= p_max;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- Avatar storage: public to read, written only by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-pictures',
  'profile-pictures',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;
