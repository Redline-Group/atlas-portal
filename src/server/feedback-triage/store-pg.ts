// Postgres side of the triage pass (migrations 019 and 053). Follows the
// postgres-jsonb skill: jsonb columns arrive decoded, timestamps are read as ::text.
import { sql } from "../db.ts";
import type { Cluster, Report, TriageStore } from "./types.ts";

// Column lists are repeated in each query: Bun.sql fragments are not nested anywhere in this codebase.
type Row = Record<string, any>;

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
  dirty: r.dirty,
});

const REPORT_STATES = ["triaged", "issued", "duplicate"];

export const realStore: TriageStore = {
  async newReports(limit) {
    const rows = (await sql`SELECT id::text AS id, created_at::text AS created_at, message, url, node_id, app_commit, atlas_commit, user_agent, console, status, cluster_id::text AS cluster_id FROM feedback WHERE status = 'new' ORDER BY created_at LIMIT ${limit}`) as Row[];
    return rows.map(toReport);
  },
  async openClusters() {
    const rows = (await sql`
      SELECT id::text AS id, title, summary, category, severity, issue_number, issue_state, dirty FROM feedback_cluster
      WHERE issue_state IS DISTINCT FROM 'closed' ORDER BY updated_at DESC LIMIT 200`) as Row[];
    return rows.map(toCluster);
  },
  async applyVerdict(report, v, model, cost) {
    return sql.begin(async (tx) => {
      let clusterId: string | null = null;
      if (v.category !== "spam" && v.duplicateOf) {
        await tx`
          UPDATE feedback_cluster SET title = ${v.title}, summary = ${v.summary}, dirty = true, updated_at = now(),
            severity = CASE WHEN ${v.severity} = 'high' THEN 'high' ELSE severity END
          WHERE id = ${v.duplicateOf}::uuid`;
        clusterId = v.duplicateOf;
      } else if (v.category !== "spam") {
        const rows = (await tx`
          INSERT INTO feedback_cluster (title, summary, category, severity)
          VALUES (${v.title}, ${v.summary}, ${v.category}, ${v.severity}) RETURNING id::text AS id`) as Row[];
        clusterId = rows[0].id;
      }
      await tx`
        UPDATE feedback SET category = ${v.category}, severity = ${v.severity}, cluster_id = ${clusterId}::uuid,
          status = ${v.category === "spam" ? "spam" : "triaged"}, triaged_at = now(),
          triage_model = ${model}, triage_cost = ${cost}
        WHERE id = ${report.id}::uuid AND status = 'new'`;
      return clusterId;
    });
  },
  async dirtyClusters() {
    const clusters = ((await sql`SELECT id::text AS id, title, summary, category, severity, issue_number, issue_state, dirty FROM feedback_cluster WHERE dirty AND issue_state IS DISTINCT FROM 'closed'`) as Row[]).map(toCluster);
    const out = [];
    for (const cluster of clusters) {
      const rows = (await sql`
        SELECT id::text AS id, created_at::text AS created_at, message, url, node_id, app_commit, atlas_commit, user_agent, console, status, cluster_id::text AS cluster_id FROM feedback
        WHERE cluster_id = ${cluster.id}::uuid AND status IN ${sql(REPORT_STATES)} ORDER BY created_at`) as Row[];
      out.push({ cluster, members: rows.map(toReport) });
    }
    return out;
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
        WHERE f.cluster_id = ${clusterId}::uuid AND f.status IN ${sql(REPORT_STATES)}`;
    });
  },
  async closeCluster(clusterId) {
    await sql.begin(async (tx) => {
      await tx`UPDATE feedback_cluster SET issue_state = 'closed', updated_at = now() WHERE id = ${clusterId}::uuid`;
      await tx`UPDATE feedback SET status = 'closed' WHERE cluster_id = ${clusterId}::uuid AND status IN ${sql(REPORT_STATES)}`;
    });
  },
  async issuedClusters() {
    const rows = (await sql`SELECT id::text AS id, title, summary, category, severity, issue_number, issue_state, dirty FROM feedback_cluster WHERE issue_number IS NOT NULL AND issue_state = 'open'`) as Row[];
    return rows.map(toCluster);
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
