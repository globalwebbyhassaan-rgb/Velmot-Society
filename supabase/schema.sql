-- ============================================================
-- VELMONT SOCIETY — Supabase schema (v2 · role-based)
-- Run ONCE in the Supabase SQL Editor.
-- Three roles only: member (ordinary) · leadership · grandmaster
-- Authorization is enforced HERE (Row Level Security), never in the UI.
-- The publishable/anon key is public; the service_role key is never in the app.
-- ============================================================

-- ---------- ENUMS ----------
create type public.rank as enum ('aspirant', 'squire', 'knight', 'grandmaster');
create type public.member_status as enum ('active', 'under_review', 'leave_of_absence', 'suspended', 'resigned', 'expelled');
create type public.app_status as enum ('received', 'under_examination', 'further_enquiries', 'awaiting_ballot', 'admitted', 'declined');
create type public.att_status as enum ('present', 'apologies', 'absent');
create type public.invoice_status as enum ('draft', 'outstanding', 'paid', 'overdue', 'void');
create type public.ticket_status as enum ('open', 'awaiting_reply', 'resolved', 'closed');
-- THE THREE SOCIETY ROLES
create type public.profile_role as enum ('member', 'leadership', 'grandmaster');

-- ---------- PROFILES (1:1 with auth.users) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  membership_id text unique,                 -- 'VLM-####-####', issued by the Registrar only
  rank public.rank not null default 'aspirant',
  status public.member_status not null default 'under_review',
  role public.profile_role not null default 'member',
  joined_at date,
  proposer_id uuid references public.profiles (id),
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every new auth user automatically gets a profile. Role defaults to 'member'
-- — nobody is ever an administrator by default.
create or replace function public.handle_new_user ()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- A member can never change their own role, rank, status or membership_id.
-- Any client UPDATE keeps the stored values for those columns.
create or replace function public.protect_membership_columns ()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Only a Grandmaster may change roles.
  if public.is_grandmaster() then
    return new;
  end if;
  new.role := old.role;
  -- Leadership may edit rank/status, but never grant roles.
  if public.is_leadership() then
    return new;
  end if;
  -- Ordinary members may only edit their contact details.
  new.rank          := old.rank;
  new.status        := old.status;
  new.membership_id := old.membership_id;
  new.proposer_id   := old.proposer_id;
  new.joined_at     := old.joined_at;
  return new;
end $$;

-- ---------- APPLICATIONS (one per email — duplicates impossible) ----------
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.profiles (id) on delete set null, -- the registering account
  candidate_name text not null,
  email text not null unique,                 -- <- prevents duplicate submissions
  phone text, residence text, profession text,
  proposer_name text, seconder_name text,
  statement text not null,
  status public.app_status not null default 'received',
  examiner_note text,
  created_at timestamptz not null default now()
);

-- ---------- ELEVATIONS ----------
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
  kind text not null,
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
  id text primary key,
  member_id uuid not null references public.profiles (id),
  description text not null,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'GBP',
  status public.invoice_status not null default 'outstanding',
  stripe_session_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- CONTENT ----------
