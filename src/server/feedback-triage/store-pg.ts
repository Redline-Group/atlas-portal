// Postgres side of the triage pass (migrations 019 and 053). Follows the
// postgres-jsonb skill: jsonb columns arrive decoded, timestamps are read as ::text.
import { sql } from "../db.ts";
import { LIVE_STATUSES, type Cluster, type Report, type TriageStore, type Verdict } from "./types.ts";

type Row = Record<string, any>;

const REPORT_COLS = sql`f.id::text AS id, f.created_at::text AS created_at, f.message, f.url, f.node_id, f.app_commit, f.atlas_commit, f.user_agent, f.console, f.status, f.cluster_id::text AS cluster_id`;
const CLUSTER_COLS = sql`id::text AS id, title, summary, category, severity, issue_number, issue_state`;
const LIVE = sql(LIVE_STATUSES as unknown as string[]);

const toReport = (r: Row): Report => ({
  id: r.id,
  createdAt: r.created_at,
  message: r.message,
  url: r.url,
  nodeId: r.node_id,
  appCommit: r.app_commit,
  atlasCommit: r.atlas_commit,
  userAgent: r.user_agent,
  console: Array.isArray(r.console) ? r.console : [],
  status: r.status,
  clusterId: r.cluster_id,
});

const toCluster = (r: Row): Cluster => ({
  id: r.id,
  title: r.title,
  summary: r.summary,
  category: r.category,
  severity: r.severity,
  issueNumber: r.issue_number,
  issueState: r.issue_state,
});

/** The cluster a verdict files under: the one it joins (whose title and summary it rewrites), a new one, or none for spam. */
async function fileInCluster(tx: typeof sql, v: Verdict): Promise<string | null> {
  if (v.category === "spam") return null;
  if (v.duplicateOf) {
    await tx`
      UPDATE feedback_cluster SET title = ${v.title}, summary = ${v.summary}, dirty = true, updated_at = now(),
        severity = CASE WHEN ${v.severity} = 'high' THEN 'high' ELSE severity END
      WHERE id = ${v.duplicateOf}::uuid`;
    return v.duplicateOf;
  }
  const rows = (await tx`
    INSERT INTO feedback_cluster (title, summary, category, severity)
    VALUES (${v.title}, ${v.summary}, ${v.category}, ${v.severity}) RETURNING id::text AS id`) as Row[];
  return rows[0].id;
}

export const realStore: TriageStore = {
  async newReports(limit) {
    const rows = (await sql`SELECT ${REPORT_COLS} FROM feedback f WHERE f.status = 'new' ORDER BY f.created_at LIMIT ${limit}`) as Row[];
    return rows.map(toReport);
  },
  async openClusters() {
    const rows = (await sql`
      SELECT ${CLUSTER_COLS} FROM feedback_cluster
      WHERE issue_state IS DISTINCT FROM 'closed' ORDER BY updated_at DESC LIMIT 200`) as Row[];
    return rows.map(toCluster);
  },
  async applyVerdict(report, v, model, cost) {
    return sql.begin(async (tx) => {
      // The row first: a row whose status is not new gets nothing written, not even a cluster.
      const claimed = (await tx`SELECT 1 FROM feedback WHERE id = ${report.id}::uuid AND status = 'new' FOR UPDATE`) as Row[];
      if (claimed.length === 0) return { written: false as const };
      const clusterId = await fileInCluster(tx, v);
      await tx`
        UPDATE feedback SET category = ${v.category}, severity = ${v.severity}, cluster_id = ${clusterId}::uuid,
          status = ${v.category === "spam" ? "spam" : "triaged"}, triaged_at = now(),
          triage_model = ${model}, triage_cost = ${cost}
        WHERE id = ${report.id}::uuid`;
      return { written: true as const, clusterId };
    });
  },
  async dirtyClusters() {
    const clusters = ((await sql`
      SELECT ${CLUSTER_COLS} FROM feedback_cluster WHERE dirty AND issue_state IS DISTINCT FROM 'closed'`) as Row[]).map(toCluster);
    if (clusters.length === 0) return [];
    const members = ((await sql`
      SELECT ${REPORT_COLS} FROM feedback f JOIN feedback_cluster c ON c.id = f.cluster_id
      WHERE c.dirty AND c.issue_state IS DISTINCT FROM 'closed' AND f.status IN ${LIVE}
      ORDER BY f.created_at`) as Row[]).map(toReport);
    return clusters.map((cluster) => ({ cluster, members: members.filter((m) => m.clusterId === cluster.id) }));
  },
  async markIssued(clusterId, issueNumber) {
    await sql.begin(async (tx) => {
      await tx`
        UPDATE feedback_cluster SET issue_number = ${issueNumber}, issue_state = COALESCE(issue_state, 'open'),
          dirty = false, updated_at = now()
        WHERE id = ${clusterId}::uuid`;
      await tx`
        UPDATE feedback f SET status = CASE WHEN f.id = first.id THEN 'issued' ELSE 'duplicate' END
        FROM (SELECT id FROM feedback WHERE cluster_id = ${clusterId}::uuid ORDER BY created_at LIMIT 1) first
        WHERE f.cluster_id = ${clusterId}::uuid AND f.status IN ${LIVE}`;
    });
  },
  async closeCluster(clusterId) {
    await sql.begin(async (tx) => {
      await tx`UPDATE feedback_cluster SET issue_state = 'closed', updated_at = now() WHERE id = ${clusterId}::uuid`;
      // A member never published in the issue goes back to new, to be filed afresh.
      await tx`UPDATE feedback SET status = 'new', cluster_id = NULL WHERE cluster_id = ${clusterId}::uuid AND status = 'triaged'`;
      await tx`UPDATE feedback SET status = 'closed' WHERE cluster_id = ${clusterId}::uuid AND status IN ${LIVE}`;
    });
  },
  async reopenCluster(clusterId) {
    await sql.begin(async (tx) => {
      await tx`UPDATE feedback_cluster SET issue_state = 'open', dirty = true, updated_at = now() WHERE id = ${clusterId}::uuid`;
      await tx`UPDATE feedback SET status = 'triaged' WHERE cluster_id = ${clusterId}::uuid AND status = 'closed'`;
    });
  },
  async issuedClusters() {
    return ((await sql`SELECT ${CLUSTER_COLS} FROM feedback_cluster WHERE issue_number IS NOT NULL`) as Row[]).map(toCluster);
  },
  async recordFailure(reportId, max) {
    const rows = (await sql`
      UPDATE feedback SET triage_failures = triage_failures + 1,
        status = CASE WHEN triage_failures + 1 >= ${max} THEN 'unparsed' ELSE status END
      WHERE id = ${reportId}::uuid AND status = 'new' RETURNING status`) as { status: string }[];
    return rows[0]?.status === "unparsed";
  },
  async loadSpend(month) {
    const rows = (await sql`SELECT usd FROM feedback_triage_spend WHERE month = ${month}`) as { usd: number }[];
    return Number(rows[0]?.usd ?? 0);
  },
  async addSpend(month, usd) {
    await sql`
      INSERT INTO feedback_triage_spend (month, usd, requests) VALUES (${month}, ${usd}, 1)
      ON CONFLICT (month) DO UPDATE SET usd = feedback_triage_spend.usd + excluded.usd, requests = feedback_triage_spend.requests + 1`;
  },
};
