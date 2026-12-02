// The triage pass: follow issues closed or reopened on GitHub, classify new
// reports, open or refresh one issue per cluster. Rules are in CLAUDE.md here.
import { monthOf } from "../edit-candidates/sweep.ts";
import { clusterIdIn, issueBody, issueTitle, labelsFor } from "./issue-body.ts";
import { SYSTEM, parseVerdict, userPrompt } from "./prompt.ts";
import type { Cluster, Completion, IssueApi, IssueRef, Report, TriageDeps, Verdict } from "./types.ts";

// Unusable replies before a report is parked as `unparsed` instead of being paid for every run.
const MAX_FAILURES = 3;

function remember(clusters: Cluster[], id: string, v: Verdict): void {
  const known = clusters.find((c) => c.id === id);
  if (known) Object.assign(known, { title: v.title, summary: v.summary });
  else clusters.push({ id, title: v.title, summary: v.summary, category: v.category, severity: v.severity, issueNumber: null, issueState: null });
}

/** The reply (null after a failed request) and what was charged for it, already recorded. */
async function ask(deps: TriageDeps, r: Report, clusters: Cluster[], month: string): Promise<{ reply: Completion | null; charged: number }> {
  let reply: Completion | null = null;
  let charged: number;
  try {
    reply = await deps.complete(SYSTEM, userPrompt(r, clusters));
    charged = reply.cost ?? deps.reserveUsd;
  } catch (e) {
    charged = (e as { billed?: boolean }).billed === false ? 0 : deps.reserveUsd;
    deps.log(`feedback-triage: request failed for ${r.id}, stopping: ${(e as Error).message}`);
  }
  if (charged > 0) await deps.store.addSpend(month, charged);
  return { reply, charged };
}

async function writeVerdict(deps: TriageDeps, r: Report, v: Verdict, cost: number | null, clusters: Cluster[]): Promise<void> {
  if (deps.dryRun) {
    if (v.category !== "spam") remember(clusters, v.duplicateOf ?? `dry-${clusters.length + 1}`, v);
    return;
  }
  const result = await deps.store.applyVerdict(r, v, deps.model, cost);
  if (!result.written) deps.log(`feedback-triage: ${r.id} is no longer new; verdict dropped`);
  else if (result.clusterId) remember(clusters, result.clusterId, v);
}

/** One report: a request and its verdict. Returns what it charged, or null to end the run. */
async function classifyOne(deps: TriageDeps, r: Report, clusters: Cluster[], month: string): Promise<number | null> {
  const { reply, charged } = await ask(deps, r, clusters, month);
  if (!reply) return null;
  const verdict = parseVerdict(reply.content, clusters);
  if (!verdict) {
    const parked = !deps.dryRun && (await deps.store.recordFailure(r.id, MAX_FAILURES));
    deps.log(`feedback-triage: unusable reply for ${r.id}; ${parked ? "parked as unparsed" : "it stays new"}`);
    return charged;
  }
  const dup = verdict.duplicateOf ? ` duplicate of ${verdict.duplicateOf}` : "";
  deps.log(`feedback-triage: ${r.id} → ${verdict.category}/${verdict.severity}${dup}: ${verdict.title}`);
  await writeVerdict(deps, r, verdict, reply.cost, clusters);
  return charged;
}

async function classifyPass(deps: TriageDeps): Promise<number> {
  const month = monthOf(deps.now());
  // This process holds the lock, so spend is read once and kept here as it grows.
  const [reports, clusters, startSpend] = await Promise.all([deps.store.newReports(deps.perRun), deps.store.openClusters(), deps.store.loadSpend(month)]);
  let spent = startSpend;
  let done = 0;
  for (const r of reports) {
    if (spent + deps.reserveUsd > deps.monthlyUsd) {
      deps.log(`feedback-triage: month ${month} budget reached ($${spent.toFixed(4)} of $${deps.monthlyUsd}); ${reports.length - done} left`);
      break;
    }
    const charged = await classifyOne(deps, r, clusters, month);
    if (charged === null) break;
    spent += charged;
    done++;
  }
  return done;
}

/** Mirrors GitHub's open/closed state onto clusters, from the list of open issues. */
async function syncBack(deps: TriageDeps, refs: IssueRef[]): Promise<void> {
  const open = new Set(refs.map((r) => r.number));
  for (const c of await deps.store.issuedClusters()) {
    const state = c.issueNumber !== null && open.has(c.issueNumber) ? "open" : "closed";
    if (state === c.issueState) continue;
    if (state === "closed") await deps.store.closeCluster(c.id);
    else await deps.store.reopenCluster(c.id);
    deps.log(`feedback-triage: issue #${c.issueNumber} ${state}; cluster ${c.id} ${state === "closed" ? "closed" : "reopened"}`);
  }
}

interface GitHub {
  issues: IssueApi;
  refs: IssueRef[];
}

/** The GitHub side, opened and synced back before classify (so a closed cluster is never offered); null when off or unavailable. */
async function openGitHub(deps: TriageDeps): Promise<GitHub | null> {
  if (!deps.openIssues || deps.dryRun) {
    deps.log("feedback-triage: issue side skipped (no GitHub App configured, or dry run)");
    return null;
  }
  try {
    const issues = await deps.openIssues();
    const refs = await issues.listFeedbackIssues();
    await syncBack(deps, refs);
    return { issues, refs };
  } catch (e) {
    deps.log(`feedback-triage: GitHub unavailable, issue side skipped: ${(e as Error).message}`);
    return null;
  }
}

async function publish(deps: TriageDeps, issues: IssueApi, cluster: Cluster, members: Report[], found: number | null): Promise<void> {
  const title = issueTitle(cluster);
  const body = issueBody(cluster, members);
  // An issue whose number was never recorded (a crash after create) is found by its marker, not opened twice.
  let number = cluster.issueNumber ?? found;
  if (number) await issues.update(number, title, body);
  else number = await issues.create(title, body, labelsFor(cluster));
  await deps.store.markIssued(cluster.id, number);
  deps.log(`feedback-triage: cluster ${cluster.id} → issue #${number} (${members.length} report(s))`);
}

async function publishPass(deps: TriageDeps, { issues, refs }: GitHub): Promise<void> {
  const byCluster = new Map<string, number>();
  for (const r of refs) {
    const id = clusterIdIn(r.body);
    if (id) byCluster.set(id, r.number);
  }
  const dirty = (await deps.store.dirtyClusters()).filter((d) => d.members.length > 0);
  // Labels go on at create only; an update never sends them.
  const creating = dirty.filter((d) => !d.cluster.issueNumber && !byCluster.has(d.cluster.id));
  if (creating.length) await issues.ensureLabels([...new Set(creating.flatMap((d) => labelsFor(d.cluster)))]);
  for (const { cluster, members } of dirty) {
    // One rejected issue must not hold back the clusters behind it.
    await publish(deps, issues, cluster, members, byCluster.get(cluster.id) ?? null).catch((e: Error) =>
      deps.log(`feedback-triage: publishing cluster ${cluster.id} failed: ${e.message}`),
    );
  }
}

export async function runTriage(deps: TriageDeps): Promise<void> {
  const github = await openGitHub(deps);
  const n = await classifyPass(deps);
  deps.log(`feedback-triage: classified ${n} report(s)`);
  if (!github) return;
  await publishPass(deps, github).catch((e: Error) => deps.log(`feedback-triage: publishing failed: ${e.message}`));
}
