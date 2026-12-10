# Risk Capital penalties are waived with no end condition

**Smallest edit:** give the Short-Term Exemption (A.3.2.2.7.2.1.1.7) an end date or an objective end trigger.

## The problem

Short-Term Exemption · A.3.2.2.7.2.1.1.7:

> While the Risk Framework undergoes refinement, penalties for any Prime Agent breaches of Required Risk Capital will be calculated by Core GovOps once the infrastructure is in place to do so. […] However, throughout this interim phase, such calculated penalties will not be formally assessed against Prime Agents, and consequently, Prime Agents will not be required to make payment for these penalties. […]

- **No end condition.** "While the Risk Framework undergoes refinement" has no date, owner or test, so the waiver never ends on its own (A.3.2.2.7.2.1.1.7).
- **The "short-term" text is over a year old,** unedited since 2025-11-07 (history of A.3.2.2.7.2.1.1.7).
- **The waived machinery is written out:** bands, schedules and collection (A.3.2.2.7.2.1.1.2 to A.3.2.2.7.2.1.1.6).

## Why it matters

Once a real breach happens, ending the waiver becomes a decision about one named Prime, much harder to make neutrally than an end set in advance (A.3.2.2.7.2.1.1.7).

## Smallest edit

**A.3.2.2.7.2.1.1.7:** Replace "However, throughout this interim phase, such calculated penalties will not be formally assessed" with "However, until [date], such calculated penalties will not be formally assessed". The first sentence's time clause stays as it is: it governs calculation, not the waiver.

A trigger instead of a date ("until Core GovOps has published the calculated penalties for [N] consecutive Monthly Settlement Cycles") needs a publication duty beside it and a backstop date ("or [date], whichever is earlier"), because calculation starts only "once the infrastructure is in place" (A.3.2.2.7.2.1.1.7).

## Fuller edit

- Core GovOps publishes the calculated penalties every Monthly Settlement Cycle (A.3.2.2.7.2.1.1.7).
- State whether breaches during the exemption are chargeable after it ends, and point to it from A.2.4.1.1 and A.2.2.10.1.1.3.2.1.3.3, which describe retroactive penalties without mentioning it.
- **103% gap:** in A.3.2.2.7.2.1.1.2.2, replace "greater than 103%" with "greater than or equal to 103%" (A.3.2.2.7.2.1.1.2.1 stops below 103%).
- **Vote route:** in A.3.2.2.7.2.3.2, replace "acts through a Governance Poll" with "acts through a Governance Poll or, for Prime Agent Conservatorship and Executor Accord Termination, an Executive Vote", matching A.3.2.2.7.2.3.1.

## Likely objection

"The waiver is deliberate, and #883/#893 are already changing this area." The edit keeps the waiver and only gives A.3.2.2.7.2.1.1.7 an end; #883 and #893 leave the open end as it is.

## Related work

- **[private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883) and [private #893](https://github.com/soterlabs/next-gen-atlas-private/pull/893)** (open, competing) handle the 90% Encumbrance Ratio consequence (A.3.2.2.7.2.1.1.7), not the end condition, the 103% gap or the vote route.
- **[public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403)** makes Phase-In breaches subject to the penalties in A.3.2.2.7.2, which this waiver leaves unpaid.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
