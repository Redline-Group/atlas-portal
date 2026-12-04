// The Postgres store against a recording fake of db.ts's `sql`: the statements it
// sends and how it maps rows. Driver return types are not covered here; see CLAUDE.md.
import { afterAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { makeFakeSql } from "../briefings-sql-fake.ts";
import type { Report, Verdict } from "./types.ts";

const baseExports = { ...(await import("../db.ts")) };
const fake = makeFakeSql();
mock.module("../db.ts", () => ({ ...baseExports, sql: fake.sql }));

const { realStore } = await import("./store-pg.ts");

afterAll(() => void mock.module("../db.ts", () => baseExports));
beforeEach(() => fake.reset());

const C = "00000000-0000-4000-8000-00000000000c";
const reportRow = (id: string, over = {}) => ({
  id, created_at: "2026-11-01", message: "m", url: "u", node_id: null, app_commit: "a", atlas_commit: "b",
  user_agent: "ua", console: [{ level: "error", text: "boom" }], status: "triaged", cluster_id: C, ...over,
});
const clusterRow = { id: C, title: "T", summary: "S", category: "bug", severity: "high", issue_number: 7, issue_state: "open" };
const report = { id: "r1" } as Report;
const verdict = (over: Partial<Verdict> = {}): Verdict => ({ category: "bug", severity: "low", duplicateOf: null, title: "T", summary: "S", ...over });
const sent = (key: string) => fake.calls.filter((c) => c.text.includes(key));

describe("reads", () => {
  it("newReports maps rows to reports, and a non-array console to []", async () => {
    fake.script("WHERE f.status = 'new'", [reportRow("r1"), reportRow("r2", { console: "x" })]);
    const out = await realStore.newReports(5);
    expect(out[0]).toMatchObject({ id: "r1", createdAt: "2026-11-01", nodeId: null, appCommit: "a", clusterId: C, console: [{ text: "boom" }] });
    expect(out[1].console).toEqual([]);
    expect(sent("LIMIT")[0].params).toContain(5);
  });

  it("openClusters and issuedClusters map rows to clusters", async () => {
    fake.script("FROM feedback_cluster", [clusterRow]);
    expect(await realStore.openClusters()).toEqual([{ id: C, title: "T", summary: "S", category: "bug", severity: "high", issueNumber: 7, issueState: "open" }]);
    expect((await realStore.issuedClusters())[0].issueNumber).toBe(7);
  });

  it("dirtyClusters asks nothing more when no cluster is dirty", async () => {
    expect(await realStore.dirtyClusters()).toEqual([]);
    expect(sent("JOIN")).toHaveLength(0);
  });

  it("dirtyClusters groups members by cluster in one query", async () => {
    fake.script("WHERE dirty", [clusterRow]);
    fake.script("JOIN feedback_cluster", [reportRow("r1"), reportRow("r2", { cluster_id: "other" })]);
    const out = await realStore.dirtyClusters();
    expect(out.map((d) => d.members.map((m) => m.id))).toEqual([["r1"]]);
    expect(sent("JOIN")).toHaveLength(1);
  });

  it("loadSpend reads a number, 0 for an unseen month", async () => {
    expect(await realStore.loadSpend("2026-12")).toBe(0);
    fake.script("FROM feedback_triage_spend", [{ usd: "0.25" }]);
    expect(await realStore.loadSpend("2026-12")).toBe(0.25);
  });
});

describe("applyVerdict", () => {
  it("writes nothing for a row that is no longer new", async () => {
    expect(await realStore.applyVerdict(report, verdict(), "m", null)).toEqual({ written: false });
    expect(sent("feedback_cluster")).toHaveLength(0);
    expect(sent("UPDATE feedback")).toHaveLength(0);
  });

  it("files spam with no cluster", async () => {
    fake.script("FOR UPDATE", [{ "?column?": 1 }]);
    expect(await realStore.applyVerdict(report, verdict({ category: "spam" }), "m", 0.001)).toEqual({ written: true, clusterId: null });
    expect(sent("feedback_cluster")).toHaveLength(0);
    expect(sent("UPDATE feedback SET category")[0].params).toContain("spam");
  });

  it("joins a duplicate's cluster and rewrites its summary", async () => {
    fake.script("FOR UPDATE", [{ "?column?": 1 }]);
    expect(await realStore.applyVerdict(report, verdict({ duplicateOf: C }), "m", null)).toEqual({ written: true, clusterId: C });
    expect(sent("UPDATE feedback_cluster")).toHaveLength(1);
    expect(sent("UPDATE feedback SET category")[0].params).toContain("triaged");
  });

  it("opens a new cluster otherwise", async () => {
    fake.script("FOR UPDATE", [{ "?column?": 1 }]);
    fake.script("INSERT INTO feedback_cluster", [{ id: C }]);
    expect(await realStore.applyVerdict(report, verdict(), "m", null)).toEqual({ written: true, clusterId: C });
  });
});

describe("writes", () => {
  it("markIssued records the issue, then sets issued and duplicate", async () => {
    await realStore.markIssued(C, 9);
    expect(fake.calls.map((c) => c.text.includes("issue_number =") || c.text.includes("'duplicate'"))).toEqual([true, true]);
    expect(fake.calls[0].params).toContain(9);
  });

  it("closeCluster refiles unpublished members before closing the rest", async () => {
    await realStore.closeCluster(C);
    const texts = fake.calls.map((c) => c.text);
    expect(texts[1]).toContain("status = 'new', cluster_id = NULL");
    expect(texts[2]).toContain("status = 'closed'");
  });

  it("reopenCluster marks the cluster dirty and its closed members triaged", async () => {
    await realStore.reopenCluster(C);
    expect(fake.calls[0].text).toContain("dirty = true");
    expect(fake.calls[1].text).toContain("status = 'triaged'");
  });

  it("recordFailure reports whether the row was parked", async () => {
    expect(await realStore.recordFailure("r1", 3)).toBe(false);
    fake.script("triage_failures", [{ status: "unparsed" }]);
    expect(await realStore.recordFailure("r1", 3)).toBe(true);
  });

  it("addSpend upserts the month", async () => {
    await realStore.addSpend("2026-12", 0.5);
    expect(fake.calls[0].text).toContain("ON CONFLICT (month)");
    expect(fake.calls[0].params).toEqual(["2026-12", 0.5]);
  });
});
