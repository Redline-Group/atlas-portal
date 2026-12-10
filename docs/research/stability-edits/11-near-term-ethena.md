# "Near term" in Perpetual Positions has no owner or date

**Smallest edit:** In Near-Term Treatment (A.3.2.2.1.1.1.2.1), replace "In the near term" with a named owner and a date or trigger for the perpetual-positions model.

## The problem

Near-Term Treatment · A.3.2.2.1.1.1.2.1 ([link](https://atlas.redline.support/atlas?id=92727d50-1ca0-48a9-93a0-0e504e845654)) :

> In the near term pending development of the implementation of the model for perpetual positions, the Instance Financial CRRs specified in the documents herein will apply.

- The parent says the model "will be specified in a future iteration of the Atlas" (A.3.2.2.1.1.1.2). Neither names an owner, date or deliverable, and "near term" has run since June 2025 (history of A.3.2.2.1.1.1.2.1).
- Most of the Ethena positions it prices no longer exist; the Superstate treatment it also covers (A.3.2.2.1.1.1.2.1.2) was not checked. Spark's USDe and sUSDe instances are already Completed with rate limits of 0 (A.6.1.1.1.2.6.1.4, A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2), and on-chain they hold nothing beyond dust. On-chain, Grove never held USDe or sUSDe.
- The one that may remain, Grove's Pendle PTs (held through a broker, if at all), shows coverage "Pending" (A.6.1.1.2.2.6.1.3.1.4.3.1, A.6.1.1.2.2.6.1.3.1.4.4.1), and its CRR depends on a maturity the Atlas does not record (A.3.2.2.1.1.1.2.1.1.1.3.1).

## Why it matters

Because the model has no owner or date (A.3.2.2.1.1.1.2.1), nothing schedules a review of a treatment that prices mostly closed Ethena positions, and the Atlas alone gives no way to check the one that may remain (A.6.1.1.2.2.6.1.3.1.4.3).

## Smallest edit

- **Near-Term Treatment · A.3.2.2.1.1.1.2.1.** Replace "In the near term pending development of the implementation of the model for perpetual positions," with "Until the [Responsible Party] specifies the implementation of the model for perpetual positions, due by [date or trigger],".

## Fuller edit

- Record the PT contract address and maturity in each of Grove's PT instances (A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4).
- Optionally remove Spark's Ethena instances, which are already Completed (A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2).

## Likely objection

"Public #403 is rewriting this area, so wait." It rewrites the Ethena documents but keeps "In the near term" in its proposed A.3.2.2.1.1.1.2.1, so the edit is still needed after it merges. Once it does, re-check:
- whether the near-term sentence keeps its wording and doc_no;
- which Pendle documents remain, and whether they still depend on a maturity;
- whether Grove's PT instances still show "Pending".

## Related work

- [Public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (open) removes the maturity-decay documents and keeps "In the near term" (proposed A.3.2.2.1.1.1.2.1).
- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the same label (A.3.2.2.1.1.1.2.1).

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
