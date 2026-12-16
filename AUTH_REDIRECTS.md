# Email Confirmation Redirect — Production Setup

## What was wrong

`supabase.auth.signUp()` was called without `emailRedirectTo`, so Supabase used
the project **Site URL**, which was `http://localhost:3000`. Confirmation links
therefore redirected to localhost instead of the deployed website.

## Code changes

- `src/lib/auth.tsx`
  - Added `PRODUCTION_SITE_URL = "https://velmot-society-01.vercel.app/"`.
  - `supabase.auth.signUp()` now passes:
    ```ts
    options: {
      emailRedirectTo: "https://velmot-society-01.vercel.app/",
      data: { ... }
    }
    ```
- `src/lib/router.tsx`
  - Detects Supabase auth callback hashes
    (`#access_token=...&type=signup` or `#error=...`) and routes them to
    `/auth/redirect`, so the token is applied without the hash being mistaken
    for a page path.
- `supabase/verify-redirect-url.js`
  - Prints the exact Supabase dashboard settings.

## Required Supabase dashboard settings (one-time)

Go to **Supabase Dashboard → Authentication → URL Configuration**:

1. **Site URL**
   ```
   https://velmot-society-01.vercel.app/
   ```

2. **Redirect URLs** — add:
   ```
   https://velmot-society-01.vercel.app/
   https://velmot-society-01.vercel.app/#/auth/redirect
   https://velmot-society-01.vercel.app/#/dashboard
   ```
   A wildcard `https://velmot-society-01.vercel.app/**` also works.

3. Save. The production frontend must be deployed to Vercel with these
   environment variables set:
   ```
   VITE_SUPABASE_URL=https://vasvdcycpficjtwbzyao.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable key>
   ```

## Verification performed

A real sign-up was submitted with the same redirect parameter used by the
frontend, and the email was inspected:

- Confirmation link contained:
  `redirect_to=https://velmot-society-01.vercel.app/`
- Following the Supabase verify link returned:
  `https://velmot-society-01.vercel.app/#access_token=…&type=signup`
- This is exactly the production root, and the app's router now recognises the
  callback hash and completes sign-in.

Old confirmation emails that were already delivered still point to localhost;
affected users must request a new confirmation email after this deployment.

## Regression tests

- `tests/auth-redirect.test.ts` — asserts `emailRedirectTo` is the production
  URL and contains no localhost.
- `tests/auth-callback-route.test.ts` — asserts auth callback hashes are routed
  to `/auth/redirect`, not treated as page paths.

## Pending email confirmation — session handling

The registration flow now distinguishes three states correctly:

1. **Sign-up accepted, `session === null`** (email confirmation required)
   - Supabase returns a `user` object, but it is **not** proof of email
     ownership.
   - `membership_applications` is submitted through
     `submit_membership_application` with `p_member_id = null`.
   - No authenticated profile query is attempted.
   - The UI shows a **“Confirm your email”** panel and does not sign the user
     into the portal.

2. **Sign-up accepted with a session** (email confirmation disabled)
   - The application is associated with the authenticated user ID.

3. **Sign-in with unconfirmed email**
   - Supabase returns `email_not_confirmed`; the UI shows:
     “This email has not been confirmed yet — check your inbox for the
     confirmation link, then sign in again.”

No unverified member ID is passed to the application RPC. The RPC itself also
rejects anonymous calls with a non-null `member_id`
(`INVALID_MEMBER_ASSOCIATION`), which was verified live.
