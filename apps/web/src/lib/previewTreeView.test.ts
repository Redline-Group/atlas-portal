import { describe, expect, it } from "vitest";
import type { PreviewDiff } from "./previewDiff";
import { treeHidden, treeShowsRemoved, viewFor, viewSelection } from "./previewTreeView";
import { toggleFilter } from "./previewFilterTicks";

function diff(over: Partial<PreviewDiff> = {}): PreviewDiff {
  return {
    added: new Set(["n1"]),
    changed: new Set(["e1", "r1"]),
    removed: new Set(["x1"]),
    unchanged: new Set(["u1"]),
    renumbered: {},
    renumberedOnly: new Set(["r1"]),
    retitled: { e1: ["Old", "New"] },
    retyped: {},
    reusedSlot: {},
    identitySwap: {},
    formerUuid: {},
    ...over,
  };
}

describe("viewFor", () => {
  it("All four kinds is the All view; without Removed it is Atlas Post-Edit", () => {
    expect(viewFor(["unchanged", "new", "edited", "removed"], diff())).toEqual({ subset: null, change: [] });
    expect(viewFor(["unchanged", "new", "edited"], diff())).toEqual({ subset: "merged", change: [] });
  });

  it("a bundle with no removed record reaches All with three kinds", () => {
    expect(viewFor(["unchanged", "new", "edited"], diff({ removed: undefined }))).toEqual({ subset: null, change: [] });
  });

  it("any other selection with Unchanged is the tree view with it stored", () => {
    expect(viewFor(["unchanged", "new"], diff())).toEqual({ subset: "merged", change: ["unchanged", "new"] });
    const flagged = ["unchanged", "new", "edited", "removed", "retitled"] as const;
    expect(viewFor([...flagged], diff())).toEqual({ subset: "merged", change: [...flagged] });
  });

  it("without Unchanged it is the changed list", () => {
    expect(viewFor([], diff())).toEqual({ subset: "changed", change: [] });
    expect(viewFor(["new"], diff())).toEqual({ subset: "changed", change: ["new"] });
  });
});

describe("menu round trips", () => {
  const all = viewSelection("all", []);
  it("the All view shows all four kinds; unticking Removed lands on Atlas Post-Edit", () => {
    expect(all).toEqual(["unchanged", "new", "edited", "removed"]);
    expect(viewFor(toggleFilter(all, "removed", false, diff()), diff())).toEqual({ subset: "merged", change: [] });
  });

  it("unticking Unchanged from All is Changed only; ticking it back from Changed only is All", () => {
    expect(viewFor(toggleFilter(all, "unchanged", false, diff()), diff())).toEqual({ subset: "changed", change: [] });
    const changedOnly = viewSelection("changed", []);
    expect(viewFor(toggleFilter(changedOnly, "unchanged", true, diff()), diff())).toEqual({ subset: null, change: [] });
  });

  it("the tree view's default shows Unchanged, New and Modified", () => {
    expect(viewSelection("tree", [])).toEqual(["unchanged", "new", "edited"]);
    expect(viewSelection("tree", ["retitled"])).toEqual(["unchanged", "new", "edited", "retitled"]);
  });
});

describe("treeHidden", () => {
  it("hides the removed docs by default, and every unticked kind", () => {
    expect([...treeHidden(diff(), [])]).toEqual(["x1"]);
    expect([...treeHidden(diff(), ["unchanged"])].sort()).toEqual(["e1", "n1", "r1", "x1"]);
  });

  it("a flag narrows only the changes", () => {
    expect([...treeHidden(diff(), ["unchanged", "new", "edited", "retitled"])].sort()).toEqual(["n1", "r1", "x1"]);
  });

  it("knows when the view shows a removed doc", () => {
    expect(treeShowsRemoved(diff(), [])).toBe(false);
    expect(treeShowsRemoved(diff(), ["unchanged", "removed"])).toBe(true);
  });
});
