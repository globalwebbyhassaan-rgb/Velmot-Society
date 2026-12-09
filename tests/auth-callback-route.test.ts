import { describe, it, expect } from "vitest";
import { isAuthCallbackHash } from "../src/lib/router";

describe("Supabase auth callback routing", () => {
  it("recognises token and error fragments", () => {
    expect(isAuthCallbackHash("access_token=abc&refresh_token=def&type=signup")).toBe(true);
    expect(isAuthCallbackHash("error=access_denied&error_description=denied")).toBe(true);
    expect(isAuthCallbackHash("")).toBe(false);
    expect(isAuthCallbackHash("/dashboard")).toBe(false);
    expect(isAuthCallbackHash("/admin/members")).toBe(false);
  });
});
