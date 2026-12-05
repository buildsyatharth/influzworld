-- InfluZWorld Phase 2 PostgreSQL Schema (Supabase)
-- Owner: Aaradhy (Backend & Data)

create extension if not exists "pgcrypto";

create table if not exists public.assignments (
  id text primary key,
  campaign_title text not null,
  brand_name text not null,
  creator_handle text not null,
  editor_handle text not null,
  city text not null,
  language text not null,
  budget_inr integer not null check (budget_inr > 0),
  stage text not null check (
    stage in (
      'FUNDED_IN_ESCROW',
      'RAW_UPLOADED',
      'EDITING_IN_PROGRESS',
      'IN_REVIEW',
      'REVISION_REQUESTED',
      'APPROVED_RELEASED'
    )
  ),
  video_version text not null default 'V1' check (video_version in ('V1', 'V2', 'final')),
  sla_deadline timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_assignments_stage on public.assignments (stage);
create index if not exists idx_assignments_creator on public.assignments (creator_handle);
create index if not exists idx_assignments_editor on public.assignments (editor_handle);

create table if not exists public.assignment_reviews (
  id text primary key,
  assignment_id text not null references public.assignments(id) on delete cascade,
  timestamp_sec integer not null check (timestamp_sec >= 0),
  author_role text not null check (author_role in ('BRAND', 'CREATOR', 'EDITOR')),
  comment text not null check (char_length(comment) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_assignment_reviews_assignment_id
  on public.assignment_reviews (assignment_id, timestamp_sec asc);

create table if not exists public.escrow_ledger (
  assignment_id text primary key references public.assignments(id) on delete cascade,
  status text not null check (status in ('LOCKED', 'RELEASED')),
  total_budget_inr integer not null check (total_budget_inr > 0),
  creator_payout_inr integer not null check (creator_payout_inr >= 0),
  editor_payout_inr integer not null check (editor_payout_inr >= 0),
  platform_fee_inr integer not null check (platform_fee_inr >= 0),
  released_at timestamptz null,
  updated_at timestamptz not null default now(),
  constraint chk_escrow_total_matches
    check (creator_payout_inr + editor_payout_inr + platform_fee_inr = total_budget_inr)
);

-- Seed data matching src/data/assignments.ts (IST / INR)
insert into public.assignments (
  id, campaign_title, brand_name, creator_handle, editor_handle,
  city, language, budget_inr, stage, video_version, sla_deadline
)
values
  (
    'asgn_indore_001',
    'Monsoon Skincare Reel Series',
    'VanaBotanics Naturals',
    '@ananya.indore',
    '@rohan.cuts',
    'Indore',
    'Hindi + Hinglish',
    15000,
    'EDITING_IN_PROGRESS',
    'V1',
    '2026-12-07 19:30:00+05:30'
  ),
  (
    'asgn_blr_002',
    'Desk Setup Ergonomics Launch',
    'KoraWork Studio',
    '@vikram.techblr',
    '@meera.frames',
    'Bengaluru',
    'English + Hinglish',
    25000,
    'IN_REVIEW',
    'V2',
    '2026-12-06 16:00:00+05:30'
  )
on conflict (id) do nothing;

insert into public.escrow_ledger (
  assignment_id, status, total_budget_inr, creator_payout_inr, editor_payout_inr, platform_fee_inr
)
values
  ('asgn_indore_001', 'LOCKED', 15000, 9000, 3000, 3000),
  ('asgn_blr_002', 'LOCKED', 25000, 15000, 5000, 5000)
on conflict (assignment_id) do nothing;
