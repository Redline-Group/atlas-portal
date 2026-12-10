# Stale name: "Stars" in the srUSDS yield formula

**Smallest edit:** In Monthly srUSDS Yield (A.3.2.2.4.2.3.2), rename "Stars" to "Prime Agents".

## The problem

- The formula in A.3.2.2.4.2.3.2 ([link](https://atlas.redline.support/atlas?id=cb9bb5b1-50a7-49d8-8ff6-27269061f87e)) uses "Total Interest Paid by Stars on ESRC Portion". Elsewhere the Stability Scope says Prime Agents or Primes.
- [Public #280](https://github.com/sky-ecosystem/next-gen-atlas/pull/280) (merged) edited this document and left the term in place.

## Why it matters

No srUSDS deployment was found, so the formula is not in use yet. It sets srUSDS yield once srUSDS launches (A.3.2.2.4.2.3.2).

## Smallest edit

- **Monthly srUSDS Yield · A.3.2.2.4.2.3.2.** Replace "Total Interest Paid by Stars on ESRC Portion" with "Total Interest Paid by Prime Agents on ESRC Portion".

## Likely objection

"Too trivial to raise on its own." Agreed. Batch it with other renames (A.3.2.2.4.2.3.2).

## Decision

[ ] Yes, smallest edit  [ ] Not now  [ ] No, this is wrong (why: ...)
