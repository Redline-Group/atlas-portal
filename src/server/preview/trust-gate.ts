// Trust screening + quota pool selection. Treatment follows the EFFECTIVE tier
// of whoever is responsible for the content:
//   canonical branch → no author to score, canonical pool
//   PR → score the PR AUTHOR; PR-ness only un-refuses (never upgrades).
//        trusted-author PRs draw from the canonical pool; known/unknown PRs
//        share those fork pools — burner-PR spam can only drain the 2/day pool.
//   bare fork branch → score the fork OWNER; refused tier rejects the build;
//        trusted owners get their own per-owner pool.
import { config } from "../config.ts";
import { previewsTodayCount, previewsTodayCountForOwner } from "./db.ts";
import { politeGhClient } from "./gh-polite.ts";
import { isFork, repoOwner, type Resolved } from "./resolve.ts";
import { computeTrust, effectivePrTier, isUnmeteredRepo, type TrustTier } from "./trust.ts";

interface Pool {
  count: () => Promise<number>;
  quota: number;
}

/** trustCheckFailed: the author's merged-PR history could not be read (see Trust.unsure). */
export type Gate = Pool & { tier?: TrustTier; trustCheckFailed?: true };

/** Why a fork may not build. trust-check-failed: it reads as refused only because GitHub did not answer. */
export type GateRefusal = "fork-not-trusted" | "trust-check-failed";

const canonicalPool = (): Pool => ({ count: () => previewsTodayCount("canonical"), quota: config.previewDailyQuota });

function poolFor(tier: Exclude<TrustTier, "refused">, trusted: Pool): Pool {
  if (tier === "trusted") return trusted;
  const quota = tier === "known" ? config.previewForkDailyQuota : config.previewUnknownForkDailyQuota;
  return { count: () => previewsTodayCount(tier), quota };
}

async function prGate(author: string): Promise<Gate> {
  const trust = await computeTrust(author, politeGhClient(config.githubToken));
  const tier = effectivePrTier(trust.tier);
  return { tier, trustCheckFailed: trust.unsure === "history" || undefined, ...poolFor(tier, canonicalPool()) };
}

async function ownerGate(owner: string): Promise<Gate | GateRefusal> {
  const { tier, unsure } = await computeTrust(owner, politeGhClient(config.githubToken));
  if (tier === "refused") return unsure ? "trust-check-failed" : "fork-not-trusted";
  const own: Pool = { count: () => previewsTodayCountForOwner(owner), quota: config.previewTrustedForkDailyQuota };
  return { tier, trustCheckFailed: unsure === "history" || undefined, ...poolFor(tier, own) };
}

export async function forkGate(resolved: Resolved): Promise<Gate | GateRefusal> {
  // `kind`, not the presence of `pr`, is the discriminator: a fork's own
  // owner:repo:pull-N preview carries `pr` metadata too (see isForkPreview),
  // but it's screened by fork-OWNER trust, not by the PR author.
  if (resolved.kind === "pr") return prGate(resolved.pr?.author ?? "");
  if (!isFork(resolved.repo)) return canonicalPool();
  // An unmetered repo is trusted and never counted (see trust.ts).
  if (isUnmeteredRepo(resolved.repo)) return { tier: "trusted", count: async () => 0, quota: Infinity };
  return ownerGate(repoOwner(resolved.repo));
}
