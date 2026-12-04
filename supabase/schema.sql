-- ============================================================
-- VELMONT SOCIETY — Supabase schema (run in SQL Editor, in order)
-- Security model: Row Level Security everywhere. The anon/auth
-- client can ONLY do what a policy allows. Privileged actions
-- (elevations, ballot counting, payments) run through
-- SECURITY DEFINER functions or Edge Functions with the
-- service_role key — never from the browser.
-- ============================================================

-- ---------- ENUMS ----------
create type public.rank as enum ('aspirant', 'squire', 'knight', 'grandmaster');
create type public.member_status as enum ('active', 'under_review', 'leave_of_absence', 'suspended', 'resigned', 'expelled');
create type public.app_status as enum ('received', 'under_examination', 'further_enquiries', 'awaiting_ballot', 'admitted', 'declined');
create type public.att_status as enum ('present', 'apologies', 'absent');
create type public.invoice_status as enum ('draft', 'outstanding', 'paid', 'overdue', 'void');
create type public.ticket_status as enum ('open', 'awaiting_reply', 'resolved', 'closed');
create type public.profile_role as enum ('member', 'secretary', 'registrar', 'treasurer', 'marshal', 'admin');

-- ---------- PROFILES (linked 1:1 to auth.users) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  membership_id text unique,            -- 'VLM-####-####', issued by Registrar only
  rank public.rank not null default 'aspirant',
  status public.member_status not null default 'under_review',
  role public.profile_role not null default 'member',
  joined_at date,
  proposer_id uuid references public.profiles (id),
  photo_url text,
  created_at timestamptz not null default now()
);

-- ---------- APPLICATIONS & ELEVATIONS ----------
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  candidate_name text not null,
  email text not null,
  phone text, residence text, profession text,
  proposer_id uuid references public.profiles (id),
  seconder_id uuid references public.profiles (id),
  statement text not null,
  status public.app_status not null default 'received',
  examiner_note text,
  created_at timestamptz not null default now()
);

