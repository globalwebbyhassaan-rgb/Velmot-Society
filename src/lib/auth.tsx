/**
 * AuthContext — the single authentication & authorization layer.
 * Backed by Supabase Auth + the `profiles` table (see supabase/schema.sql).
 *
 * Loading guarantees (the infinite-loading fix):
 *  1. `initializing` ALWAYS resolves — it only ever waits on the auth session,
 *     never on a database query.
 *  2. Every profile query is bounded by a timeout and always resolves.
 *  3. A missing profile row is SELF-HEALED (insert-if-missing) instead of
 *     being treated as a permanent loading state.
 *  4. If a profile genuinely cannot be read, `profileError` is set so the UI
 *     can show a clear error instead of spinning forever.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "./supabase";

export type Role = "member" | "leadership" | "grandmaster";
export interface Profile {
  id: string;
  full_name: string;
  membership_id: string | null;
  rank: "aspirant" | "squire" | "knight" | "grandmaster";
  status: string;
  role: Role;
  joined_at: string | null;
  photo_url: string | null;
}
export interface ApplicationInput {
  candidateName: string;
  email: string;
  phone?: string;
  residence?: string;
  profession?: string;
  proposerName?: string;
  seconderName?: string;
  statement: string;
}
interface AuthResult { error: string | null; needsEmailConfirmation?: boolean }

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: Role | null;
  initializing: boolean;
  /** True once the profile/role lookup has settled (success, self-heal, or error) — never spins forever. */
  profileSettled: boolean;
  /** True only when the profile/role could not be loaded for the signed-in user. */
  profileError: string | null;
  configured: boolean;
  signUp: (email: string, password: string, meta: { fullName: string; application: ApplicationInput }) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "This email has not been confirmed yet — check your inbox for the confirmation link, then sign in again.";
  if (m.includes("already registered") || m.includes("already exists")) return "An account with this email already exists. Try signing in instead.";
  if (m.includes("duplicate key") || m.includes("unique constraint")) return "An application from this email has already been received. Only one application per candidate is kept.";
  if (m.includes("password") && m.includes("short")) return "That password is too weak — use at least 8 characters.";
  if (m.includes("rate limit") || m.includes("too many requests")) return "Too many attempts — please wait a moment and try again.";
  if (m.includes("invalid api key") || m.includes("fetch") || m.includes("network")) return "Could not reach the authentication service. Check the Supabase project URL and key in your environment.";
  if (m.includes("schema cache") || m.includes("does not exist")) return "The database is not set up yet — run supabase/schema.sql in the Supabase SQL Editor.";
  if (m.includes("row-level security") || m.includes("violates row-level")) return "The database security policies blocked this action. Apply supabase/schema.sql.";
  if (m.includes("email") && m.includes("invalid")) return "That email address is not valid.";
  return message;
}

const NOT_CONFIGURED = "Supabase is not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.";

/** Public production URL used in confirmation emails and other auth links. */
export const PRODUCTION_SITE_URL = "https://velmot-society-01.vercel.app/";
/** Confirmation links return here; the app detects the callback and enters the portal. */
export const AUTH_REDIRECT_URL = PRODUCTION_SITE_URL;

const PROFILE_TIMEOUT_MS = 8000;

