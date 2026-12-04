# Velmont Society — Backend Integration Guide

The frontend is deliberately built as a **presentation layer only**. All data
access is isolated in `src/lib/api/supabase.ts`, all sample records live in
`src/lib/data.ts`, and every unconnected action surfaces an honest
"integration pending" state. This document is the path from here to live.

## 1. Stack

| Concern            | Service                          | Why                                                        |
|--------------------|----------------------------------|------------------------------------------------------------|
| Database           | Supabase PostgreSQL              | RLS = server-side authorization, no API server to maintain |
| Authentication     | Supabase Auth                    | Email + TOTP 2FA + WebAuthn passkeys built in              |
| Files              | Supabase Storage                 | Card photos, gallery, receipts                             |
| Privileged logic   | Supabase Edge Functions          | Payments, receipts, emails, promotions                     |
| Payments           | Stripe Checkout (server-side)    | Card data never touches your DB or the frontend            |
| Email              | Supabase Auth emails → Resend    | Verification, receipts, notices                            |
| Live notifications | Supabase Realtime                | Postgres changes → notification centre                     |

## 2. Setup sequence

1. Create a Supabase project. Copy `.env.example` to `.env`, fill in
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The anon key is public by
   design — security lives in RLS. **Never** put the `service_role` key in
   this app.
2. Run `supabase/schema.sql` in the SQL Editor (tables, enums, RLS, audit
   triggers, the `is_admin()` function).
3. Create your own auth user (Auth → Add user), then promote it:
   `update profiles set role = 'admin' where id = '<uuid>';`
4. Create storage buckets `card-photos` (private) and `gallery` (public),
   with the policies noted at the bottom of the schema file.
5. In Auth settings: enable email confirmation, TOTP MFA, and WebAuthn
   (passkeys); configure the site URL and redirect URLs for this frontend.

Once env vars exist, `isSupabaseConfigured` flips to true automatically and
the Admin → Settings integration panel reports it live.

## 3. Screen → backend map

Implement each row inside `src/lib/api/supabase.ts`; components need no edits.

| Frontend screen (src/pages/)      | API function                        | Supabase call / table                                  |
|-----------------------------------|-------------------------------------|--------------------------------------------------------|
| Login                             | `api.auth.signIn`                   | `auth.signInWithPassword`                              |
| Register                          | `api.auth.signUp`                   | `auth.signUp` + trigger verifies `membership_id`       |
| Email verification                | `api.auth.verifyEmail`              | `auth.verifyOtp({ type: 'signup' })`                   |
| Forgot / Reset password           | `requestPasswordReset` / `resetPassword` | `resetPasswordForEmail` / `updateUser({ password })` |
| Two-factor                        | `api.auth.verifySecondFactor`       | `auth.mfa.challenge` + `verifyOtp({ type: 'mfa' })`    |
| Passkey                           | `api.auth.signInWithPasskey`        | `auth.signInWithWebAuthn()`                            |
| Dashboard / Settings profile      | `api.members.*`                     | `profiles` (RLS: own row only)                         |
| Membership card photo             | `api.members.uploadCardPhoto`       | Storage `card-photos/{uid}.jpg` → `profiles.photo_url` |
| Attendance                        | `api.members.getOwnAttendance`      | `meetings` ⋈ `attendance`                              |
| Payments                          | `api.payments.getOwnInvoices`       | `invoices` (own rows)                                  |
| Checkout                          | `api.payments.createCheckoutSession`| Edge Function `create-checkout-session` → Stripe       |
| Receipt PDF                       | `api.payments.downloadReceipt`      | Edge Function `render-receipt`                         |
| Announcements (member + public)   | `api.content.getAnnouncements`      | `announcements where published`                        |
| Voting                            | `api.content.castVote`              | `votes` (PK = proposal+member ⇒ one ballot each)       |
| Support                           | `api.content.*Ticket*`              | `support_tickets` + `ticket_messages`                  |
| Notification centre               | `api.content.listNotifications`     | `notifications` + Realtime `postgres_changes`          |
| Admin: members / applications     | `api.admin.*`                       | RLS `is_admin()` re-checks every call server-side      |
| Admin: elevations                 | `api.admin.recordElevation`         | SECURITY DEFINER function (Grand Council authority)    |
| Admin: payments                   | —                                   | Stripe webhook only (service_role) marks invoices paid |
| Admin: content / gallery / honours| `api.admin.*`                       | `site_content`, `gallery_items`, `honours`             |
| Admin: activity logs              | `api.admin.listLogs`                | `audit_log` (trigger-written, admin-read-only)         |

## 4. Rules that must hold

- **Authorization is server-side.** RLS policies and `is_admin()` are the
  actual gate. The admin UI is a convenience — an attacker ignoring it still
  hits the same policies.
- **Payments are server-side.** Stripe Checkout session creation and the
  webhook run in Edge Functions with the service_role key. The frontend only
  redirects and displays results.
- **Writes that matter are functions.** Elevations, application decisions,
  invoice state changes and honour ratification should be SECURITY DEFINER
  functions (or Edge Functions) so business rules can't be bypassed by a
  direct table update.
- **Audit everything.** The `write_audit` trigger pattern extends to any
  sensitive table: `create trigger ... execute function write_audit(...)`.
- **Frontend guards are UX, not security.** Password-strength meters, form
  validation and role-hidden navigation protect honest users; the database
  protects the Society.

## 5. Suggested rollout order

1. Auth (login/register/verify) + `profiles` — members can sign in.
2. Announcements + notifications — the Society can communicate.
3. Attendance + meetings — the Registrar goes digital.
4. Applications + promotions — the membership pipeline.
5. Stripe checkout + invoices + receipts — subscriptions.
6. Ballots, support desk, gallery, content manager, hall of honour.
7. Audit log review + load test before any official use.
