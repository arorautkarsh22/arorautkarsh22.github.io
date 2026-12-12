-- ==========================================================
-- GitHub Profile Portfolio Schema (shared Supabase project)
-- Run this once in the Supabase SQL Editor for the same
-- project used by Portfolio. It does NOT modify any existing
-- Portfolio tables.
-- ==========================================================

create table if not exists public.gh_profile_config (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.gh_profile_config enable row level security;

drop policy if exists "Public can read gh_profile_config" on public.gh_profile_config;
create policy "Public can read gh_profile_config"
on public.gh_profile_config for select
using (true);

drop policy if exists "Authenticated users can insert gh_profile_config" on public.gh_profile_config;
create policy "Authenticated users can insert gh_profile_config"
on public.gh_profile_config for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update gh_profile_config" on public.gh_profile_config;
create policy "Authenticated users can update gh_profile_config"
on public.gh_profile_config for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete gh_profile_config" on public.gh_profile_config;
create policy "Authenticated users can delete gh_profile_config"
on public.gh_profile_config for delete
to authenticated
using (true);

-- Note: Gallery uploads reuse the existing public storage bucket
-- 'portfolio-media' under the 'gh-profile/' folder prefix.
-- Existing RLS policies on 'portfolio-media' already allow public read
-- and authenticated insert/delete.
