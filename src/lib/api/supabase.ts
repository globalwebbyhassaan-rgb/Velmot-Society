/**
 * VELMONT SOCIETY — DATA ACCESS LAYER (frontend side)
 * ----------------------------------------------------
 * This module is the ONLY place in the codebase that talks to the backend.
 * UI components never import Supabase directly; they call the `api.*`
 * functions below. Today those functions throw BackendNotConnectedError
 * (caught by the UI, which shows the "integration pending" state). When the
 * backend goes live, implement each function with the supabase-js call noted
 * in its doc comment — no component changes required.
 *
 * SECURITY NOTES
 * - The anon key is public by design. Protection comes from Row Level
 *   Security (see supabase/schema.sql) and server-side checks — never from
 *   this frontend.
 * - The service_role key must NEVER be used in this app.
 * - Privileged operations (elevations, payments, publishing) must run in
 *   Supabase Edge Functions or SECURITY DEFINER Postgres functions.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as client, isSupabaseConfigured as configured } from "../supabase";

/** True once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are present. */
export const isSupabaseConfigured = configured;

/** Live client (null until configured) — shared with the AuthContext. */
export const supabase: SupabaseClient | null = client;

export class BackendNotConnectedError extends Error {
  constructor(action: string) {
    super(`Backend integration pending: ${action}`);
    this.name = "BackendNotConnectedError";
  }
}

/* Helper for the current implementation phase. */
const pending = (action: string): never => {
  throw new BackendNotConnectedError(action);
};

/* Plain-language mapping for database errors surfaced in forms. */
function friendlyDbError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("schema cache") || m.includes("does not exist") || m.includes("could not find the table"))
    return "The form_submissions table doesn't exist yet — run supabase/form_submissions.sql in the Supabase SQL Editor, then try again.";
  if (m.includes("row-level security") || m.includes("violates row-level") || m.includes("new row violates"))
    return "The database security policies blocked this submission — apply the policies in supabase/form_submissions.sql.";
  if (m.includes("duplicate key") || m.includes("unique constraint"))
    return "This entry appears to be a duplicate. Please try again.";
  if (m.includes("rate limit") || m.includes("too many requests"))
    return "Too many requests — please wait a moment and try again.";
  if (m.includes("fetch") || m.includes("network") || m.includes("failed to send"))
    return "Could not reach the database. Check your connection and the Supabase project URL.";
  return message;
}

/* ============================================================
   PUBLIC FORMS  →  table: form_submissions
============================================================ */
export const apiForms = {
  /** Contact form → insert { name, message } into form_submissions (RLS: authenticated only). */
  submitContact: async (input: { name: string; message: string }): Promise<{ error: string | null }> => {
    if (!supabase) return { error: "Supabase is not configured — add your project URL and publishable key to the .env file." };
    const { error } = await supabase.from("form_submissions").insert({
      name: input.name.trim(),
      message: input.message.trim(),
    });
    if (error) return { error: friendlyDbError(error.message) };
    return { error: null };
  },
};

/* ============================================================
   AUTHENTICATION  →  Supabase Auth
   Maps 1:1 to the seven screens in src/pages/Auth.tsx
============================================================ */
export const apiAuth = {
  /** Login screen → supabase.auth.signInWithPassword({ email, password }) */
  signIn: (_email: string, _password: string) => pending("sign-in"),

  /** Register screen → supabase.auth.signUp({ email, password, options: { data: { fullName, membershipId } } })
      The membership_id is verified server-side by a trigger, not trusted from the client. */
  signUp: (_input: { fullName: string; email: string; password: string; membershipId?: string }) => pending("registration"),

  /** Email verification screen → supabase.auth.verifyOtp({ email, token, type: "signup" }) */
  verifyEmail: (_email: string, _code: string) => pending("email verification"),

  /** Forgot password → supabase.auth.resetPasswordForEmail(email)
      Reset screen   → supabase.auth.updateUser({ password }) (token arrives via the email link) */
  requestPasswordReset: (_email: string) => pending("password reset request"),
  resetPassword: (_newPassword: string) => pending("password reset"),

  /** 2FA screen → supabase.auth.mfa: enroll (TOTP), then challenge + verifyOtp({ type: "mfa" }).
      Supabase Auth provides factor management out of the box. */
  verifySecondFactor: (_code: string) => pending("two-factor verification"),

  /** Passkey screen → supabase.auth.signInWithWebAuthn() / signUpWithWebAuthn() (Supabase WebAuthn support). */
  signInWithPasskey: () => pending("passkey sign-in"),

  /** Header "Sign out" → supabase.auth.signOut() */
  signOut: () => pending("sign-out"),

  /** Session bootstrap on app load → supabase.auth.getSession() / onAuthStateChange() */
  getSession: () => pending("session lookup"),
};

/* ============================================================
   MEMBER DOMAIN  →  tables: profiles, promotions, attendance
============================================================ */
export const apiMembers = {
  /** Dashboard profile → select own row from profiles (RLS: id = auth.uid()) */
  getOwnProfile: () => pending("profile fetch"),
  /** Settings → update profiles (allowed columns only, enforced by RLS) */
  updateProfile: (_patch: Record<string, unknown>) => pending("profile update"),
  /** Membership card photo → upload to Storage bucket "card-photos/{uid}.jpg", then update profiles.photo_url */
  uploadCardPhoto: (_file: File) => pending("photo upload"),
  /** Promotion history → select promotions where member_id = auth.uid() */
  getPromotionHistory: () => pending("promotion history"),
  /** Attendance page → join meetings + attendance for own member_id */
  getOwnAttendance: () => pending("attendance fetch"),
};

