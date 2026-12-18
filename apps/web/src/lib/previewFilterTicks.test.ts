import { describe, expect, it } from "vitest";
import type { PreviewDiff } from "./previewDiff";
import { isLastTicked, tickedFilters, toggleFilter } from "./previewFilterTicks";
import { filterPreviewDocs, type PreviewFilterId } from "./previewFilters";

function diff(over: Partial<PreviewDiff> = {}): PreviewDiff {
  return {
    added: new Set(["n1"]),
    changed: new Set(["e1", "r1"]),
    removed: new Set(["x1"]),
    renumbered: { r1: ["A.1", "A.2"] },
    renumberedOnly: new Set(["r1"]),
    retitled: { e1: ["Old", "New"] },
    retyped: {},
    reusedSlot: {},
    identitySwap: {},
    formerUuid: {},
    ...over,
  };
}

describe("preview filter ticks", () => {
  it("New + Modified + Removed is every change", () => {
    expect(filterPreviewDocs(diff(), ["new", "edited", "removed"])).toEqual(filterPreviewDocs(diff(), []));
    expect(filterPreviewDocs(diff(), []).has("x1")).toBe(true);
  });

  it("Changed only shows every kind ticked, and no exclusion or flag", () => {
    expect(tickedFilters([])).toEqual(["new", "edited", "removed"]);
    expect(tickedFilters(["identity-swap"])).toEqual(["new", "edited", "removed", "identity-swap"]);
  });

  it("ticking Hide changes › Renumber-only changes stores it; unticking clears it", () => {
    expect(toggleFilter([], "no-renumbered", true, diff())).toEqual(["no-renumbered"]);
    expect(toggleFilter(["no-renumbered"], "no-renumbered", false, diff())).toEqual([]);
    expect(tickedFilters(["no-renumbered"])).toEqual(["new", "edited", "removed", "no-renumbered"]);
  });

  it("ticking a kind back unticks the refinements that narrowed it, and only those", () => {
    // Modified is dashed: Renumber-only hides r1, Retitled keeps only e1. Click once to untick, once to tick.
    const dashed: PreviewFilterId[] = ["no-renumbered", "retitled"];
    const off = toggleFilter(dashed, "edited", false, diff());
    expect(off).toEqual(["new", "removed", "no-renumbered", "retitled"]);
    expect(toggleFilter(off, "edited", true, diff())).toEqual([]);
    // Renumber-only touches no New document, so ticking New keeps it.
    expect(toggleFilter(["edited", "removed", "no-renumbered"], "new", true, diff())).toEqual(["no-renumbered"]);
  });

  it("unticking a kind stores the others; ticking it back stores Changed only", () => {
    expect(toggleFilter([], "new", false, diff())).toEqual(["edited", "removed"]);
    expect(toggleFilter(["edited", "removed"], "new", true, diff())).toEqual([]);
  });

  it("toggling a kind keeps an exclusion, and toggling a flag keeps the kinds", () => {
    expect(toggleFilter(["no-renumbered"], "new", false, diff())).toEqual(["edited", "removed", "no-renumbered"]);
    expect(toggleFilter(["edited"], "retitled", true, diff())).toEqual(["edited", "retitled"]);
  });

  it("ticking a Changed Only Filters row unticks Unchanged; ticking Unchanged back keeps the row", () => {
    expect(toggleFilter(["unchanged", "new", "edited"], "retitled", true, diff())).toEqual(["new", "edited", "retitled"]);
    expect(toggleFilter(["unchanged", "new", "edited", "removed"], "retitled", true, diff())).toEqual(["retitled"]);
    expect(toggleFilter(["retitled"], "unchanged", true, diff())).toEqual(["unchanged", "new", "edited", "removed", "retitled"]);
  });

  it("ticking a Hide changes row leaves Unchanged ticked", () => {
    expect(toggleFilter(["unchanged", "new", "edited"], "no-renumbered", true, diff())).toEqual(["unchanged", "new", "edited", "no-renumbered"]);
  });

  it("locks the last ticked kind, never a flag", () => {
    expect(isLastTicked("edited", ["edited"], diff())).toBe(true);
    expect(isLastTicked("edited", [], diff())).toBe(false);
    expect(isLastTicked("no-renumbered", [], diff())).toBe(false);
  });
});
