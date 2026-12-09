/** Live multi-account membership identity test.
 * Run:
 *   VITEST_MEMBER1_EMAIL=... VITEST_MEMBER1_PASSWORD=... \
 *   VITEST_MEMBER2_EMAIL=... VITEST_MEMBER2_PASSWORD=... \
 *   npx vitest run tests/membership-card.live.test.ts
 */
import { describe, it, expect } from "vitest";
import { supabase } from "../src/lib/supabase";
import { membershipIdentity } from "../src/lib/membership";

const accounts = [
  { email: process.env.VITEST_MEMBER1_EMAIL, password: process.env.VITEST_MEMBER1_PASSWORD },
  { email: process.env.VITEST_MEMBER2_EMAIL, password: process.env.VITEST_MEMBER2_PASSWORD },
];

if (!supabase) throw new Error("Supabase client not configured");

describe("membership identity card — multiple accounts", () => {
  const seen = new Map<string, { fullName: string; rank: string; membershipId: string; joinedDate: string }>();

  for (const [i, account] of accounts.entries()) {
    it(`account ${i + 1} sees its own profile fields`, async () => {
      if (!account.email || !account.password) throw new Error("Missing member credentials in env");
      await supabase!.auth.signOut();
      const { data, error } = await supabase!.auth.signInWithPassword({ email: account.email, password: account.password });
      expect(error).toBeNull();
      const { data: profile, error: pErr } = await supabase!
        .from("profiles")
        .select("id,full_name,rank,membership_id,joined_at")
        .eq("id", data.user!.id)
        .single();
      expect(pErr).toBeNull();
      expect(profile!.id).toBe(data.user!.id);

      const identity = membershipIdentity(profile);
      expect(identity.fullName).toBe(profile!.full_name);
      expect(identity.rank).toBe(profile!.rank);
      expect(identity.membershipId).toBe(profile!.membership_id ?? "Not yet assigned");
      expect(identity.joinedDate).not.toBe("");
      seen.set(data.user!.id, identity);

      const { data: visible } = await supabase!.from("profiles").select("id,full_name");
      expect(visible!.every((p) => p.id === data.user!.id)).toBe(true);
      await supabase!.auth.signOut();
    });
  }

  it("two accounts have distinct identities", () => {
    const values = [...seen.values()];
    expect(values.length).toBe(2);
    expect(values[0].fullName).not.toBe(values[1].fullName);
    if (values[0].membershipId !== "Not yet assigned" && values[1].membershipId !== "Not yet assigned") {
      expect(values[0].membershipId).not.toBe(values[1].membershipId);
    }
  });
});
