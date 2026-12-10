# Genesis phase-out: one month's step is not sized against the 125 million threshold

**Smallest edit:** In Phase-Out Amount (A.3.7.1.6.6.2.2), cap the month's total phase-out across all Genesis Agents at the excess of Aggregate Backstop Capital over 125 million USDS.

## The problem

- Phase-out pauses when Aggregate Backstop Capital falls below 125 million USDS (A.3.7.1.6.6.2.1.1). Below the 150 million Turbo-Fill Floor (A.3.5.3.2.2), 50% retention applies (A.2.3.1.2.3). The overlap is intended: [private #94](https://github.com/soterlabs/next-gen-atlas-private/issues/94) says "The $25M gap between phase-out floor ($125M) and ABC target ($150M) ensures the buffer is never depleted by phase-out activity." (The 150 million is the Turbo-Fill Floor, A.3.5.3.2.2; the target is 1.5% of circulating supply, A.3.5.3.2.1.)
- Each eligible agent's monthly step is 1 million USDS (A.3.7.1.6.6.2.2.1) plus the excess over 125 million divided by 10 (A.3.7.1.6.6.2.2.2). The only cap is on each agent's cumulative phased-out total (the capital Sky contributed, A.3.7.1.6.6.2.2); nothing caps a month's step against the excess.
- With all nine agents eligible, and each agent's Genesis Capital falling by its full step (only where total capital exceeds Eligible Genesis Capital, A.3.7.1.6.6), one month removes 9 million plus nine tenths of the excess. Any excess under about 90 million then ends the month below 125 million. The pause applies only after the threshold is crossed (A.3.7.1.6.6.2.1.1).
- This is hypothetical today: nothing is phased out (A.3.7.1.6.6.2.3.0.6.1), and eligibility needs a liquid token with at least 10 million USDS of average daily volume (A.3.7.1.6.6.2.1.2).

## Why it matters

Aggregate Backstop Capital is the loss layer behind Prime capital and the Surplus Buffer (A.3.7.1.6). The 125 million pause protects it (A.3.7.1.6.6.2.1.1), but one step can carry it past that line first.

## Smallest edit

- **Phase-Out Amount · A.3.7.1.6.6.2.2.** Add at the end: "The sum of the Total Phase-Out Amounts for all Genesis Agents in a month must not exceed the amount by which Aggregate Backstop Capital exceeds 125 million USDS. Where it would, each Agent's Total Phase-Out Amount is reduced in proportion to its Total Phase-Out Amount."

## Fuller edit

- **Sky Phase-Out Eligibility Conditions · A.3.7.1.6.6.2.1.1.** Add: "The 25 million USDS gap between the phase-out threshold and the Turbo-Fill Floor (see A.3.5.3.2.2) is intended as a buffer that phase-out does not deplete." Today the intent is recorded only in private #94.

## Likely objection

"Nothing is phased out, and the pause already stops phase-out below 125 million (A.3.7.1.6.6.2.1.1)." That's correct. This is hardening, and "Not now" is a fair outcome. The cap is one sentence, and it is easiest to add before the first agent becomes eligible (A.3.7.1.6.6.2.1.2).

## Related work

- [Private #1079](https://github.com/soterlabs/next-gen-atlas-private/pull/1079) (draft) renames Aggregate Backstop Capital to Sky Reserves and leaves the thresholds and the phase-out arithmetic unchanged.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
