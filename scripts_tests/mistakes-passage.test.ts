import { describe, expect, it } from "vitest";
import { onePerPassage, samePassage } from "../scripts/lib/mistakes-passage.ts";

const row = (category: string, quote: string, severity = "high", uuid: string | null = "d1") => ({ uuid, category, quote, severity });

describe("samePassage", () => {
  it("matches by containment or a shared run, not by a short common word", () => {
    expect(samePassage("at the proscribed conversion rate", "the  proscribed conversion rate listed in the Atlas")).toBe(true);
    expect(samePassage("the rate", "an entirely different sentence about the rate of change")).toBe(true);
    expect(samePassage("holders of the token must convert", "the Facilitator may veto a proposal")).toBe(false);
  });
});

describe("onePerPassage", () => {
  it("keeps one row when one category quotes one passage twice", () => {
    const out = onePerPassage([row("grammar", "More detailed instructions on the code", "medium"), row("grammar", "More detailed instructions on the code to execute this, see")]);
    expect(out).toEqual([row("grammar", "More detailed instructions on the code to execute this, see")]);
  });

  it("keeps two defects of different kinds in one sentence", () => {
    const rows = [row("grammar", "Governmental Agency Supportive documentation is highly sensible."), row("wrong-word", "Supportive documentation is highly sensible.")];
    expect(onePerPassage(rows)).toEqual(rows);
  });

  it("keeps the same passage in two documents, and leaves corpus rows alone", () => {
    const rows = [row("typo", "the same sentence"), row("typo", "the same sentence", "high", "d2"), row("structural", "x", "high", null), row("structural", "x", "high", null)];
    expect(onePerPassage(rows)).toEqual(rows);
  });

  it("keeps the survivors in their original order", () => {
    const rows = [row("typo", "first passage here", "low"), row("markdown", "another passage"), row("typo", "first passage here, longer")];
    expect(onePerPassage(rows).map((r) => r.quote)).toEqual(["another passage", "first passage here, longer"]);
  });
});
