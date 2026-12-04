/** Real member profile from public.profiles — never fabricated. */
import { useEffect, useState } from "react";
import { useAuth, type Role } from "./auth";
import { supabase } from "./supabase";

export interface ProfileRow {
  id: string;
  full_name: string | null;
  membership_id: string | null;
  rank: string;
  role: Role;
  created_at: string;
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    void (async () => {
      try {
        const { data, error } = await supabase!
          .from("profiles")
          .select("id, full_name, membership_id, rank, role, created_at")
          .eq("id", user.id)
          .maybeSingle();
        if (!active) return;
        setProfile((data as ProfileRow | null) ?? null);
        setUnavailable(!!error);
      } catch {
        if (!active) return;
        setUnavailable(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  return { profile, loading, unavailable };
}

export const RANK_LABEL: Record<string, string> = {
  aspirant: "Aspirant",
  squire: "Squire",
  knight: "Knight",
  grandmaster: "Grandmaster",
};

export const ROLE_LABEL: Record<Role, string> = {
  grandmaster: "Grandmaster",
  leadership: "Leadership",
  member: "Member",
};
