# Edit Candidates false positives: what caused them, and the rules that now remove them

**Date:** 2026-12-10
**Corpus as reviewed:** `public/potential-mistakes.json` at 283 findings and 123 rejected rows, the live `GET /api/edit-candidates` at atlas SHA `ad5d31d9` (313 rows, 55 of them written by the atlas worker and never reviewed), and the external "Atlas Potential Mistakes Findings Tracker" in Notion (388 rows from the 2026-09-16 report).
**Question:** which step of the Edit Candidates process produced each false positive, and which can a rule remove instead of a veto?
**Method:** every row of `rejected` was sorted by the step that produced it (the corpus detector, the model's reading, or the merge of the two passes). Each step with a repeated cause got a rule, measured on the reviewed rows: what it removes, and that it removes no accepted row. The unreviewed worker rows were read beside their parent, children and siblings, against the strict test from [2026-09-16-mistakes-contradiction-false-positives.md](2026-09-16-mistakes-contradiction-false-positives.md).
**Who decided:** Claude (an AI assistant) sorted the vetoes, wrote the rules and reviewed the worker rows with two reviewer subagents, spot-checking their verdicts against the atlas. Every veto this note adds carries `rejectedBy: "ai-review"`: no person has confirmed them row by row.

---

## The Notion tracker

The tracker's verdicts fall into three groups.

| Tracker status | Rows | Where it stands in the repo |
|---|---|---|
| Report rejected, Duplicate finding | 42 | Already in `rejected`; they came from the report's own 2026-09-16 review. |
| Fixed on main | 92 | The hand-run report was not refreshed after upstream fixed them. The atlas worker now re-reads every changed document, and re-reading replaces a document's rows, so this class no longer accumulates. A check of the 41 live rows whose quote is not literal atlas text found no stale row: 37 are reviewer-elided quotes whose pieces are all present, 3 are heading-split, 1 differs by a curly apostrophe. |
| Candidate edit, other | 254 | Not a false-positive verdict. |

The tracker is a snapshot of the September report. The repo has moved on since: most of its rejected rows are in `rejected`, and the report now carries rows the tracker never saw.

## Causes of the 123 vetoes

| Step | Cause | Vetoes (approx.) | Fix |
|---|---|---|---|
| Merge of the two passes | Both passes, or one pass twice, file the same defect in one passage | 29 | Rule: one row per (document, category, passage) |
| Corpus detector | Each artifact names its own thing (its executor agent, multisig, primitive) | 12 | Rule: own names |
| Corpus detector | Same words, other order or number | 5 | Rule: wording only |
| Corpus detector | The odd artifact's own children explain the extra words | 4 | Rule: own children |
| Corpus detector | A document row on the odd artifact already reports it | 4 | Rule: repeats a document finding |
| Model reading | A parent rule read without its children (their exceptions and elaborations) | 11 | Veto (a prompt change was measured and did not help) |
| Model reading | General rule beside a narrower one, default beside its exception, now beside later, a duty beside a zero budget | 30 | Veto |
| Model reading | A sibling or house convention reported as an inconsistency | 22 | Veto |
| Other | Fixed upstream, speculation, judgement calls | 9 | Veto |

### One row per passage

`onePerPassage` (`scripts/lib/mistakes-passage.ts`) keeps the most confident of the rows that name the same document and category and whose quotes overlap (one contains the other, or they share a 20-character run). The worker sweep, the hand merge and the eval all use it. Category is part of the key on purpose: keyed on the passage alone it would merge three pairs the review kept as separate defects (a misspelling and a run-on sentence in one sentence, for example). With category in the key it catches 8 of the 25 document-level duplicate vetoes and merges no pair a review kept apart. It also found two accepted pairs that are themselves duplicates; they move to `rejected` below.

### The corpus detector

`template-divergence` now skips a divergence the artifacts may legitimately have (`scripts/lib/mistakes-corpus-legit.ts`). Re-derived on the current atlas it emits 13 rows, not 30. All 9 rows the reviews accepted are still emitted; 17 of the 19 it re-raised from `rejected` are gone. The 2 that remain (circulating against total supply, a coverage phrase) are judgement calls, left to a person. It also emits 2 rows no review has seen yet.

### The model's reading

A prompt change was tried and measured, then dropped. It named the readings the reviews kept rejecting (a rule its children qualify, a default beside its exception, now beside later, a duty beside a zero budget), said a form the siblings share is the convention, asked for each defect once, and put a document's children in the context ahead of its siblings. `pnpm eval:edit-candidates --stage explain --context --explain-models google/gemini-4-carbon`, on the same reviewed file:

| Prompt | Batches | Reviewed findings found | Vetoes raised again | Clean documents flagged | Cost |
|---|---|---|---|---|---|
| Current | 38 of 38 | 160 of 259 | 16 of 84 | 12 of 300 | $4.73 |
| With the rules and children | 41 of 42 | 148 of 259 | 14 of 84 | 13 of 300 | $5.07 |

The change cost recall in both passes and did not cut the false positives it was written for. The prompt stays as it was. The model's false positives (about two thirds of all vetoes) are still handled by vetoes, which is why the review of the worker's rows below matters.

## Vetoes added

The two reviewers read 36 of the 55 unreviewed worker rows. They judged 15 false positives and 21 real. The 15 move to `rejected`, each with its reason:

| Document | Category | Why it is not a defect |
|---|---|---|
| A.2.2.9.2.2.3.2.4.1.1, A.2.2.9.2.2.3.6.4.1.1, A.2.2.9.2.2.3.4.4.1.1, A.2.2.9.2.2.3.5.4.1.1 | copy-paste, xref | The List Of Onboarding Integrators is one list for both primitives; its controller A.2.2.9.1.2.1.4.2 covers Integration Boost instances. |
| A.2.2.9.2.2.3.4.4.1 | structural | Its child A.2.2.9.2.2.3.4.4.1.1 specifies the update. |
| A.2.2.9.1.2.3.3.3 | naming | Shared template; the Integration Boost twin is identical. |
| A.2.2.10.1.1.1.2.3.1.6 | xref | The Configurator's children enumerate the registrations the reference points at. |
| A.2.2.10.1.1.1.2.3.1.2.28 | contradiction | Its parent lists Facets "approved, or to be approved". |
| A.2.2.10.1.1.1.2.5.2.11.2.3, A.2.2.10.1.1.1.2.5.2.8.1.3, A.2.2.10.1.1.1.2.5.2.8.2.3 | naming | House convention: the Controller entry point is prefixed, the Facet's own function is not, in every sibling. |
| A.2.8.2.2.2.4.5, A.2.8.2.7.2.2.3 | xref | A.2.2.6.2.3.1 never held grant text, so "no longer" is wrong. |
| A.2.8.2.5.2.1 | naming | "Core Executor Agents" is the defined short form in the A.0 preamble. |
| A.6.1.1.1.3.6.2.2.6 | xref | Grove's parallel document uses the same template sentence. |

Two accepted rows were duplicates of a row beside them and move to `rejected`: `A.2.2.9.1.2.4.1.3.4.1#placeholder-2` and `A.6.1.1.1.2.6.1.2.2.3.6#grammar-2`.

## Open for a person

- **Real rows whose fix points the wrong way.** A.6.1.1.1.2.6.1.3.3.1.1.4.2.3.1 and .4.2.3.2 flag the USDT/USDT0 mix inside Spark's Arbitrum instance, and suggest USDT; the token on Arbitrum is USDT0, so the edit belongs on .2.1.3 and .4.2.1. A.6.1.1.1.3.6.2.2 suggests "Spark Asset Foundation", but the entity's own definition A.6.1.1.1.2.1.1.3.1.1.7.1 says "Spark Assets Foundation". The rows stay, because the inconsistency is real.
- **19 worker rows were not reviewed**, most of them TBD placeholders.
- **The 2 new detector rows** (the `role` naming, a Keel/Skybase phrase) appear on the next full hand merge.
- **The `ai-review` vetoes** in this note await a person's confirmation.
