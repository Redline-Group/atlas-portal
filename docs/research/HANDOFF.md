# Handoff: Stability Scope review and Atlas monitoring tools

Everything is on branch `claude/amazing-goldberg-f2r2cf` of `Redline-Group/atlas-portal`, under `docs/research/`. No PR is open. Atlas text throughout is as of commit `3258eea`.

## Goal now

Check that the findings are accurate, then package them so they can be presented, first in internal docs. **Don't hunt for new problems:** the Atlas has plenty, and it's easy to get distracted. Two topics:

1. Monitoring the Atlas calls for vs monitoring that actually exists.
2. The Stability Scope findings.

## Files

| File | What it is | State |
|---|---|---|
| `atlas-stability-log.md` | The full Stability Scope review: patterns, four priority tables, 18 detailed entries, and a table of findings already being addressed elsewhere | Done. Today's forum findings are folded in |
| `atlas-stability-comments.md` | Comments for PRs and issues that touch a finding | All posted (#883 plus a follow-up reply, #154, #1091 as 4.1 and 4.2, #341). The #403 comment was dropped |
| `atlas-stability-issues.md` | Drafts A to F for new issues in `soterlabs/next-gen-atlas-private`: A 103% band gap; B conservatorship vote route; C formula defects #403 leaves; D keeper addresses; E phase-out overshoot; F "Stars" | **Not filed.** Not yet put through a strongest-points-only pass |
| `atlas-monitoring-gaps.md` | Table of all 25 tools the Atlas calls for (each row cites its document), each with a status and a "Covered by" link | Done: 6 Found, 2 Private, 3 Partial, 14 Missing |
| `atlas-monitoring-briefs.md` | Briefs: A Redline keeper monitor; B Soter penalty ledger and alerts; C Ozone conformance monitor and automated Sentinel | Draft. Needs reshaping into deliverable 1B |

## Deliverables still to do

### 1A. Monitors table, plus how to make found tools discoverable

The table is done (`atlas-monitoring-gaps.md`). Still to add: a short section suggesting that each found tool be recorded in the Atlas. The Atlas pattern is an Active Data document naming the URL and the responsible party. Where an Atlas edit isn't wanted, the fallback is another public pointer people can find.

Found tools that the Atlas doesn't record:
- BA Labs' financial.skyeco.com pages (the RRC page, Risk Capital Coverage, Rate Limits, Capital Management, PSM), which sit alongside the Atlas-named RRC dashboard (A.2.2.10.1.1.3.2.1.1);
- Soter's settle.soterlabs.com;
- the settlement-cycle repo.

The three tools the Atlas does name are the RRC dashboard (A.2.2.10.1.1.3.2.1.1), the stUSDS dashboard (A.4.4.1.3.8.5.2.1) and USDS supply (A.3.5.3.2.1.1).

### 1B. Proposal: Redline builds and maintains the keeper monitor, or else one monitor for Soter

- **First choice: keeper liveness and funding** (A.3.7.1.4).
  - The Atlas assigns no one, and it can be built from public data.
  - Redline runs no keepers, so its check is independent.
  - No dashboard covers it. The only keeper monitor ever found is a 2023 TechOps Grafana board.
  - Evidence: Chainlink's stream ended 2026-05-23, its upkeep has been idle since about August, and one address made every recent oracle-job call. See the Keepers entry in the log and comment 3.
- **Fallback: build for Soter the interim penalty ledger and breach alerts** (A.2.2.10.1.1.3.2.1.3.1, A.2.2.10.1.1.3.2.1.3.3).
  - BA Labs already publishes daily Total Risk Capital, RRC and Encumbrance Ratio per Prime.
  - What's missing is per-second shortfall accrual, alerts at 90% and 100%, and reconciliation against TRC Reports.
  - Core GovOps (Soter) finalizes penalties from that ledger.
- **Format:** concise, with the infrastructure listed by type only. The user does not want dollar or engineer-time estimates. `atlas-monitoring-briefs.md` has the material.

### 2. One decision-ready write-up per Stability Scope finding

16 write-ups, one per finding entry in the log, in `docs/research/stability-edits/NN-slug.md`. Each lets a reader answer quickly: **Yes, make this edit / Not now / No, this is wrong.** This was started with four subagents and stopped before any file was written.

The planned files:
1. `01-sky-backstop`
2. `02-keepers`
3. `03-peg-defense`
4. `04-risk-capital-penalties`: keep the 103% gap and the vote route as short bullets inside the edit. The 90% consequence is handled by #883.
5. `05-risk-capital-formulas`: leave out the loss-given-default and idle-USDC points, which #403 removes.
6. `06-base-rate-authority`
7. `07-lite-psm`
8. `08-risk-capital-paths`: srUSDS, Senior Risk Capital and TEJRC, merged into one finding.
9. `09-minimum-asc`
10. `10-demand-absorption-buffer`
11. `11-sky-core-vaults`
12. `12-genesis-phase-out`: leave out the sign problem, which #1091 and #1079 handle. Note that the 125M/150M overlap was intended (private issue #94).
13. `13-genesis-backstop-automation`
14. `14-near-term-ethena`: leave out the Ethena clause, which #403 removes.
15. `15-non-circulating-positions`: note that the two-row scope was deliberate (private issue #868).
16. `16-stars`

Every finding was re-checked against the Atlas at `3258eea` and against both Notion databases and recent soterlabs issues. All hold, none is fully tracked elsewhere, and the log carries the wording corrections. Findings 12 (Genesis phase-out) and 15 (non-circulating positions) are the weakest, so "Not now" is a fair outcome for both.

Template for each, aiming at 250 to 450 words:

```
# <Plain title>
**Edit proposed:** <one sentence: what changes, in which document(s)>
## The problem      2–5 bullets, Atlas doc_no inline, verbatim quotes where wording matters
## Why it matters   1–3 sentences
## Proposed edit    per document: Replace "<current>" with "<new>" / Add / Delete
## Related work     only if an open PR/issue touches it
## Decision         [ ] Yes, make this edit  [ ] Not now  [ ] No, this is wrong (why: ...)
```

Accuracy rules:
- Re-check every Atlas quote with `atlas_get`.
- Use only what the log establishes, and report anything doubtful instead of including it.
- Keep on-chain numbers only where a conclusion depends on them.
- Write present-tense facts: no revision history, no intro paragraph.
- Run `pnpm cite:check` on every file.
- Plan a separate review pass, by a fresh reviewer, before presenting.

## Preferences the user has stated

- **Writing.** Concise. No revision history ("added on…", "Update:"). Don't write intros; the user writes them. Comments include only the strongest, clearest points, quote the conflicting text, and give sources as "according to X" with links. Sentence-level wording is the user's call.
- **Scope.** Comments cover only lines or documents the PR or issue edits; everything else goes into separate issues. Never mention the private repo in a public-repo comment.
- **Numbers and estimates.** Exact on-chain numbers matter only when they change a conclusion. No engineering-time or dollar estimates.
- **GitHub.** Nothing is posted to GitHub without the user's go-ahead; the user posts the comments. Before adding an `@` mention, confirm the login exists.
- **Citations.** Every report claim needs an in-context Atlas citation (`pnpm cite:check`, per CLAUDE.md).

## Environment notes

These hosts were added to the Default environment's allowlist this session:
- `sky.data.blockanalitica.com`, `info-sky.blockanalitica.com` and `info.sky.money` (BA Labs dashboards);
- `settle.soterlabs.com` (Soter).

The dashboards are browser apps. Render them with the preinstalled Playwright, using CommonJS `require("playwright")`.

The `soterlabs/settlement-cycle` GitHub repo is not attached to the session; its link comes from the forum. The private atlas repo `soterlabs/next-gen-atlas-private` is attached, with a clone at `/home/user/next-gen-atlas-private`.

## Open decisions for the user

- Whether to file issue drafts A to F, after a strongest-points pass. Draft D overlaps the keeper proposal.
- Where the write-ups go: Notion's "Docs: Redline" database, or the repo. An earlier attempt to create a Notion page failed on the workspace's block limit.
- Whether these research docs go to `main` through a PR.
