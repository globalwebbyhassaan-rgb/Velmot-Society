/**
 * Canonical Supabase client for the Velmont Society frontend.
 * (Vite + TypeScript equivalent of the Next.js `lib/supabase.js` pattern.)
 *
 * Credentials come from environment variables — see `.env`.
 * The publishable/anon key is public by design; actual security is
 * enforced server-side by Row Level Security, never by this file.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are present. */
export const isSupabaseConfigured = Boolean(url && anonKey);

/** Live client (null until configured). Sessions persist in localStorage and refresh automatically. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true, // picks up the session from OAuth / confirmation / reset links
        // PKCE is required in this app: the default "implicit" flow returns
        // tokens in the URL hash (#access_token=…), which would wipe out the
        // hash route. PKCE returns ?code=… in the query instead, keeping the
        // route intact so members land where they were headed (e.g. the
        // dashboard) after confirming an email or signing in.
        flowType: "pkce",
      },
    })
  : null;

/** Plain-language guidance for database errors surfaced in forms. */
export function describeDbError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("permission denied") || m.includes("row-level security"))
    return "The Society's register is not yet open to this action — the office must apply the access policy (supabase/roles.sql) in the Supabase SQL Editor.";
  if (m.includes("could not find the table") || m.includes("schema cache"))
    return "The required table does not exist yet — run the supplied SQL (supabase/roles.sql) in the Supabase SQL Editor.";
  if (m.includes("duplicate key") || m.includes("unique constraint"))
    return "This submission has already been filed.";
  return message;
}
