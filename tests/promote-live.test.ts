import { describe, it, expect } from "vitest";
import { supabase } from "../src/lib/supabase";
import { promoteMemberToGrandmaster } from "../src/lib/adminActions";

const email = process.env.VITEST_MEMBER_EMAIL;
const password = process.env.VITEST_MEMBER_PASSWORD;

if (!supabase) throw new Error("Supabase not configured");

describe("promote_to_grandmaster live", () => {
  it("denies an ordinary member with the server's authorization message", async () => {
    if (!email || !password) throw new Error("Set member credentials");
    const { data, error } = await supabase!.auth.signInWithPassword({ email, password });
    expect(error).toBeNull();
    const result = await promoteMemberToGrandmaster(data.user!.id);
    expect(result.error).toMatch(/Only Grandmasters can promote members/i);
    await supabase!.auth.signOut();
  });
});
