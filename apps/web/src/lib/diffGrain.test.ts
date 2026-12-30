import { describe, expect, it } from "vitest";
import { wordDiff } from "@/lib/diffCore";
import type { DiffLine } from "@/lib/history";
import { DIFF_UNITS, groupDiff, type DiffGrain } from "./diffGrain";
import { sideOf } from "./diffPairing";
import { refineProseDiff } from "./diffProse";

const at = (old: string, next: string, grain: DiffGrain) => groupDiff([["~", wordDiff(old, next)]], grain);

const OLD = "The Core Facilitator reviews the edit each week. The vote lasts three days.";
const NEW = "The Core Facilitator checks the full edit each month. The vote lasts three days.";

describe("groupDiff", () => {
  it("marks only the words that changed at the finest stop", () => {
    expect(at(OLD, NEW, "word")).toEqual([
      [
        "~",
        [
          ["=", "The Core Facilitator "],
          ["-", "reviews"],
          ["+", "checks"],
          ["=", " the"],
          ["+", " full"],
          ["=", " edit each "],
          ["-", "week"],
          ["+", "month"],
          ["=", ". The vote lasts three days."],
        ],
      ],
    ]);
  });

  it("joins changes a few words apart into one phrase", () => {
    expect(at(OLD, NEW, "phrase")).toEqual([
      [
        "~",
        [
          ["=", "The Core Facilitator "],
          ["-", "reviews the edit each week"],
          ["+", "checks the full edit each month"],
          ["=", ". The vote lasts three days."],
        ],
      ],
    ]);
  });

  it("does not join phrases across the end of a sentence", () => {
    const [line] = at("It ends now. Then it starts.", "It ends later. Next it starts.", "phrase");
    expect(line).toEqual(["~", [["=", "It ends "], ["-", "now"], ["+", "later"], ["=", ". "], ["-", "Then"], ["+", "Next"], ["=", " it starts."]]]);
  });

  it("shows a changed sentence whole, and leaves the others plain", () => {
    expect(at(OLD, NEW, "sentence")).toEqual([
      [
        "~",
        [
          ["-", "The Core Facilitator reviews the edit each week. "],
          ["+", "The Core Facilitator checks the full edit each month. "],
          ["=", "The vote lasts three days."],
        ],
      ],
    ]);
  });

  it("shows the old paragraph above the new one at the coarsest stop", () => {
    expect(at(OLD, NEW, "paragraph")).toEqual([["-", OLD], ["+", NEW]]);
  });

  it("does not mark kept text between two insertions", () => {
    const [line] = at("set `a` here", "set `a`, `b` here now", "phrase");
    expect((line[1] as [string, string][]).some(([op]) => op === "-")).toBe(false);
  });

  it("keeps a number whole when both ends of it changed", () => {
    expect(at("| a | 50,000,100 |", "| a | 60,000,200 |", "word")).toEqual([
      ["~", [["=", "| a | "], ["-", "50,000,100"], ["+", "60,000,200"], ["=", " |"]]],
    ]);
  });

  it("never treats a table row as sentences", () => {
    const [line] = at("| Ends. Then | 5 |", "| Ends. Then | 6 |", "sentence");
    expect(line).toEqual(["~", [["=", "| Ends. Then | "], ["-", "5"], ["+", "6"], ["=", " |"]]]);
  });

  it("is the per-sentence rule on auto", () => {
    const lines: DiffLine[] = [["~", wordDiff(OLD, NEW)]];
    expect(groupDiff(lines, "auto")).toEqual(refineProseDiff(lines));
  });

  it("keeps both texts whole at every stop", () => {
    for (const unit of DIFF_UNITS) {
      const lines = at(OLD, NEW, unit);
      const side = (op: "-" | "+") =>
        lines.map((l) => (l[0] === "~" ? sideOf(l[1], op) : l[0] === op ? l[1] : "")).join("");
      expect([side("-"), side("+")]).toEqual([OLD, NEW]);
    }
  });

  it("returns nothing for a malformed payload", () => {
    expect(groupDiff("bad" as unknown as DiffLine[], "word")).toEqual([]);
    const lines = [["~", "bad"], ["~", [null]], ["-", "Old."]] as unknown as DiffLine[];
    for (const grain of ["auto", ...DIFF_UNITS] as const) expect(groupDiff(lines, grain)).toEqual(lines);
  });
});
