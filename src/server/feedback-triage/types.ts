// The triage pass's data shapes and the seams it runs through. See CLAUDE.md here.

export const CATEGORIES = ["bug", "content", "feature", "ux", "question", "spam"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SEVERITIES = ["low", "medium", "high"] as const;
export type Severity = (typeof SEVERITIES)[number];

/** Values of feedback.status. Only `new` rows are read by the classify pass. */
export type FeedbackStatus = "new" | "triaged" | "issued" | "duplicate" | "spam" | "closed" | "unparsed";

/** The statuses of a report that still belongs to its cluster's issue. */
export const LIVE_STATUSES = ["triaged", "issued", "duplicate"] as const satisfies readonly FeedbackStatus[];

export interface Report {
  id: string;
  createdAt: string;
  message: string;
  url: string | null;
  nodeId: string | null;
  appCommit: string | null;
  atlasCommit: string | null;
  userAgent: string | null;
  console: { level: string; text: string }[];
  status: FeedbackStatus;
  clusterId: string | null;
}

export interface Cluster {
  id: string;
  title: string;
  summary: string;
  category: Category;
  severity: Severity;
  issueNumber: number | null;
  issueState: "open" | "closed" | null;
}

/** What one model reply decides for one report. */
export interface Verdict {
  category: Category;
  severity: Severity;
  duplicateOf: string | null;
  title: string;
  summary: string;
}

export type ApplyResult = { written: false } | { written: true; clusterId: string | null };

export interface TriageStore {
  newReports(limit: number): Promise<Report[]>;
  openClusters(): Promise<Cluster[]>;
  /** Files the report: joins `verdict.duplicateOf`, or a new cluster when it is null (none for spam). Writes nothing when the row is not `new`. */
  applyVerdict(report: Report, verdict: Verdict, model: string, cost: number | null): Promise<ApplyResult>;
  /** Counts one unusable reply; at `max` the row is parked as `unparsed`. Returns whether it was parked. */
  recordFailure(reportId: string, max: number): Promise<boolean>;
  dirtyClusters(): Promise<{ cluster: Cluster; members: Report[] }[]>;
  /** Records the issue and marks members: the earliest `issued`, the rest `duplicate`. */
  markIssued(clusterId: string, issueNumber: number): Promise<void>;
  closeCluster(clusterId: string): Promise<void>;
  /** Back to open after its issue was reopened: members return to `triaged` and the issue is re-rendered. */
  reopenCluster(clusterId: string): Promise<void>;
  /** Every cluster that has an issue, open or closed. */
  issuedClusters(): Promise<Cluster[]>;
  loadSpend(month: string): Promise<number>;
  addSpend(month: string, usd: number): Promise<void>;
}

export interface Completion {
  content: string;
  cost: number | null;
}

export interface IssueRef {
  number: number;
  state: "open" | "closed";
  body: string;
}

export interface IssueApi {
  /** Every open issue carrying the feedback label. */
  listFeedbackIssues(): Promise<IssueRef[]>;
  ensureLabels(names: string[]): Promise<void>;
  create(title: string, body: string, labels: string[]): Promise<number>;
  update(number: number, title: string, body: string): Promise<void>;
}

export interface TriageDeps {
  store: TriageStore;
  complete(system: string, user: string): Promise<Completion>;
  /** Opens the GitHub side when a run reaches it; null when no App is configured (reports are triaged, no issue is opened). */
  openIssues: (() => Promise<IssueApi>) | null;
  model: string;
  perRun: number;
  monthlyUsd: number;
  reserveUsd: number;
  dryRun: boolean;
  now(): number;
  log(line: string): void;
}
