# Minimum ASC: no penalty, and a detection tool with no visible output

**Smallest edit:** in A.3.3.2.2.2.1, have the Core Council Risk Advisor develop the detection tool by a date *and operate* it, and publish a monthly count of violations per Prime Agent.

## The problem

- "In the near term there will be no penalties for Prime Agents for failing to maintain the Minimum Actively Stabilizing Collateral. Instead, failures … will be detected and reported" (A.3.3.2.2.2).
- The duty is only to build the tool, with no deadline, and every report goes to insiders.

  Reporting Of Failures To Satisfy Actively Stabilizing Collateral Requirement · A.3.3.2.2.2.1:

  > In the near term, the Core Council Risk Advisor must develop a tool to automatically detect and report failures by Prime Agents to maintain the Minimum Actively Stabilizing Collateral. Each violation by a Prime Agent must be reported within 24 hours to the following parties:

- Outside its five recipients (A.3.3.2.2.2.1), nobody can check whether it runs. BA Labs, the Core Council Risk Advisor, listed an "Actively Stabilizing Collateral monitor" as work in progress until June 2026 ([forum](https://forum.skyeco.com/t/27738/1)); later reviews drop it, neither BA Labs dashboard has an ASC page, and no violation report has been posted on the forum.
- The incentive is capped at the minimum (A.3.3.2.2.4.1.1), so a shortfall costs at most the forgone incentive.

## Why it matters

With penalties off (A.3.3.2.2.2), the tool's output is the whole of the Minimum ASC's enforcement, and only its five recipients can see it (A.3.3.2.2.2.1).

## Smallest edit

- **A.3.3.2.2.2.1:** Replace "must develop a tool" with "must develop, by [date], and operate a tool".
- **A.3.3.2.2.2.1:** Add "The Core Council Risk Advisor must publish a monthly summary of violations, stating the number of violations by each Prime Agent."

## Fuller edit

- Limit the Keel exemption to Solana, with a testable end condition (A.3.3.2.2.3).
- State whether the incentive is floored at zero when the Base Rate is below SOFR (A.3.3.2.2.4.1).
- Decide whether the Low Yield ASC Penalty was meant to lapse with Stage 1 (A.2.4.1.2.2.1.1.2.3.2).
- Add a penalty once the tool's output has been public for a set number of cycles (A.3.3.2.2.2).

## Likely objection

"The tool may exist privately, and the Keel exemption is intended." The smallest edit leaves Keel alone and asks only that the tool's output be visible (A.3.3.2.2.2.1). Publishing per-Prime counts is a disclosure choice Primes may resist; counts without amounts keep it small.

## Related work

- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks whether the tool is built and whether the Keel exemption still applies (A.3.3.2.2.2.1, A.3.3.2.2.3). No PR.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
