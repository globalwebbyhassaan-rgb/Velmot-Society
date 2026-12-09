import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn();
vi.mock("../src/lib/supabase", () => ({
  supabase: { rpc: (...args: unknown[]) => rpc(...args) },
  isSupabaseConfigured: true,
}));

import { promoteMemberToGrandmaster } from "../src/lib/adminActions";

describe("promoteMemberToGrandmaster", () => {
  beforeEach(() => rpc.mockReset());

  it("calls promote_to_grandmaster with the selected member UUID", async () => {
    rpc.mockResolvedValue({ error: null });
    const result = await promoteMemberToGrandmaster("11111111-2222-3333-4444-555555555555");
    expect(rpc).toHaveBeenCalledWith("promote_to_grandmaster", {
      target_user_id: "11111111-2222-3333-4444-555555555555",
    });
    expect(result).toEqual({ error: null });
  });

  it("returns the server error message on failure", async () => {
    rpc.mockResolvedValue({ error: { message: "Only Grandmasters can promote members" } });
    const result = await promoteMemberToGrandmaster("11111111-2222-3333-4444-555555555555");
    expect(result).toEqual({ error: "Only Grandmasters can promote members" });
  });
});
