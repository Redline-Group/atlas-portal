// computeTrust: the async GitHub-driven half of trust.ts (tierFor/effectivePrTier
// are covered as pure functions in preview.test.ts). Drives computeTrust with a
// fake GhClient — no network, no module mocking needed since the function takes
// gh as a parameter.
import { afterEach, setSystemTime, test, expect } from "bun:test";
import { computeTrust, isUnmeteredRepo, TRUSTED_FORK_OWNERS, unsureOf } from "./trust.ts";
import type { GhClient } from "./resolve.ts";

afterEach(() => void setSystemTime());

function fakeGh(handlers: Record<string, { ok?: boolean; status?: number; json: any }>, calls?: string[]): GhClient {
  return {
    async fetchJson(p) {
      calls?.push(p);
      const h = handlers[p];
      if (!h) return { ok: false, status: 404, json: null };
      if (h.status) return { ok: false, status: h.status, json: h.json };
      return { ok: h.ok ?? true, status: h.ok === false ? 500 : 200, json: h.json };
    },
  };
}

// Builds the exact three request paths computeTrust issues for `owner`.
function handlersFor(
  owner: string,
  opts: { orgMerged?: number; atlasMerged?: number; createdAt?: string; orgOk?: boolean; atlasOk?: boolean; userOk?: boolean },
): Record<string, { ok?: boolean; json: any }> {
  const orgPath = `/search/issues?q=${encodeURIComponent(`is:pr is:merged org:sky-ecosystem author:${owner}`)}&per_page=1`;
  const atlasPath = `/search/issues?q=${encodeURIComponent(`is:pr is:merged repo:sky-ecosystem/next-gen-atlas author:${owner}`)}&per_page=1`;
  const userPath = `/users/${owner}`;
  return {
    [orgPath]: { ok: opts.orgOk ?? true, json: { total_count: opts.orgMerged ?? 0 } },
    [atlasPath]: { ok: opts.atlasOk ?? true, json: { total_count: opts.atlasMerged ?? 0 } },
    [userPath]: opts.userOk === false ? { ok: false, json: null } : { json: { created_at: opts.createdAt ?? "2020-01-01T00:00:00Z" } },
  };
}

test("whitelisted owner is trusted without any GitHub calls", async () => {
  const owner = [...TRUSTED_FORK_OWNERS][0]!;
  const calls: string[] = [];
  const gh = fakeGh({}, calls);
  const wt = await computeTrust(owner, gh);
  expect(wt.tier).toBe("trusted");
  expect(calls).toHaveLength(0);
  expect(wt.orgMerged).toBe(0);
  expect(wt.atlasMerged).toBe(0);
});

test("owner with an atlas-merged PR is trusted; org-only merges are known", async () => {
  const atlasOwner = "atlas-merged-owner";
  const gh = fakeGh(handlersFor(atlasOwner, { orgMerged: 2, atlasMerged: 1 }));
  const t = await computeTrust(atlasOwner, gh);
  expect(t.tier).toBe("trusted");
  expect(t.atlasMerged).toBe(1);
  expect(t.orgMerged).toBe(2);

  const knownOwner = "org-only-owner";
  const gh2 = fakeGh(handlersFor(knownOwner, { orgMerged: 4, atlasMerged: 0 }));
  const t2 = await computeTrust(knownOwner, gh2);
  expect(t2.tier).toBe("known");
});

test("no merged history: old account is unknown, fresh account is refused", async () => {
  const oldOwner = "old-no-history-owner";
  const oldGh = fakeGh(handlersFor(oldOwner, { createdAt: "2000-01-01T00:00:00Z" }));
  const oldT = await computeTrust(oldOwner, oldGh);
  expect(oldT.tier).toBe("unknown");
  expect(oldT.accountAgeDays).toBeGreaterThan(1000);

  const freshOwner = "fresh-no-history-owner";
  const freshGh = fakeGh(handlersFor(freshOwner, { createdAt: new Date().toISOString() }));
  const freshT = await computeTrust(freshOwner, freshGh);
  expect(freshT.tier).toBe("refused");
});

test("a failed /users lookup degrades account age to 0 (refused, absent other history)", async () => {
  const owner = "user-lookup-fails-owner";
  const gh = fakeGh(handlersFor(owner, { userOk: false }));
  const t = await computeTrust(owner, gh);
  expect(t.accountAgeDays).toBe(0);
  expect(t.tier).toBe("refused");
});

