---
name: atlas-bump-fix
description: >
  Runbook for getting a blocked automated atlas bump merged: an
  `atlas-update/*` pull request by redline-atlas-updater[bot] whose CI went red,
  or an `atlas-blocked` issue where the bump never opened a PR. Triggered by the
  scheduled task that fires when a bump PR opens, or by phrases like "the atlas
  bump is blocked", "why isn't the bump merging", "fix the atlas bump", "bump
  CI failed". Covers waiting for CI, reproducing at the new atlas commit, fixing
  on a branch off main (never the bump branch), proving the fix at both atlas
  pins, and getting the bump rebuilt and merged.
license: MIT
---

# Atlas bump fix

`atlas-update.yml` opens a bump PR on branch `atlas-update/<short sha>` whenever
upstream atlas main moves past main's submodule pin. `atlas-bump-merge.yml`
merges it once CI and the E2E gate pass. It merges as the ATLAS_BOT App, which
bypasses the Railway deployment a bump never gets
(`scripts/lib/atlas-bump.ts` says why). Most bumps merge with no help. This
runbook is for the ones that don't.

## The rule that matters most

**Never commit to the `atlas-update/*` branch.** `isAtlasBump`
(`scripts/lib/atlas-bump.ts`) treats a PR as a bump only while every changed
file is in `ATLAS_BUMP_PATHS`. One other file makes it an ordinary PR that waits
forever on the Railway deployment. Fixes go on a branch off main. The updater
then rebuilds the bump from main: it runs on every push to main, hourly, and on
manual dispatch.

The same goes for the bump's snapshot and census baselines: don't hand-edit
them on the bump branch. The rebuild regenerates them with the fixed code.

## 1. Wait for CI

When started as the bump PR opens, CI has not run yet. Subscribe to the PR's
activity and end the turn. Don't poll.

- It merges: done. Stop.
- A required check fails: go to step 2.
- `atlas-bump-merge.yml` logs `Not merging: … not ready` and CI is green: read
  the reason it gives (usually the E2E gate still running) and wait again.

For an `atlas-blocked` issue there is no PR. The run log it links names the
gate that failed (usually `check:atlas` or the doc-drop guard), and the issue
body says what each one means. Go to step 2 with that.

## 2. Find the root cause

Read the failing job's log (`gh api repos/Redline-Group/atlas-portal/actions/jobs/<id>/logs`)
and name the exact assertion. Then find which atlas change caused it:

- `atlas_changed_between` (the `redline-atlas` MCP) with the old and new pins
  lists added, removed, moved and renumbered documents. The MCP's document text
  can lag the atlas, so confirm doc_nos and headings in the markdown itself.
- A test pinned to a UUID upstream deleted fails as "not found" or
  "expected false". Look for the document under a new UUID before deciding it
  is gone.
- A new directory title or heading pattern the graph code doesn't know shows
  up as a null field or a missing edge (for example "missing status meta").
  `classifyIcd`, the gates in `graph-patterns.mjs`, and `[drift]` lines in the
  build's stderr are the usual places.

Classify the cause before fixing it:

| Cause | Fix |
| --- | --- |
| The atlas grew a new shape our code should understand | Teach the code; keep the test's intent |
| A test or curated file names content upstream deleted | Point it at the surviving equivalent. Check every other place that names it too (rubrics, prompt catalogs, bakeoff sets) |
| Upstream regrouped its files | Follow `CLAUDE.md`'s layout rules and `ab-parse-check.mjs`. This is a loader change, not a test edit |
| Nothing atlas-related (flake, outage, a main regression) | Show it is red on main too or reproduces without the bump, and fix that instead |

Never weaken, skip or delete a test to get green. If a test's premise is
wrong, say why in the PR.

## 3. Reproduce locally

A cloud session starts with the submodule empty, and can't download Actions
artifacts (their storage host is not allowed). Build them instead:

```bash
pnpm install --frozen-lockfile
git submodule update --init --recursive          # main's pin
git -C vendor/next-gen-atlas fetch origin <new full sha>
git -C vendor/next-gen-atlas checkout <new full sha>
pnpm build:index && pnpm build:glossary && pnpm build:graph
npx vitest run <failing test files>
```

The artifact tests read `public/docs.json` and `public/relations.json`, which
those three builds produce.

## 4. Fix and prove it at both pins

Work on a branch off main. The fix has to pass at **both** atlas commits: main
keeps the old pin until the bump merges.

At the new commit:

```bash
npx vitest run                     # full suite
```

Then go back to main's pin and rebuild:

```bash
git -C vendor/next-gen-atlas checkout <main's pin>
pnpm build:index && pnpm build:glossary && pnpm build:graph
npx vitest run
pnpm test:snap                     # must pass unchanged: main's snapshot is for the old pin
```

If the fix changes graph output at the new commit, the bump's snapshot no
longer matches. That's expected; the rebuild in step 6 regenerates it. To see
the size of that change, copy the bump branch's
`graph-snapshots/__snapshots__/graph.snap.test.ts.snap` over yours, run
`pnpm test:snap` at the new commit, then restore yours.

Also run `npx tsc -p . --noEmit`, `pnpm lint`, `pnpm check:size` (a file you
touch must not grow past its pinned size), and `pnpm check:comments`.
Before committing, check out main's pin in the submodule again so the commit
doesn't carry a pointer change.

Follow the repo conventions in `CLAUDE.md`: a `patch-notes.md` bullet when
users will see the change, UUIDs rather than doc_nos as keys.

## 5. Open the PR and get it green

Open a PR to main. In its body, link the bump PR and name the upstream atlas
PR that caused the break. Watch it until CI is green.

Merge it only if the prompt or person that started you says you may. Otherwise
report that it is ready and wait.

## 6. Rebuild the bump and see it merge

Merging to main starts `atlas-update.yml`, which force-pushes the bump branch
rebuilt with the fix. If it hasn't started within a few minutes, dispatch it:

```bash
gh api -X POST repos/Redline-Group/atlas-portal/actions/workflows/atlas-update.yml/dispatches -f ref=main
```

Watch the bump PR's new head. When CI and the E2E gate pass,
`atlas-bump-merge.yml` merges it as `redline-atlas-updater[bot]`. If upstream
moved on meanwhile, the run opens a new bump PR for the newer commit instead;
follow that one.

If you can't fix the break, report what blocks you, with the failing
assertion and the atlas change behind it, and stop.
