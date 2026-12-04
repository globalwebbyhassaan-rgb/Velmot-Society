/**
 * AuthContext — session + role for the whole app, backed by Supabase Auth.
 * Roles: 'grandmaster' | 'leadership' | 'member', read from public.profiles.
 * Security rule: if anything fails or a role is missing, the user is a plain
 * member. Administrator access is NEVER granted by default.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "./supabase";

export type Role = "grandmaster" | "leadership" | "member";

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
  role?: Role;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  initializing: boolean;
  configured: boolean;
  role: Role | null;
  roleLoading: boolean;
  signUp: (email: string, password: string, meta?: { fullName?: string; membershipId?: string }) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  /** Google sign-in via Supabase (same client). Returns to the dashboard. */
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const NOT_CONFIGURED = "Supabase is not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.";

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "This email has not been confirmed yet — open the confirmation link in your inbox, then sign in again.";
  if (m.includes("already registered") || m.includes("already exists")) return "An account with this email already exists. Try signing in instead.";
  if (m.includes("password") && m.includes("short")) return "That password is too weak — use at least 8 characters.";
  if (m.includes("rate limit") || m.includes("too many requests")) return "Too many attempts — please wait a moment and try again.";
  if (m.includes("invalid api key") || m.includes("fetch") || m.includes("network")) return "Could not reach the authentication service. Check the Supabase project settings.";
  if (m.includes("email") && m.includes("invalid")) return "That email address is not valid.";
  return message;
}

/** Read the member's role from profiles. Fails closed to 'member'. */
async function fetchRole(userId: string): Promise<Role> {
  if (!supabase) return "member";
  try {
    const { data, error } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    if (error) return "member";
    return data?.role === "grandmaster" || data?.role === "leadership" ? data.role : "member";
  } catch {
    return "member";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      setRoleLoading(false);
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
      .catch(() => { if (active) setInitializing(false); });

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

  // Keep role in sync with the signed-in account. Fails closed to 'member'.
  useEffect(() => {
    let active = true;
    if (!user) {
      setRole(null);
      setRoleLoading(false);
      return;
    }
    setRoleLoading(true);
    void fetchRole(user.id).then((r) => {
      if (!active) return;
      setRole(r);
      setRoleLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  const signUp = useCallback(
    async (email: string, password: string, meta?: { fullName?: string; membershipId?: string }): Promise<AuthResult> => {
      if (!supabase) return { error: NOT_CONFIGURED };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: meta?.fullName, membership_id: meta?.membershipId || null } },
      });
      if (error) return { error: friendly(error.message) };
      return { error: null, needsEmailConfirmation: !data.session, role: "member" };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: NOT_CONFIGURED };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: friendly(error.message) };
    const role = data.user ? await fetchRole(data.user.id) : "member";
    return { error: null, role };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<{ error: string | null }> => {
    if (!supabase) return { error: NOT_CONFIGURED };
    const redirectTo = `${window.location.origin}${window.location.pathname}#/dashboard`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, queryParams: { access_type: "offline", prompt: "select_account" } },
    });
    return error ? { error: friendly(error.message) } : { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, session, initializing, configured: isSupabaseConfigured, role, roleLoading, signUp, signIn, signInWithGoogle, signOut }),
    [user, session, initializing, role, roleLoading, signUp, signIn, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
