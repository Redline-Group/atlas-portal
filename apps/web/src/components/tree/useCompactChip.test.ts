// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { nextCompact } from "./useCompactChip";

// A bar laid out with the given widths; jsdom does no layout, so they are set by hand.
function bar({ labelFull, labelBox, spacer }: { labelFull: number; labelBox: number; spacer: number }) {
  const root = document.createElement("div");
  root.innerHTML = '<span data-tree-filter-label=""></span><div data-tree-bar-spacer=""></div>';
  const set = (sel: string, prop: string, v: number) =>
    Object.defineProperty(root.querySelector(sel)!, prop, { value: v, configurable: true });
  set("[data-tree-filter-label]", "scrollWidth", labelFull);
  set("[data-tree-filter-label]", "clientWidth", labelBox);
  set("[data-tree-bar-spacer]", "clientWidth", spacer);
  return root;
}

describe("nextCompact", () => {
  it("stays whole while the Filter label fits", () => {
    expect(nextCompact(false, bar({ labelFull: 80, labelBox: 80, spacer: 0 }), 50)).toBe(false);
  });

  it("drops to the number once the Filter label is cut off", () => {
    expect(nextCompact(false, bar({ labelFull: 120, labelBox: 80, spacer: 0 }), 50)).toBe(true);
  });

  it("stays a number until the free space holds the word, then turns whole", () => {
    expect(nextCompact(true, bar({ labelFull: 80, labelBox: 80, spacer: 40 }), 50)).toBe(true);
    expect(nextCompact(true, bar({ labelFull: 80, labelBox: 80, spacer: 60 }), 50)).toBe(false);
  });
});