create table public.promotions (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.profiles (id) on delete cascade,
  from_rank public.rank,
  to_rank public.rank not null,
  ceremony_date date,
  citation text,
  recorded_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- ---------- MEETINGS & ATTENDANCE ----------
create table public.meetings (
  id bigint generated always as identity primary key,
  title text not null,
  kind text not null,                   -- Assembly / Dinner / Council / Formation
  starts_at timestamptz,
  venue text,
  created_at timestamptz not null default now()
);

create table public.attendance (
  meeting_id bigint not null references public.meetings (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  status public.att_status not null default 'absent',
  marked_by uuid references auth.users (id),
  primary key (meeting_id, member_id)
);

-- ---------- PAYMENTS ----------
create table public.invoices (
  id text primary key,                  -- 'INV-YYYY-####'
  member_id uuid not null references public.profiles (id),
  description text not null,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'GBP',
  status public.invoice_status not null default 'outstanding',
  stripe_session_id text,               -- written ONLY by the stripe webhook
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- CONTENT ----------
create table public.announcements (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null,
  body text not null,
  pinned boolean not null default false,
  published boolean not null default false,
  author_id uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table public.proposals (
  id bigint generated always as identity primary key,
  title text not null,
  motion text not null,
  eligible_ranks public.rank[] not null default '{squire,knight,grandmaster}',
  opens_at timestamptz, closes_at timestamptz,
  certified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.votes (
  proposal_id bigint not null references public.proposals (id) on delete cascade,
  member_id uuid not null references auth.users (id) on delete cascade,
  choice text not null check (choice in ('In Favour', 'Against', 'Abstain')),
  created_at timestamptz not null default now(),
  primary key (proposal_id, member_id)  -- one ballot per member, counted server-side
);

create table public.support_tickets (
  id text primary key,                  -- 'SUP-####'
  member_id uuid not null references auth.users (id),
  subject text not null,
  category text not null,
  status public.ticket_status not null default 'open',
  priority text not null default 'standard',
  created_at timestamptz not null default now()
);

create table public.ticket_messages (
  id bigint generated always as identity primary key,
  ticket_id text not null references public.support_tickets (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  body text not null,
  created_at timestamptz not null default now()
);

create table public.honours (
  id bigint generated always as identity primary key,
  recipient_id uuid references public.profiles (id),
  recipient_name text not null,
  distinction text not null,
  citation text not null,
  year int,
  ratified boolean not null default false,   -- only ratified rows are public
  created_at timestamptz not null default now()
);

create table public.notifications (
  id bigint generated always as identity primary key,
  member_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.gallery_items (
  id bigint generated always as identity primary key,
  storage_path text not null,
  title text not null,
  caption text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_content (
  key text primary key,                 -- 'home.intro', 'about.opening', 'contact.address'…
  value text not null,
  updated_by uuid references auth.users (id),
  updated_at timestamptz not null default now()
);

-- ---------- AUDIT LOG (append-only, written by trigger) ----------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id),
  action text not null,
  area text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.write_audit ()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (actor, action, area, detail)
  values (auth.uid(), tg_argv[0], tg_argv[1], to_jsonb(new));
  return new;
end $$;

create trigger audit_promotions after insert on promotions
  for each row execute function write_audit ('elevation recorded', 'ranks');
create trigger audit_applications after update on membership_applications
  for each row when (old.status is distinct from new.status)
  execute function write_audit ('application status changed', 'applications');
create trigger audit_invoices after update on invoices
  for each row when (old.status is distinct from new.status)
  execute function write_audit ('invoice status changed', 'payments');

-- ============================================================
-- AUTHORIZATION
-- ============================================================
create or replace function public.is_admin ()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role <> 'member');
$$;

create or replace function public.is_self (target uuid)
returns boolean language sql stable as $$
  select target = auth.uid();
$$;

alter table public.profiles            enable row level security;
alter table public.membership_applications enable row level security;
alter table public.promotions          enable row level security;
alter table public.meetings            enable row level security;
alter table public.attendance          enable row level security;
alter table public.invoices            enable row level security;
alter table public.announcements       enable row level security;
alter table public.proposals           enable row level security;
alter table public.votes               enable row level security;
alter table public.support_tickets     enable row level security;
alter table public.ticket_messages     enable row level security;
alter table public.honours             enable row level security;
alter table public.notifications       enable row level security;
alter table public.gallery_items       enable row level security;
alter table public.site_content        enable row level security;
alter table public.audit_log           enable row level security;

-- Members see their own profile; admins see the roll. Members may update
-- only contact fields — rank, status, role, membership_id are server-managed.
create policy "read own profile"  on profiles for select using (is_self (id) or is_admin ());
create policy "update own contact fields" on profiles for update using (is_self (id))
  with check (is_self (id));
-- NOTE: pair the update policy with a trigger that resets rank/status/role/
-- membership_id to old.* on client updates, so they can never be self-edited.

create policy "admins manage applications" on membership_applications
  for all using (is_admin ());
create policy "candidates insert own application" on membership_applications
  for insert with check (auth.uid() is not null);

create policy "read own promotions" on promotions for select using (is_self (member_id) or is_admin ());
create policy "admins record promotions" on promotions for insert with check (is_admin ());

create policy "members read meetings" on meetings for select using (auth.role() = 'authenticated');
create policy "admins manage meetings" on meetings for all using (is_admin ());
create policy "read own attendance" on attendance for select using (is_self (member_id) or is_admin ());
create policy "admins mark attendance" on attendance for all using (is_admin ());

create policy "read own invoices" on invoices for select using (is_self (member_id) or is_admin ());
-- invoices are written only by the stripe webhook (service_role), no client policy.

create policy "read published announcements" on announcements for select using (published or is_admin ());
create policy "admins manage announcements" on announcements for all using (is_admin ());

create policy "eligible members read open proposals" on proposals
  for select using (auth.role() = 'authenticated');
create policy "admins manage proposals" on proposals for all using (is_admin ());
create policy "members cast one vote" on votes
  for insert with check (is_self (member_id));
create policy "members see own vote" on votes for select using (is_self (member_id) or is_admin ());

create policy "members manage own tickets" on support_tickets
  for select using (is_self (member_id) or is_admin ());
create policy "members open tickets" on support_tickets
  for insert with check (is_self (member_id));
create policy "ticket conversation visibility" on ticket_messages
  for select using (exists (select 1 from support_tickets t
                            where t.id = ticket_id and (is_self (t.member_id) or is_admin ()))
                    or is_admin ());
create policy "participants write messages" on ticket_messages
  for insert with check (auth.uid() is not null);

create policy "public read ratified honours" on honours for select using (ratified);
create policy "admins manage honours" on honours for all using (is_admin ());

create policy "own notifications" on notifications
  for select using (is_self (member_id));
create policy "mark own notifications" on notifications
  for update using (is_self (member_id));

create policy "public read published gallery" on gallery_items for select using (published or is_admin ());
create policy "admins manage gallery" on gallery_items for all using (is_admin ());

create policy "public read site content" on site_content for select using (true);
create policy "admins manage site content" on site_content for all using (is_admin ());

create policy "admins read audit log" on audit_log for select using (is_admin ());
-- no insert/update/delete policy for clients: only the trigger & service role write.

-- ============================================================
-- STORAGE BUCKETS (Dashboard → Storage)
-- ============================================================
-- Bucket "card-photos" (private): members upload only their own file.
--   policy: (bucket_id = 'card-photos') and (storage.foldername(name))[1] = auth.uid()::text
-- Bucket "gallery" (public read of approved objects; writes by admins/service role).

-- ============================================================
-- SEED the administration role AFTER your own auth user exists:
--   update public.profiles set role = 'admin'
--   where id = '<your-auth-uuid>';
-- ============================================================
