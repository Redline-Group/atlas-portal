import { describe, expect, it } from "vitest";
import type { AtlasNode } from "../types";
import { extractKv } from "./paramExtract";

const node = (content: string) => ({ id: "u", doc_no: "A.1", title: "Spark Savings USDT on Arbitrum", type: "Core", content }) as AtlasNode;

describe("extractKv: two limits on one line", () => {
  it("emits a maxAmount row and a slope row under normalized names, sharing the line as context", () => {
    const line = "- Take rate limit: 10,000,000 USDT0 maximum and 200,000,000 USDT0 per day";
    const rows = extractKv(node(`The current parameters are:\n\n${line}\n- Max yield: 6%`));
    expect(rows.map((r) => [r.name, r.value, r.unit, r.num])).toEqual([
      ["take rate limit maxamount", "10,000,000 USDT0", "USDT0", 10_000_000],
      ["take rate limit slope", "200,000,000 USDT0 per day", "USDT0 per day", 200_000_000],
      ["max yield", "6%", "%", 6],
    ]);
    expect(rows[0].context).toBe(line);
    expect(rows[1].context).toBe(line);
  });

  it("emits nothing for a compound line with a part that does not parse", () => {
    expect(extractKv(node("- Aggregate: `maxAmount`: 25,000,000 (normalized), `slope`: 25,000,000 (normalized) per day"))).toEqual([]);
  });
});
