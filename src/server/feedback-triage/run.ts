// The triage pass: classify new reports, open or refresh one issue per cluster,
// and close clusters whose issue was closed. Rules are in CLAUDE.md here.
import { clusterIdIn, issueBody, issueTitle, labelsFor } from "./issue-body.ts";
import { SYSTEM, parseVerdict, userPrompt } from "./prompt.ts";
import type { Cluster, IssueRef, Report, TriageDeps, Verdict } from "./types.ts";

const monthOf = (ms: number) => new Date(ms).toISOString().slice(0, 7);

function remember(clusters: Cluster[], id: string, v: Verdict): void {
  const known = clusters.find((c) => c.id === id);
  if (known) Object.assign(known, { title: v.title, summary: v.summary });
  else clusters.push({ id, ...v, issueNumber: null, issueState: null, dirty: true });
}

/** The reply with its cost recorded, or null after a failed request (charged the reserve when it may have been billed). */
async function ask(deps: TriageDeps, r: Report, clusters: Cluster[], month: string) {
  try {
    const reply = await deps.complete(SYSTEM, userPrompt(r, clusters));
    await deps.store.addSpend(month, reply.cost ?? deps.reserveUsd);
    return reply;
  } catch (e) {
    if ((e as { billed?: boolean }).billed !== false) await deps.store.addSpend(month, deps.reserveUsd);
    deps.log(`feedback-triage: request failed for ${r.id}, stopping: ${(e as Error).message}`);
    return null;
  }
}

/** One report: a request, and the verdict written. False ends the run. */
async function classifyOne(deps: TriageDeps, r: Report, clusters: Cluster[], month: string): Promise<boolean> {
  const reply = await ask(deps, r, clusters, month);
  if (!reply) return false;
  const verdict = parseVerdict(reply.content, clusters);
  if (!verdict) {
    deps.log(`feedback-triage: unusable reply for ${r.id}; it stays new`);
    return true;
  }
  const dup = verdict.duplicateOf ? ` duplicate of ${verdict.duplicateOf}` : "";
  deps.log(`feedback-triage: ${r.id} → ${verdict.category}/${verdict.severity}${dup}: ${verdict.title}`);
  if (deps.dryRun) {
    if (verdict.category !== "spam") remember(clusters, verdict.duplicateOf ?? `dry-${clusters.length + 1}`, verdict);
    return true;
  }
  const id = await deps.store.applyVerdict(r, verdict, deps.model, reply.cost);
  if (id) remember(clusters, id, verdict);
  return true;
}

export async function classifyPass(deps: TriageDeps): Promise<number> {
  const month = monthOf(deps.now());
  const reports = await deps.store.newReports(deps.perRun);
  const clusters = await deps.store.openClusters();
  let done = 0;
  for (const r of reports) {
    const spent = await deps.store.loadSpend(month);
    if (spent + deps.reserveUsd > deps.monthlyUsd) {
      deps.log(`feedback-triage: month ${month} budget reached ($${spent.toFixed(4)} of $${deps.monthlyUsd}); ${reports.length - done} left`);
      break;
    }
    if (!(await classifyOne(deps, r, clusters, month))) break;
    done++;
  }
  return done;
}

async function publish(deps: TriageDeps, cluster: Cluster, members: Report[], existing: Map<string, IssueRef>): Promise<void> {
  const issues = deps.issues!;
  const title = issueTitle(cluster);
  const body = issueBody(cluster, members);
  // An issue whose number was never recorded (a crash after create) is found by its marker, not opened twice.
  let number = cluster.issueNumber ?? existing.get(cluster.id)?.number ?? null;
  if (number) await issues.update(number, title, body);
  else number = await issues.create(title, body, labelsFor(cluster));
  await deps.store.markIssued(cluster.id, number);
  deps.log(`feedback-triage: cluster ${cluster.id} → issue #${number} (${members.length} report(s))`);
}

export async function issuePass(deps: TriageDeps): Promise<void> {
  if (!deps.issues || deps.dryRun) return deps.log("feedback-triage: issue pass skipped (no GitHub App configured, or dry run)");
  const refs = await deps.issues.listFeedbackIssues();
  const byCluster = new Map(refs.flatMap((r) => (clusterIdIn(r.body) ? [[clusterIdIn(r.body)!, r] as const] : [])));
  const dirty = (await deps.store.dirtyClusters()).filter((d) => d.members.length > 0);
  if (dirty.length) await deps.issues.ensureLabels([...new Set(dirty.flatMap((d) => labelsFor(d.cluster)))]);
  for (const { cluster, members } of dirty) await publish(deps, cluster, members, byCluster);

  const byNumber = new Map(refs.map((r) => [r.number, r]));
  for (const c of await deps.store.issuedClusters()) {
    if (c.issueNumber && byNumber.get(c.issueNumber)?.state === "closed") {
      await deps.store.closeCluster(c.id);
      deps.log(`feedback-triage: issue #${c.issueNumber} closed; cluster ${c.id} closed`);
    }
  }
}

export async function runTriage(deps: TriageDeps): Promise<void> {
  const n = await classifyPass(deps);
  deps.log(`feedback-triage: classified ${n} report(s)`);
  await issuePass(deps);
}
