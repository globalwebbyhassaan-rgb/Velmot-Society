import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MembershipCardVisual } from "../src/pages/Member";
import { membershipIdentity } from "../src/lib/membership";

describe("membership card rendering", () => {
  it("prominently renders full name, rank, membership ID and joined date", () => {
    const identity = membershipIdentity({
      full_name: "Grandmaster Example",
      rank: "grandmaster",
      membership_id: "GM-2026-001",
      joined_at: "2026-01-15",
    });
    const html = renderToStaticMarkup(
      createElement(MembershipCardVisual, {
        flipped: false,
        name: identity.fullName,
        mid: identity.membershipId === "Not yet assigned" ? "" : identity.membershipId,
        rank: identity.rank,
        since: identity.joinedDate,
      })
    );
    expect(html).toContain("Grandmaster Example");
    expect(html).toContain("Grandmaster");
    expect(html).toContain("GM-2026-001");
    expect(html).toContain("January 15, 2026");
    expect(html).not.toContain("Under Review");
    expect(html).not.toContain("UNDER REVIEW");
  });

  it("does not invent an ID when the profile has none", () => {
    const identity = membershipIdentity({ full_name: "Member Two", rank: "squire", membership_id: null, joined_at: null });
    const html = renderToStaticMarkup(
      createElement(MembershipCardVisual, {
        flipped: false, name: identity.fullName, mid: "", rank: identity.rank, since: identity.joinedDate,
      })
    );
    expect(html).toContain("NOT YET ASSIGNED");
    expect(html).toContain("Not yet recorded");
  });
});
