// sync:pau-rpc — the atlas worker tail that reads PAU admin-event history from
// HyperSync or JSON-RPC (pau/rpc-sync.ts; scripts/lib/log-sources.ts says which
// chains), then the Solana program's configuration events from HyperSync
// (pau/svm-sync.ts). Each run crawls
// until PAU_RPC_DEADLINE_MS after it starts, then stops between requests; the
// next tick resumes from the stored cursors.
//
//   bun src/server/sync-pau-rpc.ts
import { sql } from "./db.ts";
import { runMigrations } from "./migrate.ts";
import { flushCooldowns, useDbCooldowns } from "./upstream-cooldowns.ts";
import { deadlineMs, runPauRpc, withLock, type Reserved } from "./pau/rpc-lane.ts";
import reg from "../data/pau-registry.json" with { type: "json" };
import type { PauRegistry } from "../lib/pauRegistry.ts";
import { logSourcesFor } from "../../scripts/lib/log-sources.ts";
import { svmSourceFor } from "./pau/svm-hypersync.ts";
import { LOCK_KEYS } from "./advisory-lock.ts";

// One run at a time across callers; the keys are listed in advisory-lock.ts.
const LOCK_KEY = LOCK_KEYS.pauRpc;
const T0 = Date.now();

async function run(): Promise<void> {
  await runMigrations();
  useDbCooldowns(sql);
  const deps = { sources: logSourcesFor, svmSource: svmSourceFor, deadline: T0 + deadlineMs() };
  await runPauRpc(sql, reg as unknown as PauRegistry, deps);
}

if (import.meta.main) {
  try {
    // --no-fetch (local dev) never crawls HyperSync or a public RPC.
    if (process.env.ATLAS_WORKER_NO_FETCH === "1") console.log("sync:pau-rpc — skipped (--no-fetch)");
    else await withLock(async () => (await sql.reserve()) as unknown as Reserved, LOCK_KEY, run);
  } finally {
    await flushCooldowns();
    await sql.end();
  }
}
