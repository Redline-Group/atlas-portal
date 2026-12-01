import { describe, expect, test } from "bun:test";
import { fakeStore, report } from "./fake-store.ts";
import { runTriage } from "./run.ts";
import type { Completion, IssueApi, IssueRef, TriageDeps } from "./types.ts";

type Reply = Record<string, unknown> | Error;

function fakeIssues(existing: IssueRef[] = []) {
  const made: { number: number; title: string; body: string; labels?: string[] }[] = [];
  const api: IssueApi = {
    listFeedbackIssues: async () => existing,
    ensureLabels: async () => undefined,
    create: async (title, body, labels) => (made.push({ number: 100 + made.length, title, body, labels }), 100 + made.length - 1),
    update: async (number, title, body) => void made.push({ number, title, body }),
  };
  return { api, made };
}

function deps(store: TriageDeps["store"], replies: Reply[], issues: IssueApi | null, over: Partial<TriageDeps> = {}): TriageDeps {
  return {
    store,
    issues,
    async complete(): Promise<Completion> {
      const next = replies.shift();
      if (!next) throw new Error("no reply scripted");
      if (next instanceof Error) throw next;
      const dup = next.duplicate_of === "FIRST" ? "00000000-0000-4000-8000-000000000001" : (next.duplicate_of ?? null);
      return { content: JSON.stringify({ severity: "medium", title: "T", summary: "S", ...next, duplicate_of: dup }), cost: 0.001 };
    },
    model: "m",
    perRun: 20,
    monthlyUsd: 1,
    reserveUsd: 0.01,
    dryRun: false,
    now: () => Date.parse("2026-11-30T00:00:00Z"),
    log: () => undefined,
    ...over,
  };
}

describe("runTriage", () => {
  test("groups a duplicate into one issue and marks statuses", async () => {
    const f = fakeStore([report("a", "search is broken", "2026-11-01T00:00:00Z"), report("bb", "search broke again", "2026-11-02T00:00:00Z")]);
    const gh = fakeIssues();
    await runTriage(deps(f.store, [{ category: "bug" }, { category: "bug", duplicate_of: "FIRST" }], gh.api));
    expect(gh.made).toHaveLength(1);
    expect(gh.made[0].labels).toContain("feedback:bug");
    expect(gh.made[0].body).toContain("search is broken");
    expect(gh.made[0].body).toContain("search broke again");
    expect(f.reports.map((r) => r.status)).toEqual(["issued", "duplicate"]);
  });

  test("a later duplicate updates the existing issue instead of opening another", async () => {
    const f = fakeStore([report("a", "one")]);
    const gh = fakeIssues();
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    f.reports.push(report("bb", "two"));
    await runTriage(deps(f.store, [{ category: "bug", duplicate_of: "FIRST" }], gh.api));
    expect(gh.made.map((m) => m.number)).toEqual([100, 100]);
    expect(f.reports[1].status).toBe("duplicate");
  });

  test("spam never reaches GitHub", async () => {
    const f = fakeStore([report("a", "test")]);
    const gh = fakeIssues();
    await runTriage(deps(f.store, [{ category: "spam" }], gh.api));
    expect(gh.made).toHaveLength(0);
    expect(f.reports[0].status).toBe("spam");
  });

  test("a duplicate_of that was not offered leaves the report new", async () => {
    const f = fakeStore([report("a", "x")]);
    await runTriage(deps(f.store, [{ category: "bug", duplicate_of: "11111111-1111-4111-8111-111111111111" }], null));
    expect(f.reports[0].status).toBe("new");
  });

  test("a failed request stops the run and leaves reports new", async () => {
    const f = fakeStore([report("a", "x"), report("bb", "y")]);
    await runTriage(deps(f.store, [new Error("down")], null));
    expect(f.reports.map((r) => r.status)).toEqual(["new", "new"]);
  });

  test("the monthly budget stops the run", async () => {
    const f = fakeStore([report("a", "x"), report("bb", "y")]);
    await runTriage(deps(f.store, [{ category: "bug" }, { category: "bug" }], null, { monthlyUsd: 0.0105 }));
    expect(f.reports.map((r) => r.status)).toEqual(["triaged", "new"]);
  });

  test("an issue found by its marker is adopted, and a closed one closes the cluster", async () => {
    const f = fakeStore([report("a", "x")]);
    const id = "00000000-0000-4000-8000-000000000001";
    const gh = fakeIssues([{ number: 7, state: "closed", body: `<!-- feedback-cluster:${id} -->` }]);
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    expect(gh.made[0].number).toBe(7);
    await runTriage(deps(f.store, [], gh.api));
    expect(f.reports[0].status).toBe("closed");
  });

  test("a report after its issue closed opens a new issue instead of joining the closed one", async () => {
    const f = fakeStore([report("a", "one")]);
    const existing: IssueRef[] = [];
    const gh = fakeIssues(existing);
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    existing.push({ number: 100, state: "closed", body: gh.made[0].body });
    f.reports.push(report("bb", "one again"));
    // The closed cluster is not offered, so a reply naming it is refused and the closed issue is untouched.
    await runTriage(deps(f.store, [{ category: "bug", duplicate_of: "FIRST" }], gh.api));
    expect(f.reports.map((r) => r.status)).toEqual(["closed", "new"]);
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    expect(f.reports.map((r) => r.status)).toEqual(["closed", "issued"]);
    expect(gh.made.map((m) => m.number)).toEqual([100, 101]);
  });

  test("a reopened issue reopens its cluster and its reports", async () => {
    const f = fakeStore([report("a", "one")]);
    const existing: IssueRef[] = [];
    const gh = fakeIssues(existing);
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    existing.push({ number: 100, state: "closed", body: gh.made[0].body });
    await runTriage(deps(f.store, [], gh.api));
    expect(f.reports[0].status).toBe("closed");
    existing[0].state = "open";
    await runTriage(deps(f.store, [], gh.api));
    expect(f.reports[0].status).toBe("issued");
    expect(f.clusters[0].issueState).toBe("open");
  });

  test("a report that keeps getting unusable replies is parked", async () => {
    const f = fakeStore([report("a", "x")]);
    for (let i = 0; i < 3; i++) await runTriage(deps(f.store, [{ category: "nope" }], null));
    expect(f.reports[0].status).toBe("unparsed");
  });

  test("a GitHub listing failure still classifies", async () => {
    const f = fakeStore([report("a", "x")]);
    const gh = fakeIssues();
    gh.api.listFeedbackIssues = async () => {
      throw new Error("502");
    };
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api));
    expect(f.reports[0].status).toBe("triaged");
  });

  test("dry run writes nothing", async () => {
    const f = fakeStore([report("a", "x")]);
    const gh = fakeIssues();
    await runTriage(deps(f.store, [{ category: "bug" }], gh.api, { dryRun: true }));
    expect(f.reports[0].status).toBe("new");
    expect(gh.made).toHaveLength(0);
  });
});
