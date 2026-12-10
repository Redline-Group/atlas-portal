# The Peg Defense purchase duty has no maximum

**Smallest edit:** add one sentence to A.3.3.2.4.2 that ends each Prime Agent's purchase obligation once its cumulative purchases in a Peg Defense Event reach a limit, or names who sets the limit. Voluntary buying above it stays allowed.

## The problem

Peg Defense Obligations · A.3.3.2.4.2:

> In a Peg Defense Event, all Prime Agents must immediately begin to buy USDS at a rate of at least 6.25% of their Actively Stabilizing Collateral requirement every six (6) hours. […] maintaining sufficient capacity to satisfy this obligation for the duration of the Peg Defense Event.

- **The duty lasts as long as the event,** which ends only when the average price recovers (A.3.3.2.4.1). Nothing caps the total spend before then.
- **It reaches about the whole initial requirement in four days:** 25% per day, then continues at the same rate (A.3.3.2.4.2).
- **The funding routes are not sized** (A.3.3.2.4.2.1); nothing says what happens when they run out.

## Why it matters

A Prime cannot size the capacity A.3.3.2.4.2 asks it to hold for an obligation with no upper bound.

## Smallest edit

**A.3.3.2.4.2:** Add after the second sentence one of:

- Option A (A.3.3.2.4.2): "The obligation in this document ends for a Prime Agent once its cumulative purchases in a single Peg Defense Event reach [N]% of its Actively Stabilizing Collateral requirement as measured at the onset of the event." The onset basis differs from the per-period measurement on purpose, so the limit does not shrink as collateral is sold.
- Option B (A.3.3.2.4.2): "The obligation in this document ends for a Prime Agent once its cumulative purchases in a single Peg Defense Event reach a limit set by [the Core Council Risk Advisor] and published before it applies."

## Fuller edit

- **Scope (A.3.3.2.4.1):** define the event over named, liquidity-weighted USDS venues on every chain, Ethereum Mainnet included, with a time window. It covers only "DEXes that are connected via LayerZero"; at block 26,556,033 the LayerZero escrow holds about 3.75M of roughly 480M bridged USDS, sUSDS and DAI.
- **Frozen bridges:** exclude venues on a chain whose bridge is frozen or under a declared incident, so A.3.3.2.4.2 never makes Primes buy USDS minted by a bridge exploit.
- **Funding:** say what happens when the routes in A.3.3.2.4.2.1 run out.
- **Alert tool (A.3.3.2.4.1.1):** a deadline, operator and Active Data location.
- **Penalties (A.3.3.2.4.3):** specify them once the alert tool has run for [N] Monthly Settlement Cycles.

## Likely objection

"A limit weakens peg defense exactly when it is needed." An obligation no Prime can size is not credible either (A.3.3.2.4.2). The limit ends only the duty, not voluntary buying, and Option B lets the Risk Advisor set it high. The LayerZero scope and the deferred penalties are left untouched.

## Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks whether the alert tool exists and notes the empty penalty (A.3.3.2.4.1.1, A.3.3.2.4.3). Nothing covers the purchase duty.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
