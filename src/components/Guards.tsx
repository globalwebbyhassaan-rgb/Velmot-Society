import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useAuth, type Role } from "../lib/auth";
import { useRoute } from "../lib/router";

/**
 * Server-side truth: RLS policies in supabase/schema.sql re-check every query,
 * so a user who reaches a page by typing a URL still cannot read or write data
 * their role doesn't permit. These guards handle the client experience
 * (redirect + loading) on top of that enforcement.
 */
export function RequireAuth({ children, role }: { children: ReactNode; role?: Role | Role[] }) {
  const { user, initializing, role: currentRole } = useAuth();
  const { navigate } = useRoute();

  const allowed = role === undefined
    ? true
    : (Array.isArray(role) ? role : [role]).includes(currentRole as Role);

  useEffect(() => {
    if (!initializing && !user) navigate("/login");
  }, [initializing, user, navigate]);

  useEffect(() => {
    if (!initializing && user && !allowed) navigate("/dashboard");
  }, [initializing, user, allowed, navigate]);

  if (initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink" role="status" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
        <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-muted">RESTORING SESSION…</p>
      </div>
    );
  }
  if (!user || !allowed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink px-5 text-center" role="status">
        <p className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold">ACCESS RESTRICTED</p>
        <p className="max-w-sm text-[13px] text-muted">You do not have permission to view this area. Redirecting…</p>
      </div>
    );
  }
  return <>{children}</>;
}
