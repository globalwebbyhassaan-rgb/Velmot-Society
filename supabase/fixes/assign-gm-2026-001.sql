-- ============================================================
-- ONE-TIME membership ID assignment — run once in the SQL Editor.
-- Replace YOUR_ACCOUNT_EMAIL with the email of the Grandmaster account.
-- This updates exactly one profile. It refuses to run if GM-2026-001 is
-- already assigned to a different member (unique constraint preserved).
-- ============================================================

update public.profiles p
set
  membership_id = 'GM-2026-001',
  updated_at = now()
from auth.users u
where p.id = u.id
  and lower(u.email) = lower('YOUR_ACCOUNT_EMAIL')
  and not exists (
    select 1
    from public.profiles other
    where other.membership_id = 'GM-2026-001'
      and other.id <> p.id
  );

-- Verify the assignment (should return one row):
select p.id, u.email, p.full_name, p.rank, p.membership_id, p.joined_at
from public.profiles p
join auth.users u on u.id = p.id
where p.membership_id = 'GM-2026-001';

-- Confirm the ID is unique across all members (should return 1):
select count(*) as gm_2026_001_count
from public.profiles
where membership_id = 'GM-2026-001';
