// Fork-owner trust scoring. A fork preview's quota pool, warning copy, and the
// refuse gate all derive from the owner's track record of merged PRs into
// sky-ecosystem repos — attackers have no history; real contributors do.
//
// Signals (3 GitHub calls per owner through gh-polite.ts, cached 24h — search API is 30 req/min):
//   orgMerged   — merged PRs authored by {owner} anywhere in the sky-ecosystem org
//   atlasMerged — merged PRs authored by {owner} into the canonical atlas repo
//   accountAgeDays — GitHub account age (blocks burner accounts)
//
// Tiers:
//   trusted — whitelisted org fork, or ≥1 PR merged into the atlas itself
//   known   — merged into the org, never the atlas
//   unknown — no merged history, but an established account (warn + small pool)
//   refused — no merged history AND a fresh account (don't build)
//
// Whitelist exists because org-owned forks (the orgs don't author PRs) score 0
// by search. UNMETERED_REPOS goes further for a few named repos: no daily quota
// on either the private or the bare-fork path. Trust affects quota + warnings only — every fork keeps the lineage
// screen, fork banner, interstitial, and address warning.

import { CANONICAL_REPO, type GhClient } from "./resolve.ts";
import { createCache } from "../ttl-cache.ts";
import { config } from "../config.ts";

export type TrustTier = "trusted" | "known" | "unknown" | "refused";

export interface Trust {
  tier: TrustTier;
  orgMerged: number;
  atlasMerged: number;
  accountAgeDays: number;
  /** The unanswered GitHub lookup that could have raised this tier: "history" is
   *  the merged-PR searches, "age" the account's age, which only tells unknown
   *  from refused. While set, nothing may state the tier's reason as fact. */
  unsure?: "history" | "age";
}

export const TRUSTED_FORK_OWNERS = new Set(["Endgame-Edge", "Redline-Group"]);

/** Repos whose previews draw on no daily quota, on the private path and on the
 *  bare-fork path alike. Keyed on the whole `owner/name`, not the owner, so the
 *  grant reaches no other repo of the same owner. Stored lowercase: GitHub
 *  names are case-insensitive and resolve.ts keeps the case the reader typed. */
export const UNMETERED_REPOS = new Set(["redline-group/next-gen-atlas-private", "soterlabs/next-gen-atlas-private"]);

export function isUnmeteredRepo(repo: string): boolean {
  return UNMETERED_REPOS.has(repo.toLowerCase());
}

const MIN_ACCOUNT_AGE_DAYS = config.previewMinAccountAgeDays;

/** Pure tier mapping — testable without GitHub. */
export function tierFor(
  orgMerged: number,
  atlasMerged: number,
  accountAgeDays: number,
  whitelisted: boolean,
): TrustTier {
  if (whitelisted || atlasMerged >= 1) return "trusted";
  if (orgMerged >= 1) return "known";
  if (accountAgeDays >= MIN_ACCOUNT_AGE_DAYS) return "unknown";
  return "refused";
}

/** PR-ness is cheap (anyone can open a draft PR), so it never UPGRADES
 *  treatment — it only un-refuses, keeping "open a draft PR to preview" viable
 *  for legitimate newcomers. They build with full unknown-tier warnings. */
export function effectivePrTier(t: TrustTier): Exclude<TrustTier, "refused"> {
  return t === "refused" ? "unknown" : t;
}

// Trust changes slowly, so a settled result holds for a day. An unsure one holds
// only long enough that reopening a preview does not repeat the lookups.
// The caps bound growth under churn with many distinct owners.
const settled = createCache<Trust>({ max: 1000, ttlMs: 24 * 60 * 60_000 });
const unsettled = createCache<Trust>({ max: 1000, ttlMs: 5 * 60_000 });

/** A request that never got an answer reads as a failed one, not a throw. */
const ask = (gh: GhClient, path: string) => gh.fetchJson(path).catch(() => ({ ok: false, status: 0, json: null }));

/** null when GitHub gave no answer. A login it cannot search (deleted, hidden,
 *  a bot) answers 422, which is a definite 0. A search GitHub cut short counts
 *  only what it found, so its 0 is no answer. */
async function searchMergedCount(gh: GhClient, q: string): Promise<number | null> {
  const r = await ask(gh, `/search/issues?q=${encodeURIComponent(q)}&per_page=1`);
  if (r.status === 422) return 0;
  const n: unknown = r.ok ? r.json?.total_count : null;
  return typeof n !== "number" || (n === 0 && r.json.incomplete_results) ? null : n;
}

/** null when GitHub gave no answer; an account that does not exist has no age. */
async function accountAge(gh: GhClient, owner: string, now: number): Promise<number | null> {
  const r = await ask(gh, `/users/${encodeURIComponent(owner)}`);
  if (r.status === 404) return 0;
  const created = r.ok ? Date.parse(r.json?.created_at ?? "") : NaN;
  return Number.isFinite(created) ? Math.floor((now - created) / 86_400_000) : null;
}

/** Which unanswered lookup could have raised the tier. One that could not is no
 *  doubt at all: a merged atlas PR settles "trusted" whatever else failed. */
export function unsureOf(org: number | null, atlas: number | null, age: number | null): Trust["unsure"] {
  if (atlas === null || (atlas === 0 && org === null)) return "history";
  return !atlas && !org && age === null ? "age" : undefined;
}

/** Compute (or recall) the trust tier for a fork owner or PR author. An
 *  unanswered lookup reads as 0, so an outage degrades toward stricter tiers,
 *  and `unsure` says when that could have mattered. */
export async function computeTrust(owner: string, gh: GhClient): Promise<Trust> {
  const hit = settled.get(owner) ?? unsettled.get(owner);
  if (hit) return hit;
  if (TRUSTED_FORK_OWNERS.has(owner)) return { tier: "trusted", orgMerged: 0, atlasMerged: 0, accountAgeDays: 0 };
  const now = Date.now();
  const [org, atlas, age] = await Promise.all([
    searchMergedCount(gh, `is:pr is:merged org:sky-ecosystem author:${owner}`),
    searchMergedCount(gh, `is:pr is:merged repo:${CANONICAL_REPO} author:${owner}`),
    accountAge(gh, owner, now),
  ]);
  const [orgMerged, atlasMerged, accountAgeDays] = [org ?? 0, atlas ?? 0, age ?? 0];
  const unsure = unsureOf(org, atlas, age);
  const v: Trust = { tier: tierFor(orgMerged, atlasMerged, accountAgeDays, false), orgMerged, atlasMerged, accountAgeDays, unsure };
  (unsure ? unsettled : settled).set(owner, v, now);
  return v;
}
