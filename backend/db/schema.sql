-- Confession Board database setup.
-- Paste this into the Supabase SQL Editor and run it. Safe to run more than once.
--
-- Row Level Security is on with no public policies, so only the backend (using
-- the Secret key, which bypasses RLS) can touch these tables. This keeps
-- password hashes and post authors private, and stops anyone skipping the
-- backend's moderation and rate limits by writing to the database directly.

create table if not exists public.users (
  id                  uuid primary key default gen_random_uuid(),
  email               text not null unique,
  username            text not null unique,
  password_hash       text not null,
  bio                 text,
  profile_picture_url text,
  reset_token         text,
  reset_token_expires timestamptz,
  created_at          timestamptz not null default now()
);

create index if not exists users_reset_token_idx
  on public.users (reset_token)
  where reset_token is not null;

create table if not exists public.confessions (
  id                 uuid primary key default gen_random_uuid(),
  content            text not null check (char_length(content) <= 500),
  anonymous_username text not null,
  category           text check (category in ('Relationships', 'Work', 'School', 'Life', 'Funny')),
  mood               text check (mood in ('happy', 'sad', 'angry', 'funny', 'neutral')),
  -- Author, used only for delete permission. Null for logged-out posts.
  -- Never send this to clients: it would reveal who wrote an anonymous post.
  user_id            uuid references public.users (id) on delete set null,
  created_at         timestamptz not null default now()
);

create index if not exists confessions_created_at_idx
  on public.confessions (created_at desc);

create index if not exists confessions_user_id_idx
  on public.confessions (user_id);

alter table public.users enable row level security;
alter table public.confessions enable row level security;

-- Avatar storage: public to read, written only by the backend.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-pictures',
  'profile-pictures',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;
