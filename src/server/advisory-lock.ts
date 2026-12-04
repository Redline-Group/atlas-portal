// Session advisory locks that keep one run of a job at a time across processes.
import type { SqlTag } from "./sql-types.ts";

// Every advisory lock key in the codebase, in one table so two jobs can never
// share one by accident; advisory-lock.test.ts fails on a duplicate or on a key
// written anywhere else. The values are arbitrary; only their distinctness matters.
export const LOCK_KEYS = {
  migrate: 4711_2026,
  diffBaseBackfill: 4711_2033,
  embeddings: 4711_2042,
  briefings: 4711_2051,
  voteEvidence: 4711_2057,
  editCandidates: 4711_2063,
  pauRpc: 4711_2069,
  feedbackTriage: 4711_2071,
} as const;

/** A reserved connection: the tag a lock must be taken and released on, and its release. */
export type Reserved = SqlTag & { release(): void };

/** Runs `fn` under the lock `key`; skips (logging `label`) when another run holds it. */
export async function withAdvisoryLock(
  reserve: () => Promise<Reserved>,
  key: number,
  fn: () => Promise<void>,
  label: string,
  log: (line: string) => void = console.log,
): Promise<void> {
  const reserved = await reserve();
  try {
    const rows = (await reserved`SELECT pg_try_advisory_lock(${key}) AS ok`) as { ok: boolean }[];
    if (!rows[0]?.ok) return log(`${label} — another run holds the lock; skipping`);
    try {
      await fn();
    } finally {
      await reserved`SELECT pg_advisory_unlock(${key})`.catch(() => {});
    }
  } finally {
    reserved.release();
  }
}
