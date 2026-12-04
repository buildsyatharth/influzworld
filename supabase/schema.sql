-- supabase/schema.sql — Phase 2 (Aaradhy owns this).
-- Apply via Supabase Migration UI or CLI once the project is provisioned.
-- Until then, src/data/creators.ts is the in-memory stand-in.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  role text not null check (role in ('creator','brand','editor')),
  handle text unique not null,
  display_name text not null,
  bio text,
  avatar_url text,
  location text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  handle text unique not null,
  display_name text not null,
  bio text,
  avatar_url text,
  rate_usd integer,
  categories text[] default '{}',
  location text,
  is_available boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  creator_id uuid references public.creator_profiles(id) on delete set null,
  title text not null,
  brief text not null,
  budget_usd integer not null,
  status text not null default 'open' check (status in ('open','matched','in_progress','completed','cancelled')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- TODO(Aaradhy): enable RLS + add policies once Supabase is wired:
-- alter table public.creator_profiles enable row level security;
-- create policy ... on public.creator_profiles for select using (true);