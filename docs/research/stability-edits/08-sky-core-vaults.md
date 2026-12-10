# Sky Core Vaults: broken and expired clauses, and no end state

**Smallest edit:** two plain corrections: repoint the eight Stability Fee lines from the non-existent A.3.9 to A.3.7.1.3, and give "20 million" a unit (A.3.7.1.1.3.1). The lapsed oracle dates (A.3.7.1.1.4) need a decision, not a correction.

## The problem

- **A reference to nothing.** All eight vault types say the fee is "set by the SP-BEAM specified in A.3.9" (A.3.7.1.1.1.1 to A.3.7.1.1.1.8). There is no A.3.9; SP-BEAM is A.3.7.1.3, as A.3.7.1.1.2.3 already cites.
- **A lapsed date.** Oracles · A.3.7.1.1.4:

  > The Native Vault Engine collateral types of ETH, STETH, WBTC will specifically use the Chronicle v3 oracle solution, until at least January 1st 2026. […]
  >
  > Other oracle solutions, including diversified oracles, will only be considered until January 1st, 2026, and only if there are unresolvable security concerns with the Chronicle v3 oracles.

- **No unit.** Types are offboarded "if they fall below a total debt of 20 million" (A.3.7.1.1.3.1); vault amounts are in Dai (A.3.7.1.1.1.1).
- **No end state** for the deprecation (A.3.7.1.1), with about 368 million Dai of debt remaining (on-chain, Ethereum block 26,556,421).

## Why it matters

A reader following A.3.9 finds nothing, and no one can tell which oracle policy applies now (A.3.7.1.1.4).

## Smallest edit

- **A.3.7.1.1.1.1 to A.3.7.1.1.1.8:** Replace "A.3.9 - Measures For Endgame Transition - Stability Parameter Bounded External Access Module" with "A.3.7.1.3 - Stability Parameter Bounded External Access Module".
- **A.3.7.1.1.4 (a decision, not a correction):** both restrictions are time-limited and have lapsed, so deleting the dates would make them permanent. Choose one: (a) replace both dates with a new date; (b) delete the dates, making the Chronicle v3 mandate and the bar on other oracles permanent; (c) delete the clause (A.3.7.1.1.4).
- **A.3.7.1.1.3.1:** Replace "a total debt of 20 million" with "a total debt of 20 million Dai".

## Fuller edit

- State the end state (run-off, or closure on a date) and the debt level at which the Article is removed (A.3.7.1.1).
- Link the 20 million rule (A.3.7.1.1.3.1) to the offboarding procedure (A.3.7.1.5.2.1); on-chain, every type except ETH-A and ETH-C is below it.
- Give "gradually increased" a schedule or stop condition (A.3.7.1.1.2.3).

## Likely objection

"Raising fees to push borrowers out is the plan; no end state is needed." The two corrections leave the plan untouched (A.3.7.1.1); the oracle item is a separate choice, made explicit.

## Related work

- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the A.3.9 reference, the expired oracle dates and the 20 million rule not being applied (A.3.7.1.1.1, A.3.7.1.1.4, A.3.7.1.1.3.1). No PR.
- [Public #401](https://github.com/sky-ecosystem/next-gen-atlas/pull/401) (merged) sets WBTC `chip` and `tip` to 0 and keeps the A.3.9 reference (A.3.7.1.1.1.6 to A.3.7.1.1.1.8).

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
