// What a failed GitHub lookup does to forkGate, through the real client and
// back-off. The tiers themselves are in build-internals.test.ts.
import { afterEach, beforeEach, expect, test } from "bun:test";
import { resetBackoff } from "../../lib/upstreamBackoff.ts";
import { CANONICAL_REPO, type Resolved } from "./resolve.ts";
import { forkGate } from "./trust-gate.ts";

const realFetch = globalThis.fetch;
let asked: string[] = [];
beforeEach(() => {
  asked = [];
  resetBackoff();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  resetBackoff();
});

const DOWN = () => new Response("down", { status: 503 });
const LIMITED = () => new Response("{}", { status: 429, headers: { "content-type": "application/json", "retry-after": "60" } });
const NONE = () => Response.json({ total_count: 0, incomplete_results: false });
const OLD = () => Response.json({ created_at: "2015-01-01T00:00:00Z" });

/** GitHub as three answers: the atlas search, the org search and the account. */
function github(a: { atlas: () => Response; org: () => Response; user: () => Response }): void {
  globalThis.fetch = (async (url: string) => {
    asked.push(url);
    if (url.includes("/users/")) return a.user();
    return decodeURIComponent(url).includes(`repo:${CANONICAL_REPO}`) ? a.atlas() : a.org();
  }) as unknown as typeof fetch;
}
const pr = (author: string): Resolved => ({ repo: CANONICAL_REPO, sha: "x", kind: "pr", ref: "pull-1", pr: { number: 1, title: "t", author, state: "open" } });
const fork = (owner: string): Resolved => ({ repo: `${owner}/next-gen-atlas`, sha: "x", kind: "branch", ref: "wip", private: false });

test("an outage flags a PR and holds back a fork without calling its owner untrusted", async () => {
  github({ atlas: DOWN, org: DOWN, user: DOWN });
  expect(await forkGate(pr("tg-outage-author"))).toMatchObject({ tier: "unknown", trustCheckFailed: true });
  expect(await forkGate(fork("tg-outage-owner"))).toBe("trust-check-failed");
});

test("a fork whose account is old enough still builds, flagged, when only the searches fail", async () => {
  github({ atlas: DOWN, org: DOWN, user: OLD });
  expect(await forkGate(fork("tg-old-owner"))).toMatchObject({ tier: "unknown", trustCheckFailed: true });
});

test("only the account lookup failing says nothing against a PR's history, but cannot refuse a fork", async () => {
  github({ atlas: NONE, org: NONE, user: DOWN });
  const gate = await forkGate(pr("tg-no-age-author"));
  expect(gate).toMatchObject({ tier: "unknown" });
  expect(gate).toHaveProperty("trustCheckFailed", undefined);
  expect(await forkGate(fork("tg-no-age-owner"))).toBe("trust-check-failed");
});

test("a merged atlas PR is trusted with no flag, whatever else fails", async () => {
  github({ atlas: () => Response.json({ total_count: 45 }), org: DOWN, user: DOWN });
  const gate = await forkGate(pr("tg-trusted-author"));
  expect(gate).toMatchObject({ tier: "trusted" });
  expect(gate).toHaveProperty("trustCheckFailed", undefined);
});

test("a search rate limit stops searches for every author, and account lookups go on", async () => {
  github({ atlas: LIMITED, org: LIMITED, user: OLD });
  expect(await forkGate(pr("tg-limited-1"))).toMatchObject({ trustCheckFailed: true });
  expect(asked).toHaveLength(3);
  expect(await forkGate(fork("tg-limited-2"))).toMatchObject({ tier: "unknown", trustCheckFailed: true });
  expect(asked.slice(3).map((u) => new URL(u).pathname)).toEqual(["/users/tg-limited-2"]);
});
