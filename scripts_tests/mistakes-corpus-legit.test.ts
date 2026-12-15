// The template-divergence detector must not report artifacts that legitimately
// differ. Each case is a kind of veto the reviews used to write by hand.
import { describe, expect, it } from "vitest";
import { templateDivergence } from "../scripts/lib/mistakes-corpus.mjs";
import type { MistakeSweepNode } from "../scripts/lib/mistakes-sweep.mjs";

type N = MistakeSweepNode;
const NAMES = ["Spark", "Grove", "Keel", "Skybase", "Obex", "Pattern", "Osero", "Launch Agent 7"];
const node = (doc_no: string, title: string, content = ""): N => ({ id: doc_no, doc_no, title, type: "Core", content, contentHash: "" });

/** Eight artifacts with one sentence at slot .2.9.1, and the child titles `kids` gives each. */
function artifacts(sentence: (agent: string, i: number) => string, kids: (i: number) => string[] = () => []): N[] {
  return NAMES.flatMap((n, k) => {
    const i = k + 1;
    const doc = `A.6.1.1.${i}.2.9.1`;
    return [node(`A.6.1.1.${i}`, n), node(doc, "Rate Limits", sentence(n, i)), ...kids(i).map((t, j) => node(`${doc}.${j + 1}`, t))];
  });
}
const split = <T,>(i: number, a: T, b: T): T => (i <= 4 ? a : b);

describe("template divergence: what the artifacts may legitimately differ in", () => {
  it("still reports a lowercase word that drifted", () => {
    const rows = templateDivergence(artifacts((a, i) => `A ${a} holder must hold at least 1% of the ${split(i, "total", "circulating")} token supply to submit.`));
    expect(rows).toHaveLength(1);
  });

  it("still reports and against or", () => {
    const rows = templateDivergence(artifacts((a, i) => `The ${a} Facilitator ${split(i, "and", "or")} the Operational Executor Agent must approve each change to this Instance.`));
    expect(rows).toHaveLength(1);
  });

  it("ignores each artifact naming its own executor agent", () => {
    const rows = templateDivergence(artifacts((a, i) => `The ${a} Agent Artifact names ${split(i, "Amatsu", "Ozone")} as the Operational Executor Agent for this Instance.`));
    expect(rows).toHaveLength(0);
  });

  it("ignores singular against plural and a reordered phrase", () => {
    const plural = artifacts((a, i) => `The ${split(i, "Instance", "Instances")} of the ${a} Allocation System with Active Status are stored herein for review.`);
    const reorder = artifacts((a, i) => `The ${split(i, "Instances of the Primitive", "Primitive Instances")} for ${a} with Active Status are stored herein for later review.`);
    expect(templateDivergence(plural)).toHaveLength(0);
    expect(templateDivergence(reorder)).toHaveLength(0);
  });

  it("ignores wording that each artifact's own child titles bear out", () => {
    const say = (a: string, i: number) => `The current maxAmount and slope for the ${a} conduit ${split(i, "inflow/outflow", "deposit and withdrawal")} are defined in the subdocuments herein.`;
    const own = (i: number) => split(i, ["Inflow Rate Limit", "Outflow Rate Limit"], ["Deposit Rate Limit", "Withdrawal Rate Limit"]);
    expect(templateDivergence(artifacts(say, own))).toHaveLength(0);
    // The same words with children that do not say them is drift.
    expect(templateDivergence(artifacts(say, () => ["Inflow Rate Limit", "Outflow Rate Limit"]))).toHaveLength(1);
  });

  it("never explains away a moved number with child titles", () => {
    const say = (a: string, i: number) => `The ${a} conduit rate limit for deposit is ${split(i, "10", "20")} million per day as defined in the subdocuments herein.`;
    expect(templateDivergence(artifacts(say, () => ["Deposit Rate Limit 20"]))).toHaveLength(1);
  });

  it("drops a row a document finding on the odd artifact already reports", () => {
    const say = (a: string, i: number) => `The documents herein define the scope of ${i === 2 ? "groves" : `${a}'s`} Liquidity Layer for the purposes of this Instance.`;
    const quote = "define the scope of groves Liquidity Layer";
    expect(templateDivergence(artifacts(say))).toHaveLength(1);
    expect(templateDivergence(artifacts(say), { findings: [{ uuid: "A.6.1.1.2.2.9.1", quote }] })).toHaveLength(0);
  });
});
