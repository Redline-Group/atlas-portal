import { describe, expect, it } from "vitest";
import { lineDiff } from "@/lib/diffCore";
import type { DiffLine } from "@/lib/history";
import { alignTexts, changedInk, repairPairs } from "./diffPairing";

const EDITED = "The Facilitator must publish the report within five days of the vote.";
const EDITED_NOW = "The Facilitator must publish the report within ten days of the vote.";
const NEW = "Every Prime Agent keeps a public registry of its Rate Limits.";

describe("repairPairs", () => {
  it("returns nothing for a malformed payload", () => {
    expect(repairPairs("bad" as unknown as DiffLine[])).toEqual([]);
  });

  it("sets an edited line against its own old text when a paragraph went in above it", () => {
    const stored = lineDiff(["Intro.", "", EDITED].join("\n"), ["Intro.", "", NEW, "", EDITED_NOW].join("\n"));
    const repaired = repairPairs(stored);
    expect(changedInk(repaired)).toBeLessThan(changedInk(stored));
    expect(repaired).toContainEqual(["+", NEW]);
    expect(repaired).toContainEqual([
      "~",
      [["=", "The Facilitator must publish the report within "], ["-", "five"], ["+", "ten"], ["=", " days of the vote."]],
    ]);
  });

  it("leaves a diff alone when its pairs are already the best ones", () => {
    const stored = lineDiff(`${EDITED}\nTail.`, `${EDITED_NOW}\nTail.`);
    expect(repairPairs(stored)).toEqual(stored);
  });

  it("never pairs across shared text or a gap", () => {
    const lines: DiffLine[] = [["-", EDITED], ["=", "Shared."], ["+", EDITED_NOW], ["…"], ["-", NEW]];
    expect(repairPairs(lines)).toEqual(lines);
  });
});

describe("alignTexts", () => {
  it("returns every text once, in order, and pairs only related ones", () => {
    expect(alignTexts([EDITED, "Gone entirely."], [NEW, EDITED_NOW])).toEqual([
      { new: NEW },
      { old: EDITED, new: EDITED_NOW },
      { old: "Gone entirely." },
    ]);
  });
});
