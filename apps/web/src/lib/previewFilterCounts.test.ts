import { describe, expect, it } from "vitest";
import type { PreviewDiff } from "./previewDiff";
import { filterCounts, presetKey } from "./previewFilterCounts";
import { viewSelection } from "./previewTreeView";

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

const ALL_VIEW = viewSelection("all", []);

describe("filterCounts", () => {
  it("gives every row its visible count and its total", () => {
    const { rows } = filterCounts(diff(), []);
    expect(rows.get("edited")).toMatchObject({ total: 3, visible: 3 });
    expect(rows.get("unchanged")).toEqual({ total: 3, visible: 0, deltas: {} });
    expect(rows.get("retitled")).toMatchObject({ total: 2, visible: 2 });
    expect(rows.get(presetKey("All"))).toMatchObject({ total: 9, visible: 6 });
    expect(rows.get(presetKey("Atlas Post-Edit"))).toMatchObject({ total: 8, visible: 5 });
    expect(rows.get("main-also-changed")).toEqual({ total: null, visible: null, deltas: {} });
  });

  it("gives each row what each refinement would take from its visible count", () => {
    const { rows, totals } = filterCounts(diff(), []);
    expect(rows.get("edited")?.deltas).toEqual({ "no-renumbered": 2, retitled: 2, "identity-swap": 3, "reused-slot": 3 });
    expect(rows.get("new")?.deltas).toEqual({ retitled: 1, "identity-swap": 2, "reused-slot": 2 });
    expect(rows.get("edited")?.deltas["main-also-changed"]).toBeUndefined();
    expect(totals.get("retitled")).toBe(4);
    expect(totals.get("no-renumbered")).toBe(2);
  });

  it("a ticked refinement gives documents back when unticked", () => {
    const { rows, totals } = filterCounts(diff(), ["edited", "no-renumbered"]);
    expect(rows.get("edited")).toEqual({ total: 3, visible: 1, deltas: { "no-renumbered": -2, "identity-swap": 1, "reused-slot": 1 } });
    expect(totals.get("no-renumbered")).toBe(-2);
  });

  it("in All, a Changed Only Filters row would take all of Unchanged; a Hide changes row would not", () => {
    const { rows } = filterCounts(diff(), ALL_VIEW);
    expect(rows.get("unchanged")?.visible).toBe(3);
    expect(rows.get("unchanged")?.deltas.retitled).toBe(3);
    expect(rows.get("unchanged")?.deltas["no-renumbered"]).toBeUndefined();
    expect(rows.get(presetKey("All"))?.deltas.retitled).toBe(7);
  });
});
