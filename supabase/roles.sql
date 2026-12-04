-- ============================================================
-- VELMONT SOCIETY — ROLE-BASED ACCESS CONTROL
-- Run once in the Supabase SQL Editor. Idempotent: uses
-- "if not exists" everywhere, so it never duplicates objects.
--
-- Roles: grandmaster (highest authority) | leadership | member
-- Rules enforced HERE on the server — the frontend only reflects them:
--   * New accounts are ALWAYS 'member'. Never admin by default.
--   * Users can never change their own role (RLS + trigger).
--   * Only a grandmaster may assign leadership/grandmaster roles.
-- ============================================================

-- ---------- PROFILES (1 row per auth user) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  membership_id text unique,
  rank text not null default 'aspirant'
    check (rank in ('aspirant', 'squire', 'knight', 'grandmaster')),
  role text not null default 'member'
    check (role in ('grandmaster', 'leadership', 'member')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- HELPERS (security definer avoids RLS recursion) ----------
create or replace function public.get_my_role ()
returns text language sql stable security definer set search_path = public as $$
  select coalesce ((select role from profiles where id = auth.uid ()), 'member');
$$;

create or replace function public.is_staff ()
returns boolean language sql stable security definer set search_path = public as $$
  select public.get_my_role () in ('grandmaster', 'leadership');
$$;

create or replace function public.is_grandmaster ()
returns boolean language sql stable security definer set search_path = public as $$
  select public.get_my_role () = 'grandmaster';
$$;

-- ---------- AUTO-CREATE PROFILE ON SIGNUP (role is ALWAYS 'member') ----------
create or replace function public.handle_new_user ()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, membership_id, role)
  values (
    new.id,
    coalesce (nullif (new.raw_user_meta_data->>'full_name', ''), ''),
    nullif (new.raw_user_meta_data->>'membership_id', ''),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- ---------- PRIVILEGE-ESCALATION GUARD ----------
-- Blocks any update that would change role/rank unless the actor is a
-- grandmaster (e.g. from the SQL editor or a future admin API).
create or replace function public.protect_profile_columns ()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile identity cannot be changed';
  end if;
  if new.role is distinct from old.role and not public.is_grandmaster () then
    raise exception 'insufficient authority to change role';
  end if;
  if new.rank is distinct from old.rank and not public.is_staff () then
    raise exception 'insufficient authority to change rank';
  end if;
  new.updated_at := now ();
  return new;
end $$;

drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns ();

-- ---------- ROW LEVEL SECURITY ----------
alter table public.profiles enable row level security;

drop policy if exists "read own or staff read all" on public.profiles;
create policy "read own or staff read all"
  on public.profiles for select
  using (id = auth.uid () or public.is_staff ());

drop policy if exists "update own without escalation" on public.profiles;
create policy "update own without escalation"
  on public.profiles for update
  using (id = auth.uid () or public.is_grandmaster ())
  with check (
    -- an ordinary update must not carry a new role value
    (id = auth.uid () and role = public.get_my_role ()) or public.is_grandmaster ()
  );

-- No INSERT/DELETE policies for clients: profiles are created by the
-- signup trigger and removed only by account deletion (service role).

-- ---------- FORM SUBMISSIONS (existing table — registration & enquiries) ----------
alter table if exists public.form_submissions enable row level security;

-- Public forms (registration) may write; only staff may read the inbox.
drop policy if exists "anyone may submit" on public.form_submissions;
create policy "anyone may submit"
  on public.form_submissions for insert
  to anon, authenticated
  with check (true);

drop policy if exists "staff read submissions" on public.form_submissions;
create policy "staff read submissions"
  on public.form_submissions for select
  using (public.is_staff ());

-- Duplicate-submission protection at the database level: the same name and
-- message can only be filed once. (Client-side double-submit guard is in the
-- form itself; this is the enforcement that cannot be bypassed.)
create unique index if not exists form_submissions_no_duplicates
  on public.form_submissions (lower (name), message);

-- ============================================================
-- When additional Society tables are added later (attendance,
-- payments, ballots, announcements), apply the same pattern:
--   alter table ... enable row level security;
--   create policy "..." using (public.is_staff ())      -- staff manage
--   create policy "..." using (id = auth.uid ())        -- members read own
-- Never rely on frontend visibility for authorization.
-- ============================================================
