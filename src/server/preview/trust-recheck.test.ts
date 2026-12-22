import { afterEach, beforeEach, expect, test } from "bun:test";
import fs from "node:fs";
import { resetBackoff } from "../../lib/upstreamBackoff.ts";
import { previewPaths, readMeta, writeMeta, type PreviewMeta } from "./cache.ts";
import { CANONICAL_REPO } from "./resolve.ts";
import { recheckTrustOnOpen } from "./trust-recheck.ts";

const SHA = "7e".repeat(20);
const realFetch = globalThis.fetch;
let saved: [string, string][] = [];
let calls = 0;
const save = async (sha: string, tier: string) => void saved.push([sha, tier]);
const gone = () => fs.rmSync(previewPaths(SHA).dir, { recursive: true, force: true });

beforeEach(() => {
  saved = [];
  calls = 0;
  resetBackoff();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  gone();
});

function github(atlasMerged: number | "down"): void {
  globalThis.fetch = (async (url: string) => {
    calls++;
    if (atlasMerged === "down") return new Response("down", { status: 503 });
    if (url.includes("/users/")) return Response.json({ created_at: "2015-01-01T00:00:00Z" });
    return Response.json({ total_count: decodeURIComponent(url).includes(`repo:${CANONICAL_REPO}`) ? atlasMerged : 0 });
  }) as unknown as typeof fetch;
}
function bundle(over: Partial<PreviewMeta>): PreviewMeta {
  const meta: PreviewMeta = { sha: SHA, repo: CANONICAL_REPO, ref: "pull-1", kind: "pr", resolvedAt: "t", docCount: 1, buildMs: 1, trustTier: "unknown", trustCheckFailed: true, ...over };
  writeMeta(SHA, meta);
  return meta;
}

test("a recovered lookup settles the tier in meta.json and in the row", async () => {
  github(45);
  await recheckTrustOnOpen(SHA, bundle({ prAuthor: "tr-recovered" }), save);
  expect(readMeta(SHA)).toMatchObject({ trustTier: "trusted", ref: "pull-1" });
  expect(readMeta(SHA)).not.toHaveProperty("trustCheckFailed");
  expect(saved).toEqual([[SHA, "trusted"]]);
});

test("a fork is rechecked by its owner; a clean history clears the flag and keeps the warning tier", async () => {
  github(0);
  await recheckTrustOnOpen(SHA, bundle({ repo: "tr-owner/next-gen-atlas", kind: "branch", forkOwner: "tr-owner" }), save);
  expect(readMeta(SHA)).toMatchObject({ trustTier: "unknown" });
  expect(readMeta(SHA)).not.toHaveProperty("trustCheckFailed");
});

test("a lookup that fails again changes nothing", async () => {
  github("down");
  const meta = bundle({ prAuthor: "tr-still-down" });
  await recheckTrustOnOpen(SHA, meta, save);
  expect(readMeta(SHA)).toEqual(meta);
  expect(saved).toEqual([]);
});

test("a failed database write leaves the flag, so the next open tries again", async () => {
  github(45);
  const warn = console.warn;
  console.warn = () => {};
  const meta = bundle({ prAuthor: "tr-db-down" });
  await recheckTrustOnOpen(SHA, meta, () => Promise.reject(new Error("db down"))).finally(() => (console.warn = warn));
  expect(readMeta(SHA)).toEqual(meta);
});

test("a bundle evicted during the check is not brought back", async () => {
  github(45);
  await recheckTrustOnOpen(SHA, bundle({ prAuthor: "tr-evicted" }), async () => gone());
  expect(fs.existsSync(previewPaths(SHA).dir)).toBe(false);
});

test("a settled bundle asks nothing, and two opens at once ask once", async () => {
  github(45);
  await recheckTrustOnOpen(SHA, bundle({ prAuthor: "tr-settled", trustCheckFailed: undefined }), save);
  expect(calls).toBe(0);
  const meta = bundle({ prAuthor: "tr-twice" });
  await Promise.all([recheckTrustOnOpen(SHA, meta, save), recheckTrustOnOpen(SHA, meta, save)]);
  expect(calls).toBe(3);
  expect(saved).toHaveLength(1);
});
