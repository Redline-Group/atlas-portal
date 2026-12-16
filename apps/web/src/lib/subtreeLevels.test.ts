import { describe, expect, it } from "vitest";
import type { AtlasNode } from "@/types";
import { decadeFill, describeLevels, magnitude, meterSteps, pairLevels, subtreeLevels } from "./subtreeLevels";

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

describe("pairLevels", () => {
  it("sums each pair of levels, the last one alone when the count is odd", () => {
    expect(pairLevels([1, 2, 3, 4, 5], 8)).toEqual([3, 7, 5]);
  });

  it("puts anything past the last slot into it", () => {
    expect(pairLevels([1, 1, 1, 1, 1, 1, 1], 2)).toEqual([2, 5]);
  });
});

it("describes the levels in words", () => {
  expect(describeLevels([2, 30])).toBe("32 documents inside: 2 at level 1, 30 at level 2");
});

describe("meterSteps", () => {
  it("has no squares for no documents", () => {
    expect(meterSteps(0, 5)).toEqual([]);
  });

  it("fills a square through the base, then keeps it full and starts the next", () => {
    expect(meterSteps(3, 5)).toEqual([3]);
    expect(meterSteps(5, 5)).toEqual([5]);
    expect(meterSteps(6, 5)).toEqual([5, 1]);
    expect(meterSteps(30, 5)).toEqual([5, 5]);
    expect(meterSteps(31, 5)).toEqual([5, 5, 1]);
  });

  it("fills five squares at 3,905 and needs a sixth after", () => {
    expect(meterSteps(3905, 5)).toEqual([5, 5, 5, 5, 5]);
    expect(meterSteps(3906, 5)).toHaveLength(6);
  });
});
