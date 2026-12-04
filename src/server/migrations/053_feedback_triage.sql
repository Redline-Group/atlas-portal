-- Feedback triage (src/server/sync-feedback-triage.ts): the atlas worker files
-- each new feedback row under a category and a cluster of reports about the
-- same problem, and opens one GitHub issue per cluster.
--
-- feedback.status moves new → triaged → issued | duplicate | spam, and to
-- closed when the cluster's issue is closed. A report the model cannot
-- classify after triage_failures unusable replies is parked as unparsed. The values are listed in
-- feedback-triage/types.ts; the column stays TEXT, as 019 made it.
CREATE TABLE IF NOT EXISTS feedback_cluster (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL,
  summary       TEXT NOT NULL,
  category      TEXT NOT NULL,
  severity      TEXT NOT NULL,
  issue_number  INT,
  issue_state   TEXT,                      -- 'open' | 'closed'; NULL until an issue exists
  dirty         BOOLEAN NOT NULL DEFAULT true, -- the issue body is behind the cluster
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- category, severity, triaged_at, triage_model and triage_cost are kept for
-- querying and auditing feedback in SQL; the pass itself reads the cluster's copy.
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS category     TEXT;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS severity     TEXT;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS cluster_id   UUID REFERENCES feedback_cluster(id) ON DELETE SET NULL;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS triaged_at   TIMESTAMPTZ;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS triage_model TEXT;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS triage_cost  DOUBLE PRECISION;
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS triage_failures INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS feedback_status  ON feedback(status, created_at);
CREATE INDEX IF NOT EXISTS feedback_cluster_members ON feedback(cluster_id);

-- Spend per UTC month ('YYYY-MM'), kept under FEEDBACK_TRIAGE_MONTHLY_USD.
CREATE TABLE IF NOT EXISTS feedback_triage_spend (
  month     TEXT PRIMARY KEY,
  usd       DOUBLE PRECISION NOT NULL DEFAULT 0,
  requests  INT NOT NULL DEFAULT 0
);
