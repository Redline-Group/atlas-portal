import { describe, expect, it } from "vitest";
import { wordDiff } from "@/lib/diffCore";
import { groupDiff } from "./diffGrain";

/** The phrase stop, with removed text as [-…-] and added text as {+…+}. */
const phrases = (old: string, next: string) =>
  groupDiff([["~", wordDiff(old, next)]], "phrase")
    .flatMap((line) => (line[0] === "~" ? line[1] : []))
    .map(([op, text]) => (op === "-" ? `[-${text}-]` : op === "+" ? `{+${text}+}` : text))
    .join("");

describe("the phrase stop", () => {
  it("shows the whole phrase around a single changed word", () => {
    expect(phrases("Publish it within five days of the vote.", "Publish it within ten days of the vote.")).toBe(
      "Publish it [-within five days-]{+within ten days+} of the vote.",
    );
  });

  it("joins changed phrases a few words apart, and never across the end of a sentence", () => {
    expect(phrases("Reviews of edits end in a week.", "Checks of edits end in a month.")).toBe(
      "[-Reviews of edits end in a week-]{+Checks of edits end in a month+}.",
    );
    expect(phrases("It ends now. Then it starts.", "It ends later. Next it starts.")).toBe(
      "[-It ends now-]{+It ends later+}. [-Then it starts-]{+Next it starts+}.",
    );
  });

  it("does not mark kept text between two added phrases", () => {
    expect(phrases("Count the vote, then close it.", "On Monday, Count the vote, in full, then close it.")).not.toContain("[-");
  });

  it("stops at punctuation and at a dash", () => {
    expect(phrases("On approval, funds move slowly — in full.", "On approval, funds move quickly — in full.")).toBe(
      "On approval, [-funds move slowly-]{+funds move quickly+} — in full.",
    );
  });

  it("leaves unchanged punctuation and spaces beside an addition unmarked", () => {
    expect(phrases("The vote ends. The budget is paid.", "The vote ends (see below). The budget is paid.")).toBe(
      "The vote ends{+ (see below)+}. The budget is paid.",
    );
    expect(phrases("5% for Spark", "5% (fixed) for Spark")).toBe("5%{+ (fixed)+} for Spark");
  });

  it("keeps a changed space after a sentence out of that sentence", () => {
    expect(phrases("First sentence.  Second is old.", "First sentence. Second is new.")).toMatch(/^First sentence\.\[-/);
  });

  it("does not join across a sentence whose end is itself part of a change", () => {
    expect(phrases("It ends now! Then it starts.", "It ends now. Then he starts.")).toBe("It ends now[-!-]{+.+} [-Then it starts-]{+Then he starts+}.");
  });

  it("does not widen a phrase that was added whole", () => {
    expect(phrases("The signers act in turn.", "The signers act on each network in turn.")).toBe("The signers act{+ on each network+} in turn.");
  });

  it("shows a link's whole title, and not its address", () => {
    expect(phrases("See [A.1.8 - List Of Halos](abc-1).", "See [A.1.7 - List Of Halos](abc-1).")).toBe(
      "See [[-A.1.8 - List Of Halos-]{+A.1.7 - List Of Halos+}](abc-1).",
    );
  });

  it("keeps to one table cell, and to the value of a listed key", () => {
    expect(phrases("| Spark Prime | 50 USDS |", "| Spark Agent | 50 USDS |")).toBe("| [-Spark Prime-]{+Spark Agent+} | 50 USDS |");
    expect(phrases("- `maxAmount`: 50,000 USDC", "- `maxAmount`: 60,000 USDC")).toBe("- `maxAmount`: [-50,000 USDC-]{+60,000 USDC+}");
  });
});
