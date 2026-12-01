// sync:feedback-triage: the atlas worker tail that files in-app feedback.
// Classifies new reports with a small model, groups duplicates, opens one
// GitHub issue per group with the atlas-updater App. See feedback-triage/CLAUDE.md.
//
//   bun src/server/sync-feedback-triage.ts [--dry-run]
import { getClient } from "./chat/llm.ts";
import { captureAiCall } from "./ai-telemetry.ts";
import { config } from "./config.ts";
import { sql } from "./db.ts";
import { githubIssues, installationToken } from "./feedback-triage/github.ts";
import { runTriage } from "./feedback-triage/run.ts";
import { realStore } from "./feedback-triage/store-pg.ts";
import type { Completion, IssueApi, TriageDeps } from "./feedback-triage/types.ts";
import { runMigrations } from "./migrate.ts";
import { shutdownPosthog } from "./posthog-node.ts";

const env = process.env;
const MODEL = env.FEEDBACK_TRIAGE_MODEL ?? "google/gemini-3.8-flash";
const REPO = env.FEEDBACK_GITHUB_REPO ?? "Redline-Group/atlas-portal";

// Any fixed key no other lock uses; see sync-edit-candidates.ts.
const LOCK_KEY = 4711_2071;

const request = (system: string, user: string) =>
  getClient()
    .chat.completions.create(
      {
        model: MODEL,
        temperature: 0,
        max_tokens: 800,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
      },
      { timeout: 60_000, maxRetries: 0 },
    )
    // Only a timeout can have been charged; a refused or failed connection was not.
    .catch((e: Error) => {
      throw Object.assign(e, { billed: e.name === "APIConnectionTimeoutError" });
    });

async function complete(system: string, user: string): Promise<Completion> {
  const started = Date.now();
  const res = await request(system, user);
  const choice = res.choices?.[0];
  if (!choice) throw Object.assign(new Error("no choices in response"), { billed: false });
  const cost = (res.usage as { cost?: unknown } | undefined)?.cost;
  const costUsd = typeof cost === "number" ? cost : null;
  captureAiCall({
    kind: "generation",
    surface: "feedback-triage",
    model: MODEL,
    inputTokens: res.usage?.prompt_tokens ?? 0,
    outputTokens: res.usage?.completion_tokens,
    costUsd,
    latencyMs: Date.now() - started,
  });
  return { content: choice.message?.content ?? "", cost: costUsd };
}

async function issueApi(): Promise<IssueApi | null> {
  const appId = env.FEEDBACK_GITHUB_APP_ID ?? "";
  const key = env.FEEDBACK_GITHUB_APP_PRIVATE_KEY ?? "";
  if (!appId || !key) return null;
  try {
    return githubIssues(await installationToken(appId, key, REPO), REPO);
  } catch (e) {
    // A wrong key or a missing installation costs the issue pass, never classification.
    console.error(`sync:feedback-triage: GitHub App token failed, issues skipped: ${(e as Error).message}`);
    return null;
  }
}

/** A numeric variable, or its default when unset or not a finite number (a typo must not lift the budget). */
function num(name: string, fallback: number): number {
  const raw = env[name];
  const v = raw === undefined || raw === "" ? fallback : Number(raw);
  if (Number.isFinite(v)) return v;
  console.warn(`sync:feedback-triage: ${name}=${JSON.stringify(raw)} is not a number; using ${fallback}`);
  return fallback;
}

export async function realDeps(dryRun: boolean): Promise<TriageDeps> {
  return {
    store: realStore,
    complete,
    issues: dryRun ? null : await issueApi(),
    model: MODEL,
    perRun: num("FEEDBACK_TRIAGE_PER_RUN", 20),
    monthlyUsd: num("FEEDBACK_TRIAGE_MONTHLY_USD", 1),
    reserveUsd: num("FEEDBACK_TRIAGE_RESERVE_USD", 0.01),
    dryRun,
    now: () => Date.now(),
    log: (line) => console.log(line),
  };
}

/** Why this run must not spend, or null when it may. */
function offReason(): string | null {
  if (env.ATLAS_WORKER_NO_FETCH === "1") return "--no-fetch";
  if (!config.openrouterApiKey) return "no OPENROUTER_API_KEY";
  if (!MODEL) return "FEEDBACK_TRIAGE_MODEL is empty";
  if (num("FEEDBACK_TRIAGE_PER_RUN", 20) <= 0) return "FEEDBACK_TRIAGE_PER_RUN is 0";
  return null;
}

async function withLock(fn: () => Promise<void>): Promise<void> {
  const reserved = await sql.reserve();
  try {
    const rows = (await reserved`SELECT pg_try_advisory_lock(${LOCK_KEY}) AS ok`) as { ok: boolean }[];
    if (!rows[0]?.ok) return console.log("sync:feedback-triage: another run holds the lock; skipping");
    try {
      await fn();
    } finally {
      await reserved`SELECT pg_advisory_unlock(${LOCK_KEY})`.catch(() => undefined);
    }
  } finally {
    reserved.release();
  }
}

if (import.meta.main) {
  const dryRun = process.argv.includes("--dry-run");
  try {
    const off = offReason();
    if (off) console.log(`sync:feedback-triage: off (${off})`);
    else {
      await runMigrations();
      await withLock(async () => runTriage(await realDeps(dryRun)));
    }
  } finally {
    await sql.end();
    await shutdownPosthog();
  }
}