create table public.announcements (
  id bigint generated always as identity primary key,
  title text not null, category text not null, body text not null,
  pinned boolean not null default false, published boolean not null default false,
  author_id uuid references auth.users (id),
  created_at timestamptz not null default now()
);
create table public.proposals (
  id bigint generated always as identity primary key,
  title text not null, motion text not null,
  eligible_roles public.profile_role[] not null default '{member,leadership,grandmaster}',
  opens_at timestamptz, closes_at timestamptz, certified boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.votes (
  proposal_id bigint not null references public.proposals (id) on delete cascade,
  member_id uuid not null references auth.users (id) on delete cascade,
  choice text not null check (choice in ('In Favour', 'Against', 'Abstain')),
  created_at timestamptz not null default now(),
  primary key (proposal_id, member_id)
);
create table public.support_tickets (
  id text primary key,
  member_id uuid not null references auth.users (id),
  subject text not null, category text not null,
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
  recipient_name text not null, distinction text not null, citation text not null,
  year int, ratified boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.notifications (
  id bigint generated always as identity primary key,
  member_id uuid not null references auth.users (id) on delete cascade,
  kind text not null, title text not null, body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.gallery_items (
  id bigint generated always as identity primary key,
  storage_path text not null, title text not null, caption text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.site_content (
  key text primary key, value text not null,
  updated_by uuid references auth.users (id),
  updated_at timestamptz not null default now()
);

-- Public contact form inbox (kept from v1; registration uses membership_applications)
create table if not exists public.form_submissions (
  id bigint generated always as identity primary key,
  name text not null, message text not null,
  created_at timestamptz not null default now()
);

-- ---------- AUDIT LOG (append-only) ----------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id),
  action text not null, area text not null, detail jsonb,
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

-- ============================================================
-- APPLICATION SUBMISSION (works even while email confirmation
-- is pending, when the browser has no authenticated session).
-- Tightly scoped: callers may only ever create a 'received' row.
-- ============================================================
create or replace function public.submit_membership_application (
  p_member_id uuid,
  p_candidate_name text,
  p_email text,
  p_phone text,
  p_residence text,
  p_profession text,
  p_proposer_name text,
  p_seconder_name text,
  p_statement text
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if length(trim(coalesce(p_email, ''))) < 5 or position('@' in p_email) = 0 then
    raise exception 'INVALID_EMAIL';
  end if;
  if length(trim(coalesce(p_candidate_name, ''))) < 3 then
    raise exception 'INVALID_NAME';
  end if;
  if length(trim(coalesce(p_statement, ''))) < 40 then
    raise exception 'STATEMENT_TOO_SHORT';
  end if;

  insert into public.membership_applications (
    member_id, candidate_name, email, phone, residence, profession,
    proposer_name, seconder_name, statement, status
  ) values (
    case when exists (select 1 from auth.users u where u.id = p_member_id) then p_member_id else null end,
    trim(p_candidate_name), lower(trim(p_email)), p_phone, p_residence, p_profession,
    p_proposer_name, p_seconder_name, trim(p_statement), 'received'
  ) returning id into v_id;
  return v_id;
exception when unique_violation then
  raise exception 'DUPLICATE_APPLICATION';
end $$;

revoke all on function public.submit_membership_application (uuid, text, text, text, text, text, text, text, text) from public;
grant execute on function public.submit_membership_application (uuid, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ============================================================
-- AUTHORIZATION HELPERS
-- ============================================================
create or replace function public.is_grandmaster ()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'grandmaster');
$$;
create or replace function public.is_leadership ()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'leadership');
$$;
create or replace function public.is_officer ()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_grandmaster() or public.is_leadership();
$$;
create or replace function public.is_self (target uuid)
returns boolean language sql stable as $$ select target = auth.uid(); $$;

-- The column-protection trigger must exist AFTER the helper functions.
drop trigger if exists protect_membership on public.profiles;
create trigger protect_membership before update on public.profiles
  for each row execute function public.protect_membership_columns ();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles                enable row level security;
alter table public.membership_applications enable row level security;
alter table public.promotions              enable row level security;
alter table public.meetings                enable row level security;
alter table public.attendance              enable row level security;
alter table public.invoices                enable row level security;
alter table public.announcements           enable row level security;
alter table public.proposals               enable row level security;
alter table public.votes                   enable row level security;
alter table public.support_tickets         enable row level security;
alter table public.ticket_messages         enable row level security;
alter table public.honours                 enable row level security;
alter table public.notifications           enable row level security;
alter table public.gallery_items           enable row level security;
alter table public.site_content            enable row level security;
alter table public.audit_log               enable row level security;
alter table public.form_submissions        enable row level security;

-- PROFILES: members read/edit only their own; officers read the roll.
create policy "read own profile"        on profiles for select using (is_self (id) or public.is_officer ());
create policy "insert own profile"      on profiles for insert with check (is_self (id));
create policy "update own contact"      on profiles for update using (is_self (id)) with check (is_self (id));
create policy "officers read roll"      on profiles for select using (public.is_officer ());
create policy "grandmasters manage roll" on profiles for all using (public.is_grandmaster ());

-- APPLICATIONS: members create their own (unique email blocks duplicates);
-- only officers read/decide.
create policy "member creates application" on membership_applications
  for insert with check (auth.uid() is not null);
create policy "member reads own application" on membership_applications
  for select using (email = (select auth.jwt() ->> 'email') or public.is_officer ());
create policy "officers manage applications" on membership_applications
  for all using (public.is_officer ());

-- PROMOTIONS / MEETINGS / ATTENDANCE
create policy "read own promotions"   on promotions for select using (is_self (member_id) or public.is_officer ());
create policy "officers insert promotions" on promotions for insert with check (public.is_officer ());
create policy "members read meetings" on meetings for select using (auth.role() = 'authenticated');
create policy "officers manage meetings" on meetings for all using (public.is_officer ());
create policy "read own attendance"   on attendance for select using (is_self (member_id) or public.is_officer ());
create policy "officers mark attendance" on attendance for all using (public.is_officer ());

-- INVOICES: own rows only; written by the payment webhook (service role).
create policy "read own invoices" on invoices for select using (is_self (member_id) or public.is_officer ());

-- ANNOUNCEMENTS: published to all signed-in members; officers manage.
create policy "read published announcements" on announcements for select using (published or public.is_officer ());
create policy "officers manage announcements" on announcements for all using (public.is_officer ());

-- PROPOSALS / VOTES
create policy "members read proposals" on proposals for select using (auth.role() = 'authenticated');
create policy "officers manage proposals" on proposals for all using (public.is_officer ());
create policy "member casts one vote" on votes for insert with check (is_self (member_id));
create policy "member sees own vote"   on votes for select using (is_self (member_id) or public.is_officer ());

-- SUPPORT
create policy "members manage own tickets" on support_tickets
  for select using (is_self (member_id) or public.is_officer ());
create policy "members open tickets" on support_tickets for insert with check (is_self (member_id));
create policy "officers manage tickets" on support_tickets for all using (public.is_officer ());
create policy "ticket visibility" on ticket_messages for select using (
  exists (select 1 from support_tickets t where t.id = ticket_id and (is_self (t.member_id) or public.is_officer ()))
  or public.is_officer ());
create policy "participants write messages" on ticket_messages for insert with check (auth.uid() is not null);

-- HONOURS / GALLERY / SITE CONTENT
create policy "public read ratified honours" on honours for select using (ratified);
create policy "officers manage honours" on honours for all using (public.is_grandmaster ());
create policy "public read published gallery" on gallery_items for select using (published or public.is_officer ());
create policy "officers manage gallery" on gallery_items for all using (public.is_officer ());
create policy "public read site content" on site_content for select using (true);
create policy "officers manage site content" on site_content for all using (public.is_officer ());

-- NOTIFICATIONS
create policy "own notifications" on notifications for select using (is_self (member_id));
create policy "mark own notifications" on notifications for update using (is_self (member_id));

-- AUDIT + CONTACT INBOX: officers only, insert-only for clients.
create policy "officers read audit" on audit_log for select using (public.is_grandmaster ());
create policy "authenticated submit contact" on form_submissions for insert with check (auth.uid() is not null);

-- ============================================================
-- STORAGE (Dashboard → Storage)
--   bucket "card-photos" (private): members write only their own file:
--     (bucket_id = 'card-photos') and (storage.foldername(name))[1] = auth.uid()::text
--   bucket "gallery" (public reads of published objects).
-- ============================================================

-- ============================================================
-- BACKFILL profiles for accounts created BEFORE the trigger existed.
-- Safe to run repeatedly.
-- ============================================================
insert into public.profiles (id, full_name)
select u.id, coalesce(u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1))
from auth.users u
on conflict (id) do nothing;

-- ============================================================
-- FIRST GRANDMASTER — after you create your own auth user:
--   update public.profiles set role = 'grandmaster'
--   where id = '<your-auth-uuid>';
-- Leadership accounts are promoted by a Grandmaster from the Admin console.
-- ============================================================
