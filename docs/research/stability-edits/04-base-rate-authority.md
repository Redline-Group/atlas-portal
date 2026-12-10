# Base Rate: nothing says who decides when the Executor Agents and the Risk Advisor disagree

**Smallest edit:** add one sentence to A.3.1.1.1 saying whose decision prevails when the Core Executor Agents and the Core Council Risk Advisor disagree.

## The problem

Setting Base Rate · A.3.1.1.1:

> The Core Executor Agents, in consultation with the Core Council Risk Advisor, must set the Base Rate […]

Update Process · A.3.7.1.3.6:

> […] The SP-BEAM Operators' use of this authority must wholly adhere to instructions provided by the Core Council Risk Advisor.

Operator Execution · A.3.7.1.3.6.2:

> Once a rate change request has been posted to the Sky Forum by the Core Council Risk Advisor, the SP-BEAM Operators must prepare and execute the proposed changes in a timely manner. […]

- **Same people, same act.** The operators are Core GovOps addresses (A.3.7.1.3.5.1.3), and Core GovOps operates within the Core Executor Agents (A.0.1.1.50). SP-BEAM moves the Sky Savings Rate, which is derived from the Base Rate (A.3.7.1.3, A.3.1.2.2.1).
- **Case 1: the Risk Advisor posts a cut; the Executor Agents, having consulted, decide to hold.** Under A.3.1.1.1 the rate holds; under A.3.7.1.3.6.2 the operators execute the cut.
- **Case 2: the Executor Agents decide to change; the Risk Advisor posts nothing.** Requests are posted "by the Core Council Risk Advisor that is recommending the change" (A.3.7.1.3.6.1), so the decision has no route through SP-BEAM, the module A.3.1.1.3 names for rate changes.

## Why it matters

The Base Rate "should" be modified "on a daily basis, as necessary" (A.3.1.1.1.1), so the gap can arise as often as daily.

## Smallest edit

**A.3.1.1.1:** Add, as the last sentence, one of:

- "If the Core Executor Agents and the Core Council Risk Advisor disagree, the Core Council Risk Advisor's rate change request under A.3.7.1.3.6.1 is the decision, and the Core Executor Agents implement it."
- "If the Core Executor Agents and the Core Council Risk Advisor disagree, the Core Executor Agents' decision prevails, and the Core Council Risk Advisor posts it as the rate change request under A.3.7.1.3.6.1."

The first leaves A.3.7.1.3.6 unchanged. The second also needs "that is recommending the change" deleted from A.3.7.1.3.6.1, because the Risk Advisor would then post a change it does not recommend.

## Likely objection

"'In consultation with' (setting) and 'follow instructions' (executing) are compatible." Only while the two agree. In Case 1, A.3.1.1.1 and A.3.7.1.3.6 give different rates; in Case 2, the Executor Agents' decision cannot be carried out through SP-BEAM (A.3.7.1.3.6.1); reconciling them means reading "set" as "approve what the Risk Advisor posts", which A.3.1.1.1 does not say.

## Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the same pair (A.3.1.1.1, A.3.7.1.3.6); no PR.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