test("failed searches read as 0 (conservative degrade) and leave the history unsure, not a throw", async () => {
  const owner = "search-fails-owner";
  const t = await computeTrust(owner, fakeGh(handlersFor(owner, { orgOk: false, atlasOk: false })));
  expect(t).toMatchObject({ tier: "unknown", orgMerged: 0, atlasMerged: 0, unsure: "history" });
});

test("a client that throws (no connection) reads as unsure, not as a failed build", async () => {
  const gh: GhClient = { fetchJson: () => Promise.reject(new Error("ENOTFOUND")) };
  expect(await computeTrust("no-connection-owner", gh)).toMatchObject({ tier: "refused", unsure: "history" });
});

test("an unsure result is held for five minutes, then GitHub is asked again", async () => {
  const owner = "search-recovers-owner";
  const calls: string[] = [];
  const failed = await computeTrust(owner, fakeGh(handlersFor(owner, { atlasOk: false }), calls));
  expect(failed).toMatchObject({ tier: "unknown", unsure: "history" });
  const working = fakeGh(handlersFor(owner, { atlasMerged: 45 }), calls);
  expect(await computeTrust(owner, working)).toEqual(failed);
  expect(calls).toHaveLength(3);
  setSystemTime(Date.now() + 5 * 60_000);
  const recovered = await computeTrust(owner, working);
  expect(recovered.tier).toBe("trusted");
  expect(recovered.unsure).toBeUndefined();
});

test("a login GitHub cannot search is a settled answer: no PRs, and no repeat calls", async () => {
  const owner = "Copilot";
  const calls: string[] = [];
  const base = handlersFor(owner, {});
  const gh = fakeGh(Object.fromEntries(Object.keys(base).map((k) => [k, { status: k.startsWith("/search") ? 422 : 404, json: { message: "no" } }])), calls);
  const t = await computeTrust(owner, gh);
  expect(t.tier).toBe("refused");
  expect(t.unsure).toBeUndefined();
  setSystemTime(Date.now() + 60 * 60_000);
  await computeTrust(owner, gh);
  expect(calls).toHaveLength(3);
});

test("a search GitHub cut short settles nothing at 0, but what it did find counts", async () => {
  const cutShort = (owner: string, total_count: number) => {
    const h = handlersFor(owner, {});
    for (const k of Object.keys(h)) if (k.includes("next-gen-atlas")) h[k] = { json: { total_count, incomplete_results: true } };
    return fakeGh(h);
  };
  expect((await computeTrust("cut-short-0", cutShort("cut-short-0", 0))).unsure).toBe("history");
  const found = await computeTrust("cut-short-3", cutShort("cut-short-3", 3));
  expect(found.tier).toBe("trusted");
  expect(found.unsure).toBeUndefined();
});

test("unsureOf names only a lookup that could have raised the tier", () => {
  // [org, atlas, age] → which one is in doubt
  expect(unsureOf(null, 45, null)).toBeUndefined(); // trusted already
  expect(unsureOf(2, 0, null)).toBeUndefined(); // known already, whatever the age
  expect(unsureOf(0, 0, 400)).toBeUndefined();
  expect(unsureOf(2, null, 400)).toBe("history"); // known, could be trusted
  expect(unsureOf(null, 0, 400)).toBe("history"); // unknown, could be known
  expect(unsureOf(0, 0, null)).toBe("age"); // no PRs is certain; refused is not
});

test("caches by owner: a second call within TTL does not re-hit GitHub", async () => {
  const owner = "cached-owner";
  const calls: string[] = [];
  const gh = fakeGh(handlersFor(owner, { orgMerged: 1 }), calls);
  const first = await computeTrust(owner, gh);
  const callsAfterFirst = calls.length;
  expect(callsAfterFirst).toBeGreaterThan(0);
  const second = await computeTrust(owner, gh);
  expect(calls.length).toBe(callsAfterFirst); // no new calls
  expect(second).toEqual(first);
});

test("isUnmeteredRepo matches the listed repos in any letter case and nothing else of the same owner", () => {
  expect(isUnmeteredRepo("Redline-Group/next-gen-atlas-private")).toBe(true);
  expect(isUnmeteredRepo("soterlabs/next-gen-atlas-private")).toBe(true);
  expect(isUnmeteredRepo("SOTERLABS/Next-Gen-Atlas-Private")).toBe(true);
  expect(isUnmeteredRepo("soterlabs/next-gen-atlas")).toBe(false);
  expect(isUnmeteredRepo("Redline-Group/other-repo")).toBe(false);
});