/* ============================================================
   PAYMENTS  →  Edge Function + Stripe; tables: invoices
   Card data NEVER touches this app or the database directly.
============================================================ */
export const apiPayments = {
  /** Checkout → POST Edge Function "create-checkout-session" (Stripe Checkout, server-side)
      and redirect to the returned URL. Webhook "stripe-webhook" marks invoices paid. */
  createCheckoutSession: (_invoiceId: string) => pending("checkout session"),
  /** Payment history → select invoices where member_id = auth.uid() */
  getOwnInvoices: () => pending("invoice fetch"),
  /** Receipt PDF → Edge Function "render-receipt" returns a signed PDF (server-side). */
  downloadReceipt: (_invoiceId: string) => pending("receipt PDF"),
};

/* ============================================================
   SOCIETY CONTENT  →  tables: announcements, proposals, votes,
   support_tickets, ticket_messages, notifications, gallery_items
============================================================ */
export const apiContent = {
  getAnnouncements: () => pending("announcements fetch"), // select where published = true
  getOpenProposals: () => pending("ballot fetch"), // select proposals join votes (1 vote per member, unique constraint)
  castVote: (_proposalId: number, _choice: string) => pending("ballot cast"),
  getOwnTickets: () => pending("ticket fetch"),
  createTicket: (_input: { subject: string; category: string; message: string }) => pending("ticket creation"),
  replyToTicket: (_ticketId: string, _body: string) => pending("ticket reply"),
  listNotifications: () => pending("notification fetch"), // + realtime channel postgres_changes
  markNotificationRead: (_id: number) => pending("notification update"),
};

/* ============================================================
   ADMIN  →  every call is re-checked server-side via RLS
   (is_admin() reads profiles.role). The UI is convenience only.
============================================================ */
export const apiAdmin = {
  listMembers: () => pending("member roll fetch"),
  reviewApplication: (_appId: string, _decision: string) => pending("application decision"), // SECURITY DEFINER fn + ballot
  recordElevation: (_memberId: string, _toRank: string, _citation: string) => pending("elevation record"), // Grand Council authority fn
  closeAttendanceRegister: (_meetingId: string, _marks: Record<string, string>) => pending("register close"),
  publishAnnouncement: (_draft: Record<string, unknown>) => pending("announcement publish"),
  manageBallot: (_proposalId: number, _action: string) => pending("ballot management"),
  listLogs: () => pending("audit log fetch"), // append-only; written by trigger, readable by admins
};

/** Convenience namespace used by future component wiring. */
export const api = {
  auth: apiAuth,
  members: apiMembers,
  payments: apiPayments,
  content: apiContent,
  admin: apiAdmin,
  forms: apiForms,
};

/* ============================================================
   BACKEND HEALTH CHECK — read-only probes used by Admin Settings
============================================================ */
export interface BackendCheck { name: string; ok: boolean; detail: string }

const TABLE_CHECKS = [
  "profiles", "membership_applications", "meetings", "attendance", "daily_attendance", "invoices",
  "announcements", "proposals", "votes", "support_tickets", "honours",
  "notifications", "gallery_items", "site_content", "form_submissions",
];

export async function checkBackend(): Promise<BackendCheck[]> {
  if (!supabase) {
    return [{ name: "Supabase client", ok: false, detail: "VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing from .env" }];
  }
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const out: BackendCheck[] = [];

  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers });
    const data = await res.json();
    out.push({ name: "Authentication service", ok: res.ok, detail: res.ok ? `email: ${data.external?.email ? "on" : "off"} · google: ${data.external?.google ? "on" : "off"}` : `HTTP ${res.status}` });
  } catch {
    out.push({ name: "Authentication service", ok: false, detail: "Unreachable" });
  }

  for (const t of TABLE_CHECKS) {
    try {
      const res = await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers });
      if (res.status === 200 || res.status === 206) out.push({ name: `Table · ${t}`, ok: true, detail: "Present" });
      else if (res.status === 401 || res.status === 403) out.push({ name: `Table · ${t}`, ok: true, detail: "Present (RLS protecting reads)" });
      else if (res.status === 404) out.push({ name: `Table · ${t}`, ok: false, detail: "Missing — run supabase/schema.sql" });
      else out.push({ name: `Table · ${t}`, ok: false, detail: `HTTP ${res.status}` });
    } catch {
      out.push({ name: `Table · ${t}`, ok: false, detail: "Network error" });
    }
  }

  try {
    const res = await fetch(`${url}/rest/v1/rpc/submit_membership_application`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_member_id: null, p_candidate_name: "", p_email: "not-an-email",
        p_phone: null, p_residence: null, p_profession: null,
        p_proposer_name: null, p_seconder_name: null, p_statement: "",
      }),
    });
    out.push({ name: "RPC · submit_membership_application", ok: res.status !== 404, detail: res.status === 404 ? "Missing — run supabase/schema.sql" : "Available" });
  } catch {
    out.push({ name: "RPC · submit_membership_application", ok: false, detail: "Network error" });
  }
  return out;
}
