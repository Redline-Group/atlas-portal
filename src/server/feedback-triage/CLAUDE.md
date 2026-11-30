# Feedback triage

`pnpm sync:feedback-triage` (`src/server/sync-feedback-triage.ts`, tail lane `feedback-triage` in `scripts/lib/worker-steps/tail.mjs`) files in-app feedback (`feedback` table, `src/server/feedback.ts`) as GitHub issues. `--dry-run` classifies and logs without writing a verdict or touching GitHub. It does still spend.

## The pass (`run.ts`)

1. **Classify**: one request per `status='new'` report (`FEEDBACK_TRIAGE_MODEL`, a flash-tier model, about $0.001 each). The request carries the report and the open clusters (`prompt.ts`). The reply sets the category, severity, `duplicate_of` and a title and summary. A report that joins a cluster rewrites that cluster's title and summary.
2. **Issue**: each cluster whose issue is behind (`dirty`) gets one issue opened or edited. The body is rendered by `issue-body.ts`: the summary first, then every member report verbatim. The earliest member becomes `issued` and the rest `duplicate`.
3. **Sync back**: a closed issue moves its cluster and members to `closed`. A closed cluster is not offered for dedupe again, so a recurrence opens a new issue.

Status values are listed in `types.ts` (`FeedbackStatus`).

## Rules

- **A verdict is written only from a whole, valid reply.** Its enums must parse, and its `duplicate_of` must be a cluster that was offered. Otherwise the report stays `new`. A failed request ends the run.
- **Spend stays under `FEEDBACK_TRIAGE_MONTHLY_USD`**, recorded per UTC month in `feedback_triage_spend` from the cost OpenRouter reports. A request that reports no cost is charged `FEEDBACK_TRIAGE_RESERVE_USD`. Only a timeout counts as maybe billed.
- **No issue text may contain a live `@claude`.** Issues are opened by the `redline-atlas-updater` App, which `claude.yml` allow-lists, so a mention would start a fix run. `defang` breaks every `@` from a report or the model. Fixes are requested by a person commenting on the issue.
- **An issue is found again by its marker** (`<!-- feedback-cluster:<id> -->`), so a crash between create and record does not open a second one.
- **Issues are public.** Report text goes in verbatim (already passed through `redact` at submission), and the reporter is never identified.
- GitHub access is an installation token of the App (`FEEDBACK_GITHUB_APP_ID` / `_PRIVATE_KEY`, `github.ts`), not a connector or a personal token. Without them, reports are classified and stay `triaged`.

The unit tests run on `fake-store.ts`. A change to `store-pg.ts` needs a run against a real Postgres (the `postgres-jsonb` skill).
