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
        detectSessionInUrl: true, // picks up the session from email confirmation / reset links
      },
    })
  : null;
