import { describe, it, expect, vi, beforeEach } from "vitest";

const signUp = vi.fn();
const rpc = vi.fn();
vi.mock("../src/lib/supabase", () => ({
  supabase: {
    auth: { signUp: (...args: unknown[]) => signUp(...args) },
    rpc: (...args: unknown[]) => rpc(...args),
  },
  isSupabaseConfigured: true,
}));

import { AuthProvider, useAuth, PRODUCTION_SITE_URL, AUTH_REDIRECT_URL } from "../src/lib/auth";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

function Capture({ onReady }: { onReady: (auth: ReturnType<typeof useAuth>) => void }) {
  const auth = useAuth();
  onReady(auth);
  return null;
}

describe("email confirmation redirect", () => {
  beforeEach(() => {
    signUp.mockReset();
    rpc.mockReset();
    rpc.mockResolvedValue({ error: { message: "stop after signup" } });
  });

  it("uses the production Vercel URL", () => {
    expect(PRODUCTION_SITE_URL).toBe("https://velmot-society-01.vercel.app/");
    expect(AUTH_REDIRECT_URL).toBe("https://velmot-society-01.vercel.app/");
    expect(AUTH_REDIRECT_URL).not.toContain("localhost");
  });

  it("passes emailRedirectTo to supabase.auth.signUp without localhost", async () => {
    signUp.mockResolvedValue({ data: { user: { id: "u1", email: "member@example.com" }, session: null }, error: null });
    let auth: ReturnType<typeof useAuth> | null = null;
    renderToStaticMarkup(createElement(AuthProvider, null, createElement(Capture, { onReady: (a) => { auth = a; } })));
    expect(auth).toBeTruthy();
    const result = await auth!.signUp("member@example.com", "StrongPass123!", {
      fullName: "Test Member",
      application: {
        candidateName: "Test Member",
        email: "member@example.com",
        statement: "A statement long enough to satisfy validation.",
      },
    });
    expect(result.error).not.toBeNull();
    expect(signUp).toHaveBeenCalledTimes(1);
    const options = signUp.mock.calls[0][0].options;
    expect(options.emailRedirectTo).toBe("https://velmot-society-01.vercel.app/");
    expect(JSON.stringify(options)).not.toContain("localhost");
  });
});
