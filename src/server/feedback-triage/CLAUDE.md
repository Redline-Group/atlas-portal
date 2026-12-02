# Feedback triage

`pnpm sync:feedback-triage` (`src/server/sync-feedback-triage.ts`, tail lane `feedback-triage` in `scripts/lib/worker-steps/tail.mjs`) files in-app feedback (`feedback` table, `src/server/feedback.ts`) as GitHub issues. `--dry-run` classifies and logs without writing a verdict or touching GitHub. It does still spend.

## The pass (`run.ts`)

1. **Sync back** (first, so a closed cluster is never offered for dedupe), from the list of **open** `feedback`-labelled issues: an issued cluster whose issue is not in it moves to `closed` with its published members; a member never published (triaged while GitHub was unreachable) goes back to `new` to be filed afresh. A recurrence then opens a new issue. A closed cluster whose issue is back in the list moves to open and `triaged`, and its body is re-rendered. Removing the `feedback` label by hand therefore reads as closing the issue. A listing that would be cut short (`MAX_PAGES`, `github.ts`) throws instead.
2. **Classify**: one request per `status='new'` report (`FEEDBACK_TRIAGE_MODEL`, a flash-tier model, about $0.001 each). The request carries the report and the open clusters (`prompt.ts`). The reply sets the category, severity, `duplicate_of` and a title and summary. A report that joins a cluster rewrites that cluster's title and summary.
3. **Issue**: each cluster whose issue is behind (`dirty`) gets one issue opened or edited. The body is rendered by `issue-body.ts`: the summary first, then every member report verbatim. The earliest member becomes `issued` and the rest `duplicate`.

Status values are listed in `types.ts` (`FeedbackStatus`).

## Rules

- **A verdict is written only from a whole, valid reply.** Its enums must parse, and its `duplicate_of` must be a cluster that was offered. Otherwise the report stays `new`; after `MAX_FAILURES` unusable replies it is parked as `unparsed`, so it is not paid for every run. A failed request ends the run. A verdict for a row that is no longer `new` writes nothing, not even its cluster.
- **Spend stays under `FEEDBACK_TRIAGE_MONTHLY_USD`**, recorded per UTC month in `feedback_triage_spend` from the cost OpenRouter reports. A request that reports no cost is charged `FEEDBACK_TRIAGE_RESERVE_USD`; a failed one is charged it when `maybeBilled` (`sync-edit-candidates.ts`) says it may have been billed. Spend is read once per run: this process holds `LOCK_KEYS.feedbackTriage` (`advisory-lock.ts`).
- **No issue text may contain a live `@claude`.** Issues are opened by the `redline-atlas-updater` App, which `claude.yml` allow-lists, so a mention would start a fix run. `issueTitle` and `issueBody` defang their whole output once, so no field can bypass it. Fixes are requested by a person commenting on the issue.
- **Nothing a reporter or the model writes renders as markdown or HTML outside a fence.** Context values are inline code and the summary is escaped (`issue-body.ts`). The body opens with a caution that the reports are untrusted, for the fix agent a maintainer may start on the issue.
- **An issue is found again by its marker** (`<!-- feedback-cluster:<id> -->`), so a crash between create and record does not open a second one.
- **Issues are public.** Report text goes in verbatim (already passed through `redact` at submission), and the reporter is never identified.
- GitHub access is an installation token of the App (`FEEDBACK_GITHUB_APP_ID` / `_PRIVATE_KEY`, `github.ts`), not a connector or a personal token. The token is minted when a run reaches the GitHub side (`openIssues`). Without the App variables, or when the token, the listing or publishing fails, the run logs it once and reports are still classified and stay `triaged`. Labels are sent only when an issue is created.

The unit tests run on `fake-store.ts`. A change to `store-pg.ts` needs a run against a real Postgres (the `postgres-jsonb` skill).
