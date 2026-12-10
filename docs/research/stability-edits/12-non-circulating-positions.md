# Non-circulating positions: the rule covers every ALM Proxy, and the table lists two

**Smallest edit:** Make the rule and the table agree. Either item 3 of A.3.5.3.2.1.1 points to the ALM Proxies the table lists, or the table (A.3.5.3.2.1.1.1.0.6.1) says it lists only some of them.

## The problem

Circulating USDS Supply · A.3.5.3.2.1.1 ([link](https://atlas.redline.support/atlas?id=1b21d050-e42d-4c93-925e-81f099d42028)), Non-Circulating Balances, item 3:

> 3. USDS and Dai held by an Agent in its ALM Proxy on any blockchain, or deployed by an Agent from its ALM Proxy into Peg Stability Modules, Basins, lending protocols, or liquidity pools;

- The table (A.3.5.3.2.1.1.1.0.6.1) lists a SubProxy for every Prime and Executor Agent. Its ALM Proxy rows cover only Spark (Ethereum, Arbitrum, and PSM3 reserves on Arbitrum, Base and Optimism) and Osero (Ethereum).
- It has no Grove, Keel, Obex or Pattern ALM Proxy row. It has no Unichain PSM3 row either, though a Unichain PSM3 exists (A.3.3.2.2.1.1.1).
- The rule says the positions "are specified in" the table (A.3.5.3.2.1.1); nothing says whether the table is complete (A.3.5.3.2.1.1.1).
- The two-row scope was deliberate: the fix for [private #868](https://github.com/soterlabs/next-gen-atlas-private/issues/868) (closed) listed only the Spark and Osero deployments the Core Council Risk Advisor then tracked.

## Why it matters

The target backstop is 1.5% of circulating supply (A.3.5.3.2.1). If supply is computed from the table, an omitted proxy holding USDS or Dai overstates both. Whether any does was not checked.

## Smallest edit

Choose one:

- **Circulating USDS Supply · A.3.5.3.2.1.1, item 3.** Replace "held by an Agent in its ALM Proxy on any blockchain" with "held by an Agent in an ALM Proxy listed in A.3.5.3.2.1.1.1.0.6.1".
- **Current Non-Circulating Balance Positions · A.3.5.3.2.1.1.1.0.6.1.** Add above the table: "The ALM Proxy positions listed are those the Core Council Risk Advisor currently tracks; not every ALM Proxy within item 3 of A.3.5.3.2.1.1 is yet listed."

## Fuller edit

- Reconcile the table (A.3.5.3.2.1.1.1.0.6.1) with item 3. Add a row, or an explicit zero, for each Prime ALM Proxy on each chain, plus Spark's Unichain PSM3 reserves.

## Likely objection

"The scope is deliberate (private #868)." Agreed, so expect "Not now" or the wording fix only, which records that choice (A.3.5.3.2.1.1.1.0.6.1).

## Related work

- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) raises the same gap and the Unichain row (A.3.5.3.2.1.1.1.0.6.1), with no PR.
- [Public #407](https://github.com/sky-ecosystem/next-gen-atlas/pull/407) and [public #410](https://github.com/sky-ecosystem/next-gen-atlas/pull/410) (open) add Spark Savings ALM Proxies on Ethereum and X Layer, with no row here.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
