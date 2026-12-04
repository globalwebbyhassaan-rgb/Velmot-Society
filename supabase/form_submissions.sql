-- ============================================================
-- VELMONT SOCIETY — contact form table
-- Run once in the Supabase SQL Editor. Matches the frontend
-- insert in src/lib/api/supabase.ts (apiForms.submitContact).
-- ============================================================

create table if not exists public.form_submissions (
  id bigint generated always as identity primary key,
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.form_submissions enable row level security;

-- Signed-in users may submit; they cannot read back the inbox.
create policy "authenticated users may submit"
  on public.form_submissions
  for insert
  to authenticated
  with check (true);

-- No SELECT/UPDATE/DELETE policies for clients: the submissions inbox is
-- visible only in the Supabase dashboard (service role). Add an admin
-- read policy here later if the admin console should list submissions:
--
-- create policy "admins read submissions"
--   on public.form_submissions for select
--   using (public.is_admin ());
