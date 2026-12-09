# Daily Attendance — Backend Integration

## Live table (already created and configured)

`public.daily_attendance`

| Column | Type | Source |
|---|---|---|
| `member_id` | uuid | Authenticated user id (`auth.uid()`), supplied by the frontend |
| `attendance_date` | date | **Database trigger** (Pakistan-local date) |
| `status` | text | Frontend sends `"present"` |
| `checked_in_at` | timestamptz | **Database trigger** |

There is **no `id` column**. The frontend never inserts `attendance_date` or
`checked_in_at`; it inserts only `{ member_id, status: "present" }`.

The trigger assigns `attendance_date` using the Pakistan timezone
(`2026-12-05` while UTC was still `2026-12-04` during testing), and
`checked_in_at` as the actual timestamp. The frontend computes "today" in
`Asia/Karachi` for reads so the status matches the trigger.

## Frontend contract

`src/lib/dailyAttendance.ts` uses only:

- `from("daily_attendance").select("member_id,attendance_date,status,checked_in_at")`
- `insert({ member_id, status: "present" })`

No RPC, no service-role key, no RLS bypass.

## Live verification performed

Using a real confirmed member account (created through the public auth flow):

| Check | Result |
|---|---|
| Table and exact columns readable | PASS |
| Insert with only member_id + status | PASS — trigger populated date and timestamp |
| Duplicate same-day insert | PASS — rejected by unique constraint (`23505`) |
| Insert for another member | PASS — rejected by RLS (`42501`) |
| Member reading another member's row | PASS — empty result |
| Member reading all profiles | PASS — only own profile visible |
| Self role/rank escalation | PASS — trigger kept `member` / `aspirant` |
| Update/delete own daily row | PASS — 0 rows affected; record intact |
| Personal history | PASS |
| Backend readiness probe | PASS |
| Member Vitest suite (`tests/daily-attendance.live.test.ts`) | **10 / 10 passed** |

## What still needs an officer account

The **positive** leadership/Grandmaster path could not be exercised because no
officer credentials were available to this environment (email confirmation is
enabled, anonymous sign-ins are disabled, and roles cannot be self-assigned).
It is fully prepared:

- In the app: sign in as Grandmaster/Leadership → **Daily Register → Verify Backend**
  (`/admin/daily-attendance/verify`) — runs the officer checks in one click.
- Or with the test suite:

```bash
VITEST_OFFICER_EMAIL=... VITEST_OFFICER_PASSWORD=... \
npx vitest run tests/daily-attendance.live.test.ts
```

The officer checks load the daily register, join `profiles` for names and ranks,
verify totals/percentages, and detect duplicate member/date rows.

## Test data created (disclose & cleanup)

- Test member: `velmont1796411137@euploading.com` — id `5ac69de9-782f-404a-ace5-b4d7cc61eb1d`
- Daily row: `2026-12-05`, `present`, `2026-12-04T19:06:08Z`

Delete the test user from **Authentication → Users** when convenient;
the daily row can be removed by an officer or SQL cleanup.
