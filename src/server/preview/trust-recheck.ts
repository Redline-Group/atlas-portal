// A ready bundle built while GitHub did not answer keeps its "couldn't check"
// warning, since serving a bundle never screens the author again. Opening it
// asks once more and settles meta.json and the previews row.
import { config } from "../config.ts";
import { readMeta, writeMeta, type PreviewMeta } from "./cache.ts";
import { setPreviewTrustTier } from "./db.ts";
import { politeGhClient } from "./gh-polite.ts";
import { repoOwner } from "./resolve.ts";
import { computeTrust, effectivePrTier } from "./trust.ts";

const running = new Set<string>();

async function settle(sha: string, meta: PreviewMeta, saveTier: typeof setPreviewTrustTier): Promise<void> {
  const author = meta.kind === "pr" ? (meta.prAuthor ?? "") : repoOwner(meta.repo);
  const trust = await computeTrust(author, politeGhClient(config.githubToken));
  if (trust.unsure === "history") return;
  // The bundle was let in once, so an unanswered age now must not refuse it.
  const tier = effectivePrTier(trust.tier);
  await saveTier(sha, tier);
  // Read again: the bundle may have been evicted or rebuilt meanwhile, and
  // writing would bring back a directory that holds only a meta.json.
  const current = readMeta(sha);
  if (current?.trustCheckFailed) writeMeta(sha, { ...current, trustTier: tier, trustCheckFailed: undefined });
}

/** Serving never waits on this; the promise is for tests. */
export async function recheckTrustOnOpen(sha: string, meta: PreviewMeta | null, saveTier = setPreviewTrustTier): Promise<void> {
  if (!meta?.trustCheckFailed || running.has(sha)) return;
  running.add(sha);
  try {
    await settle(sha, meta, saveTier);
  } catch (e) {
    console.warn(`[preview] ${sha.slice(0, 8)}: trust recheck failed (${(e as Error).name || "Error"})`);
  } finally {
    running.delete(sha);
  }
}
