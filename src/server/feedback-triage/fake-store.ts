// In-memory TriageStore with the same status rules as store-pg.ts, for unit tests.
import type { Cluster, Report, TriageStore, Verdict } from "./types.ts";

const LIVE = new Set(["triaged", "issued", "duplicate"]);

export function report(id: string, message: string, at = `2026-11-0${id.length % 9}T00:00:00Z`): Report {
  return { id, createdAt: at, message, url: "https://x/atlas", nodeId: null, appCommit: null, atlasCommit: null, userAgent: null, console: [], status: "new", clusterId: null };
}

class FakeStore implements TriageStore {
  clusters: Cluster[] = [];
  spend = new Map<string, number>();
  private n = 0;
  reports: Report[];
  constructor(reports: Report[]) {
    this.reports = reports;
  }

  private membersOf(id: string) {
    return this.reports.filter((r) => r.clusterId === id && LIVE.has(r.status)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  private cluster(id: string) {
    return this.clusters.find((c) => c.id === id)!;
  }

  newReports = async (limit: number) => this.reports.filter((r) => r.status === "new").slice(0, limit);
  openClusters = async () => this.clusters.filter((c) => c.issueState !== "closed");
  issuedClusters = async () => this.clusters.filter((c) => c.issueNumber);
  failures = new Map<string, number>();
  loadSpend = async (m: string) => this.spend.get(m) ?? 0;
  addSpend = async (m: string, usd: number) => void this.spend.set(m, (this.spend.get(m) ?? 0) + usd);
  dirtyClusters = async () =>
    this.clusters.filter((c) => c.dirty && c.issueState !== "closed").map((cluster) => ({ cluster, members: this.membersOf(cluster.id) }));

  async applyVerdict(r: Report, v: Verdict) {
    if (r.status !== "new") return undefined;
    let id: string | null = null;
    if (v.category !== "spam" && v.duplicateOf) {
      id = v.duplicateOf;
      Object.assign(this.cluster(id), { title: v.title, summary: v.summary, dirty: true });
    } else if (v.category !== "spam") {
      id = `00000000-0000-4000-8000-${String(++this.n).padStart(12, "0")}`;
      this.clusters.push({ id, title: v.title, summary: v.summary, category: v.category, severity: v.severity, issueNumber: null, issueState: null, dirty: true });
    }
    Object.assign(r, { status: v.category === "spam" ? "spam" : "triaged", clusterId: id });
    return id;
  }

  async markIssued(id: string, issueNumber: number) {
    const c = this.cluster(id);
    Object.assign(c, { issueNumber, issueState: c.issueState ?? "open", dirty: false });
    this.membersOf(id).forEach((r, i) => (r.status = i === 0 ? "issued" : "duplicate"));
  }

  async recordFailure(id: string, max: number) {
    const n = (this.failures.get(id) ?? 0) + 1;
    this.failures.set(id, n);
    const r = this.reports.find((x) => x.id === id)!;
    if (n >= max) r.status = "unparsed";
    return r.status === "unparsed";
  }

  async reopenCluster(id: string) {
    Object.assign(this.cluster(id), { issueState: "open", dirty: true });
    for (const r of this.reports) if (r.clusterId === id && r.status === "closed") r.status = "triaged";
  }

  async closeCluster(id: string) {
    this.cluster(id).issueState = "closed";
    for (const r of this.membersOf(id)) r.status = "closed";
  }
}

export function fakeStore(reports: Report[]) {
  const store = new FakeStore(reports);
  return { store, clusters: store.clusters, spend: store.spend, reports };
}