/** Resolves with the fallback if a promise hangs — belt-and-braces against frozen queries. */
function withTimeout<T>(promise: PromiseLike<T>, fallback: T, ms = PROFILE_TIMEOUT_MS): Promise<T> {
  return new Promise((resolve) => {
    const t = window.setTimeout(() => resolve(fallback), ms);
    Promise.resolve(promise).then(
      (v) => { window.clearTimeout(t); resolve(v); },
      () => { window.clearTimeout(t); resolve(fallback); }
    );
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);

  /**
   * Loads the caller's profile. Always resolves (timeout-bounded).
   * Never throws — a failure surfaces through `profileError`.
   */
  const loadProfile = useCallback(async (uid: string, email?: string | null) => {
    if (!supabase) return;
    setProfileError(null);
    const client = supabase;

    const first = await withTimeout(
      client
        .from("profiles")
        .select("id, full_name, membership_id, rank, status, role, joined_at, photo_url")
        .eq("id", uid)
        .maybeSingle()
        .then((r) => ({ data: (r.data as Profile | null) ?? null, error: r.error ? { message: r.error.message } : null })),
      { data: null, error: null } as { data: Profile | null; error: { message: string } | null }
    );

    if (first.error) {
      setProfile(null);
      setProfileError(
        /schema cache|does not exist/i.test(first.error.message)
          ? "The member database has not been set up yet — run supabase/schema.sql in the Supabase SQL Editor."
          : `We could not load your member record. ${first.error.message}`
      );
      return;
    }
    if (first.data) {
      setProfile(first.data as Profile);
      return;
    }

    // No profile row (e.g. account predates the trigger). Self-heal by
    // creating it, then read it back. Defaults: role = member.
    const fallbackName = (email?.split("@")[0] ?? "Member").slice(0, 80);
    const repaired = await withTimeout(
      client
        .from("profiles")
        .upsert({ id: uid, full_name: fallbackName }, { onConflict: "id", ignoreDuplicates: true })
        .then((r) => ({ error: r.error ? { message: r.error.message } : null })),
      { error: null } as { error: { message: string } | null }
    );
    const second = await withTimeout(
      client
        .from("profiles")
        .select("id, full_name, membership_id, rank, status, role, joined_at, photo_url")
        .eq("id", uid)
        .maybeSingle()
        .then((r) => ({ data: (r.data as Profile | null) ?? null, error: r.error ? { message: r.error.message } : null })),
      { data: null, error: null } as { data: Profile | null; error: { message: string } | null }
    );
    if (second.data) {
      setProfile(second.data as Profile);
      return;
    }
    setProfile(null);
    setProfileError(
      repaired.error
        ? `We could not create your member record. ${repaired.error.message}`
        : "Your member record exists but could not be read. Check the profile Row Level Security policy."
    );
  }, []);

  useEffect(() => {
    if (!supabase) { setInitializing(false); return; }
    let active = true;
    // Hard cap: whatever happens, never leave the app on an infinite loader.
    const hardStop = window.setTimeout(() => { if (active) setInitializing(false); }, 10000);
    // NOTE: initializing tracks AUTH ONLY — it never waits on the profile.
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.user) void loadProfile(data.session.user.id, data.session.user.email);
      })
      .catch(() => { /* auth unreachable — resolve anyway */ })
      .finally(() => { if (active) setInitializing(false); });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, next) => {
      setSession(next);
      setUser(next?.user ?? null);
      if (next?.user) void loadProfile(next.user.id, next.user.email);
      else { setProfile(null); setProfileError(null); }
      setInitializing(false);
    });
    return () => { active = false; window.clearTimeout(hardStop); sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id, user.email);
  }, [user, loadProfile]);

  const signUp = useCallback(
    async (email: string, password: string, meta: { fullName: string; application: ApplicationInput }): Promise<AuthResult> => {
      if (!supabase) return { error: NOT_CONFIGURED };
      const client = supabase;
      const authRes = await withTimeout(
        client.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: meta.fullName, email: email.trim().toLowerCase() },
            // Confirmation links must return to the deployed Vercel app.
            // This overrides the project Site URL.
            emailRedirectTo: AUTH_REDIRECT_URL,
          },
        }).then((r) => ({ data: r.data, error: r.error ? { message: r.error.message } : null })),
        { data: { user: null, session: null }, error: { message: "The request timed out. Check your connection and try again." } } as { data: { user: User | null; session: Session | null }; error: { message: string } | null },
        15000
      );
      if (authRes.error) return { error: friendly(authRes.error.message) };
      const data = authRes.data;
      const hasSession = data.session !== null;
      // Only a session that has already been established proves ownership.
      // When email confirmation is pending the session is null, so the
      // application must be submitted anonymously (member_id = null).
      // Passing the unverified user id would associate the application
      // with an account that has not yet proven control of the email.
      const rpcRes = await withTimeout(
        client.rpc("submit_membership_application", {
          p_member_id: hasSession ? (data.user?.id ?? null) : null,
          p_candidate_name: meta.application.candidateName,
          p_email: email.trim().toLowerCase(),
          p_phone: meta.application.phone ?? null,
          p_residence: meta.application.residence ?? null,
          p_profession: meta.application.profession ?? null,
          p_proposer_name: meta.application.proposerName ?? null,
          p_seconder_name: meta.application.seconderName ?? null,
          p_statement: meta.application.statement,
        }).then((r) => ({ error: r.error ? { message: r.error.message } : null })),
        { error: { message: "The application request timed out. Check your connection and try again." } as { message: string } | null },
        15000
      );
      const appError = rpcRes.error;
      if (appError) {
        const msg = appError.message || "";
        if (/DUPLICATE_APPLICATION|duplicate key|unique constraint/i.test(msg))
          return { error: "An application from this email has already been received. Only one application per candidate is kept." };
        if (/INVALID_EMAIL/i.test(msg)) return { error: "That email address is not valid." };
        if (/INVALID_NAME/i.test(msg)) return { error: "Enter your full legal name." };
        if (/STATEMENT_TOO_SHORT/i.test(msg)) return { error: "Your statement of intent must be at least 40 characters." };
        return { error: `Account created, but the application could not be recorded: ${msg}` };
      }
      if (hasSession && data.user) {
        setUser(data.user);
        setSession(data.session);
        await loadProfile(data.user.id, data.user.email);
      } else {
        // Email confirmation is pending. Do not leave a stale session or
        // attempt authenticated profile reads until the user signs in.
        setSession(null);
        setUser(null);
        setProfile(null);
        setProfileError(null);
      }
      return { error: null, needsEmailConfirmation: !hasSession };
    },
    [loadProfile]
  );

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: NOT_CONFIGURED };
    const res = await withTimeout(
      supabase.auth.signInWithPassword({ email, password })
        .then((r) => ({ data: r.data, error: r.error ? { message: r.error.message } : null })),
      { data: { user: null, session: null }, error: { message: "The sign-in request timed out. Check your connection and try again." } } as { data: { user: User | null; session: Session | null }; error: { message: string } | null },
      15000
    );
    if (res.error) return { error: friendly(res.error.message) };
    if (res.data.user) await loadProfile(res.data.user.id, res.data.user.email);
    return { error: null };
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: NOT_CONFIGURED };
    const base = window.location.href.split("#")[0].replace(/\/+$/, "");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${base}#/auth/redirect`, queryParams: { prompt: "select_account" } },
    });
    if (error) return { error: friendly(error.message) };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setProfile(null);
    setProfileError(null);
  }, []);

  const profileSettled = !user ? true : profile !== null || profileError !== null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user, session, profile, role: profile?.role ?? null, initializing, profileSettled, profileError,
      configured: isSupabaseConfigured, signUp, signIn, signInWithGoogle, signOut, refreshProfile,
    }),
    [user, session, profile, initializing, profileSettled, profileError, signUp, signIn, signInWithGoogle, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** True when the signed-in user holds an officer role (leadership or grandmaster). */
export function useIsOfficer(): boolean {
  const { role } = useAuth();
  return role === "leadership" || role === "grandmaster";
}
