# Velmont Society — Backend Integration Guide

## Status (verified live)

| Area | State |
|---|---|
| Supabase project | `https://vasvdcycpficjtwbzyao.supabase.co` |
| Frontend `.env` | `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (publishable key) — git-ignored |
| Email/password auth | Live — sign-up sends confirmation email; sign-in enforced |
| Google sign-in | Live — authorize endpoint returns 302 to Google; add your site URL to Auth → Redirect URLs |
| `form_submissions` | Exists (RLS protected) |
| **Database schema** | Core tables (`profiles`, `meetings`, `attendance`) and `daily_attendance` are present in the project. `supabase/schema.sql` is retained for reference only — do not re-run it over the configured schema. |

## The one required step

1. Supabase Dashboard → **SQL Editor → New query**
2. Paste the entire contents of **`supabase/schema.sql`** → Run
   (It is safe to run more than once; it backfills profiles for existing accounts
   and includes the `submit_membership_application` RPC and all RLS policies.)
3. Create/promote your own Grandmaster:

   ```sql
   -- sign up first (Register page or Auth → Add user), then:
   update public.profiles set role = 'grandmaster'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

4. In the app: **Admin → Settings → RUN CHECKS** — every item should turn green.

## Architecture

- `src/lib/supabase.ts` — the only Supabase client (publishable key, public by design)
- `src/lib/auth.tsx` — session, profile, role, register/login/logout/Google; all loading
  states are bounded and always resolve
- `src/lib/api/supabase.ts` — data-access seam + `checkBackend()` health probes
- `supabase/schema.sql` — tables, roles, RLS, audit triggers, backfills, RPC

## Role model (server-enforced)

`member` (default) · `leadership` · `grandmaster`

- Every new account is `member`; no default admin.
- Role changes: Grandmaster only (trigger + policy).
- Leadership: management features, cannot assign roles.
- Members: own dashboard and records only.
- Route guards handle UX; PostgreSQL RLS is the real enforcement.

## Test accounts created during verification

- `velocity.probe.0901@gmail.com`
- `velmont.flow.1796403128@gmail.com`

Delete them from **Authentication → Users** when convenient.

## Daily attendance (connected)

- Frontend: `src/lib/dailyAttendance.ts`, `src/components/DailyCheckIn.tsx`,
  `src/pages/DailyAttendance.tsx`, `src/pages/DailyVerify.tsx`, member dashboard
  card, and `/daily-attendance` + `/admin/daily-attendance` routes.
- Live table: `public.daily_attendance` with `member_id`, `attendance_date`,
  `status`, `checked_in_at` (no `id`). The trigger fills date/timestamp;
  the frontend inserts only `{ member_id, status: "present" }`.
- Verified live: member check-in, trigger-generated Pakistan date/timestamp,
  duplicate protection, RLS isolation, personal history, and role-escalation
  protection (10/10 tests). Officer positive path is ready and can be exercised
  from `/admin/daily-attendance/verify` with an officer session.
- No migration is pending; the table is already configured.

## Production email-confirmation redirect

`signUp` now sets `emailRedirectTo` to `https://velmot-society-01.vercel.app/`.
Set the Supabase **Site URL** and **Redirect URLs** to the production Vercel
address (see `AUTH_REDIRECTS.md`). The router handles Supabase's
`#access_token=…&type=signup` callback hash via `/auth/redirect`, so users land
in the app after confirming.

When email confirmation is pending, `signUp` returns no session. The frontend
submits `p_member_id = null` to `submit_membership_application`, skips
authenticated profile loading, and shows a “Confirm your email” panel. After
the user confirms and signs in, the normal session flow applies.
