import { describe, expect, it } from "vitest";
import type { PreviewDiff } from "./previewDiff";
import { kindCounts } from "./previewFilterCounts";

function diff(): PreviewDiff {
  return {
    added: new Set(["n1", "n2"]),
    changed: new Set(["e1", "r1", "r2"]),
    removed: new Set(["x1"]),
    unchanged: new Set(["u1", "u2", "u3"]),
    renumbered: {},
    renumberedOnly: new Set(["r1", "r2"]),
    retitled: { e1: ["Old", "New"], n1: ["", "New"] },
    retyped: {},
    reusedSlot: {},
    identitySwap: {},
    formerUuid: {},
  };
}

describe("kindCounts", () => {
  it("counts each kind and what each refinement would take away", () => {
    const c = kindCounts(diff(), ["new", "edited", "removed"]);
    expect(c.get("edited")).toEqual({ count: 3, deltas: { "no-renumbered": 2, retitled: 2, "identity-swap": 3, "reused-slot": 3 } });
    expect(c.get("new")).toEqual({ count: 2, deltas: { retitled: 1, "identity-swap": 2, "reused-slot": 2 } });
    expect(c.get("removed")).toEqual({ count: 1, deltas: { retitled: 1, "identity-swap": 1, "reused-slot": 1 } });
    expect(c.get("unchanged")).toEqual({ count: 3, deltas: {} });
  });

  it("gives no delta for a refinement the bundle cannot answer", () => {
    expect(kindCounts(diff(), []).get("edited")?.deltas["main-also-changed"]).toBeUndefined();
  });

  it("counts under ticked refinements, and unticking one gives docs back", () => {
    const c = kindCounts(diff(), ["edited", "no-renumbered"]);
    expect(c.get("edited")).toEqual({ count: 1, deltas: { "no-renumbered": -2, "identity-swap": 1, "reused-slot": 1 } });
  });
});

describe("kindCounts with Unchanged ticked", () => {
  it("a Changed Only Filters row would take all of Unchanged; a Hide changes row would not", () => {
    const c = kindCounts(diff(), ["unchanged", "new", "edited"]);
    expect(c.get("unchanged")?.deltas.retitled).toBe(3);
    expect(c.get("unchanged")?.deltas["no-renumbered"]).toBeUndefined();
  });

  it("an already ticked row has no Unchanged delta", () => {
    expect(kindCounts(diff(), ["unchanged", "retitled"]).get("unchanged")?.deltas.retitled).toBeUndefined();
  });
});
