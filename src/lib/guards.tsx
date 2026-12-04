/**
 * Route guards — enforce signed-in access and role permissions on every
 * protected route (so a member typing /admin into the URL is stopped).
 * These checks give correct UX; the database RLS policies in
 * supabase/roles.sql are what actually protects the data.
 */
import { useEffect, type ReactNode } from "react";
import { useAuth, type Role } from "./auth";
import { useRoute } from "./router";
import { useToast } from "./ui";
import { Emblem } from "../components/Emblem";

export const ROLE_HOME: Record<Role, string> = {
  grandmaster: "/admin",
  leadership: "/admin",
  member: "/dashboard",
};

export function FullScreenLoader({ label = "VERIFYING YOUR SESSION" }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-6">
      <div className="flex flex-col items-center text-center" role="status">
        <Emblem className="h-20 w-20" />
        <p className="mt-6 font-display text-[10.5px] font-semibold tracking-[0.38em] text-gold">{label}</p>
        <div className="mt-5 h-px w-40 overflow-hidden bg-white/10">
          <div className="h-full w-1/2 animate-[sheenMove_1.2s_linear_infinite] bg-gold" />
        </div>
      </div>
    </div>
  );
}

export function RequireAuth({ children, allow }: { children: ReactNode; allow?: Role[] }) {
  const { user, initializing, role, roleLoading } = useAuth();
  const { navigate } = useRoute();
  const { push } = useToast();
  const checking = initializing || (!!user && roleLoading);
  const denied = !!user && !checking && !!allow && !allow.includes((role ?? "member") as Role);

  useEffect(() => {
    if (checking) return;
    if (!user) {
      navigate("/login");
      return;
    }
    if (denied) {
      push({
        kind: "error",
        title: "ACCESS RESTRICTED",
        body: "Your role does not include access to this area. You have been returned to your own dashboard.",
      });
      navigate(ROLE_HOME[(role ?? "member") as Role]);
    }
  }, [checking, user, denied, role, navigate, push]);

  if (checking) return <FullScreenLoader label="VERIFYING YOUR CREDENTIALS" />;
  if (!user || denied) return null;
  return <>{children}</>;
}
