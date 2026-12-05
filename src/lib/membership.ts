import type { Profile } from "./auth";

export type SocietyRank = "aspirant" | "squire" | "knight" | "grandmaster";

export interface MembershipIdentity {
  fullName: string;
  rank: SocietyRank;
  rankLabel: string;
  membershipId: string;
  joinedDate: string;
  joinedYear: string;
}

export const RANK_LABEL: Record<SocietyRank, string> = {
  aspirant: "Aspirant",
  squire: "Squire",
  knight: "Knight",
  grandmaster: "Grandmaster",
};

/** The only source of identity-card fields: the authenticated user's profile. */
export function membershipIdentity(profile: Pick<Profile, "full_name" | "rank" | "membership_id" | "joined_at"> | null): MembershipIdentity {
  const rank = (profile?.rank ?? "aspirant") as SocietyRank;
  const joined = profile?.joined_at ? new Date(profile.joined_at) : null;
  return {
    fullName: profile?.full_name?.trim() || "Name not recorded",
    rank,
    rankLabel: RANK_LABEL[rank] ?? rank,
    membershipId: profile?.membership_id?.trim() || "Not yet assigned",
    joinedDate: joined && !Number.isNaN(joined.getTime())
      ? joined.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
      : "Not yet recorded",
    joinedYear: joined && !Number.isNaN(joined.getTime()) ? String(joined.getFullYear()) : "—",
  };
}
