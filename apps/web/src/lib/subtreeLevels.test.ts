import { describe, expect, it } from "vitest";
import type { AtlasNode } from "@/types";
import { carryDigits, decadeFill, describeLevels, foldLevels, magnitude, subtreeLevels } from "./subtreeLevels";

const n = (id: string) => ({ id }) as AtlasNode;

describe("subtreeLevels", () => {
  const byParent = new Map<string | null, AtlasNode[]>([
    [null, [n("a")]],
    ["a", [n("b"), n("c")]],
    ["b", [n("d"), n("e"), n("f")]],
    ["d", [n("g")]],
  ]);

  it("counts descendants per level below each document", () => {
    const levels = subtreeLevels(byParent);
    expect(levels.get("a")).toEqual([2, 3, 1]);
    expect(levels.get("b")).toEqual([3, 1]);
    expect(levels.get("d")).toEqual([1]);
  });

  it("gives childless documents no entry", () => {
    expect(subtreeLevels(byParent).has("c")).toBe(false);
  });

  it("reuses the result for the same tree", () => {
    expect(subtreeLevels(byParent)).toBe(subtreeLevels(byParent));
  });
});

describe("log scale", () => {
  it("steps magnitude at each power of ten", () => {
    expect([0, 1, 9, 10, 99, 100, 999, 1000].map(magnitude)).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
  });

  it("reads fill as the share of the decade", () => {
    expect(decadeFill(500)).toBe(0.5);
    expect(decadeFill(5)).toBe(0.5);
    expect(decadeFill(10)).toBe(0.1);
  });
});

describe("foldLevels", () => {
  it("leaves a short stack alone", () => {
    expect(foldLevels([4, 2], 5)).toEqual({ levels: [4, 2], folded: false });
  });

  it("sums the deeper levels into the last slot", () => {
    expect(foldLevels([1, 2, 3, 4, 5, 6, 7], 5)).toEqual({ levels: [1, 2, 3, 4, 18], folded: true });
  });
});

it("describes the levels in words", () => {
  expect(describeLevels([2, 30])).toBe("32 documents inside: 2 at level 1, 30 at level 2");
});

describe("carryDigits", () => {
  it("brightens one square to the base, then dims it and bumps the next", () => {
    expect(carryDigits(0, 5)).toEqual([]);
    expect(carryDigits(5, 5)).toEqual([5]);
    expect(carryDigits(6, 5)).toEqual([1, 1]);
    expect(carryDigits(30, 5)).toEqual([5, 5]);
    expect(carryDigits(31, 5)).toEqual([1, 1, 1]);
  });

  it("fills five squares at 3,905 and needs a sixth after", () => {
    expect(carryDigits(3905, 5)).toEqual([5, 5, 5, 5, 5]);
    expect(carryDigits(3906, 5)).toHaveLength(6);
  });
});
