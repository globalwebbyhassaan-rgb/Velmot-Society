/**
 * AuthContext — provides signUp / signIn / signOut / user to the whole app.
 * Backed by Supabase Auth via the canonical client in src/lib/supabase.ts.
 *
 * If Supabase is not configured (no .env), every call returns a clear error
 * instead of throwing, so the UI degrades gracefully.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "./supabase";

interface AuthResult {
  error: string | null;
  /** True when the account was created but the user must confirm their email first. */
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  /** True while the persisted session is being restored on first load. */
  initializing: boolean;
  /** False when Supabase env vars are missing — forms fall back to demo mode. */
  configured: boolean;
  signUp: (email: string, password: string, meta?: { fullName?: string; membershipId?: string }) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Map raw Supabase error strings to plain, member-friendly messages. */
function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "This email has not been confirmed yet — check your inbox for the confirmation link, then sign in again.";
  if (m.includes("already registered") || m.includes("already exists")) return "An account with this email already exists. Try signing in instead.";
  if (m.includes("password") && m.includes("short")) return "That password is too weak — use at least 8 characters.";
  if (m.includes("rate limit") || m.includes("too many requests")) return "Too many attempts — please wait a moment and try again.";
  if (m.includes("invalid api key") || m.includes("fetch") || m.includes("network")) return "Could not reach the authentication service. Check the Supabase project URL and key in your environment.";
  if (m.includes("email") && m.includes("invalid")) return "That email address is not valid.";
  return message;
}

const NOT_CONFIGURED = "Supabase is not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      return;
    }
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setInitializing(false);
      })
      .catch(() => {
        if (active) setInitializing(false);
      });

    // Keeps `user` in sync with token refreshes, sign-in/out on other tabs, etc.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setInitializing(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, meta?: { fullName?: string; membershipId?: string }): Promise<AuthResult> => {
      if (!supabase) return { error: NOT_CONFIGURED };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // Stored in raw_user_meta_data — verify membership_id server-side before trusting it.
          data: { full_name: meta?.fullName, membership_id: meta?.membershipId || null },
        },
      });
      if (error) return { error: friendly(error.message) };
      return { error: null, needsEmailConfirmation: !data.session };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: NOT_CONFIGURED };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: friendly(error.message) };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, session, initializing, configured: isSupabaseConfigured, signUp, signIn, signOut }),
    [user, session, initializing, signUp, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
