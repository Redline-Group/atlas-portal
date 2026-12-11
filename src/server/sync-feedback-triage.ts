// sync:feedback-triage: the atlas worker tail that files in-app feedback.
// Classifies new reports with a small model, groups duplicates, opens one
// GitHub issue per group with the atlas-updater App. See feedback-triage/CLAUDE.md.
//
//   bun src/server/sync-feedback-triage.ts [--dry-run]
import { LOCK_KEYS, withAdvisoryLock, type Reserved } from "./advisory-lock.ts";
import { captureAiCall } from "./ai-telemetry.ts";
import { getClient } from "./chat/llm.ts";
import { config } from "./config.ts";
import { sql } from "./db.ts";
import { envCount } from "./env/number.ts";
import { githubIssues, installationToken } from "./feedback-triage/github.ts";
import { runTriage } from "./feedback-triage/run.ts";
import { realStore } from "./feedback-triage/store-pg.ts";
import type { Completion, TriageDeps } from "./feedback-triage/types.ts";
import { runMigrations } from "./migrate.ts";
import { shutdownPosthog } from "./posthog-node.ts";
import { maybeBilled } from "./sync-edit-candidates.ts";

const env = process.env;
const MODEL = env.FEEDBACK_TRIAGE_MODEL ?? "google/gemini-3.8-flash";
const REPO = env.FEEDBACK_GITHUB_REPO ?? "Redline-Group/atlas-portal";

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
    .catch((e: Error) => {
      throw Object.assign(e, { billed: maybeBilled(e) });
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

/** Opens the GitHub side on demand; null without the App variables. */
function issueOpener(): TriageDeps["openIssues"] {
  const appId = env.FEEDBACK_GITHUB_APP_ID ?? "";
  const key = env.FEEDBACK_GITHUB_APP_PRIVATE_KEY ?? "";
  if (!appId || !key) return null;
  return async () => githubIssues(await installationToken(appId, key, REPO), REPO);
}

const count = (name: string, raw: string | undefined, fallback: number) => envCount(name, raw, fallback, "sync:feedback-triage");

function realDeps(dryRun: boolean): TriageDeps {
  return {
    store: realStore,
    complete,
    openIssues: issueOpener(),
    model: MODEL,
    perRun: Math.floor(count("FEEDBACK_TRIAGE_PER_RUN", env.FEEDBACK_TRIAGE_PER_RUN, 20)),
    monthlyUsd: count("FEEDBACK_TRIAGE_MONTHLY_USD", env.FEEDBACK_TRIAGE_MONTHLY_USD, 1),
    reserveUsd: count("FEEDBACK_TRIAGE_RESERVE_USD", env.FEEDBACK_TRIAGE_RESERVE_USD, 0.01),
    dryRun,
    now: () => Date.now(),
    log: (line) => console.log(line),
  };
}

/** Why this run must not spend, or null when it may. */
function offReason(deps: TriageDeps): string | null {
  if (env.ATLAS_WORKER_NO_FETCH === "1") return "--no-fetch";
  if (!config.openrouterApiKey) return "no OPENROUTER_API_KEY";
  if (!MODEL) return "FEEDBACK_TRIAGE_MODEL is empty";
  if (deps.perRun <= 0) return "FEEDBACK_TRIAGE_PER_RUN is 0";
  return null;
}

if (import.meta.main) {
  const deps = realDeps(process.argv.includes("--dry-run"));
  try {
    const off = offReason(deps);
    if (off) console.log(`sync:feedback-triage: off (${off})`);
    else {
      await runMigrations();
      const reserve = async () => (await sql.reserve()) as unknown as Reserved;
      await withAdvisoryLock(reserve, LOCK_KEYS.feedbackTriage, () => runTriage(deps), "sync:feedback-triage");
    }
  } finally {
    await sql.end();
    await shutdownPosthog();
  }
}
