# Atlas Stability Scope review

The following are issues found by Ansharo while reading each doc in the Stability Scope, as of commit `3258eea`. While AI was used to cross-check the findings and create the tables, they were of human origin.

This doc has two sections. The first, "Patterns across the Scope", shows general issues not limited to one doc or family of docs. The second covers about 20 issues, ranked by four levels of priority. Each issue affects between one and six docs. Tables list the issue summaries and link to a section for each that explains the issue in detail.

---

## Patterns across the Scope

1. **Open-ended temporal words.** "Near term", "temporarily", "future iteration", "being transitioned", "gradually" and "while … undergoes refinement" appear throughout. They carry no date, owner or exit test, and several are more than a year old (see the SKY Backstop, Risk Capital penalties and "Near term" entries).
2. **Every scheduled Prime-level financial penalty in the Stability Scope is deferred or waived** (A.3.2.2.7.2.1.1.7, A.3.3.2.2.2, A.3.3.2.3.2, A.3.3.2.4.3); what remains is discretionary. See the Risk Capital penalties entry.
3. **Tools the Scope calls for have no visible output** (A.3.3.2.2.2.1, A.3.3.2.4.1.1, A.3.7.1.6.1, A.3.2.2.7.2.1.1.7):
   - the ASC detection tool (A.3.3.2.2.2.1);
   - the Peg Defense alert tool (A.3.3.2.4.1.1);
   - the Genesis Capital automation (A.3.7.1.6.1);
   - the shadow Risk Capital penalty calculation (A.3.2.2.7.2.1.1.7).

   None is recorded as built, and the atlas has no place (Active Data, URL, operator) where it would be. A fuller list of these tools, with what covers each, can be found in the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).
4. **Missing addresses.** Several mechanisms the Scope relies on are named only in prose and never located: keepers (A.3.7.1.4), alert tools (A.3.3.2.4.1.1), native rollup bridges (A.4.2.2). That makes them unverifiable from the atlas alone.
5. **Most of the loss waterfall runs at governance speed** (A.3.7.1.6.1, A.3.6): Prime capital with penalties waived, the Surplus Buffer, Genesis Capital by Executive Vote, a disabled SKY Backstop, then a USDS haircut. See the SKY Backstop and Genesis Capital Backstop entries.
6. **Defects that a chain read does not show.** They sit in the formulas and the cross-references:
   - the smart-contract and administrative ratings carry a temporary cap of 30 with no exit, below the top bands the methodology defines (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1);
   - the document that sets the Base Rate has the Executor Agents consult the Risk Advisor, while the document that moves it has the operators follow the Risk Advisor's instructions (A.3.1.1.1, A.3.7.1.3.6);
   - the buffer that is supposed to be USDS is called a subset of a category defined as non-USDS (A.3.3.2.3.1, A.3.3.1.1);
   - vault parameters cite a document number that does not exist (A.3.7.1.1.1).

The [board](https://app.notion.com/p/2f5d79b5de3880b2bfd7d8b31a211ba1?v=2f5d79b5de388069a543000ce2b87c66) tracks the same patterns elsewhere in the atlas. #879 asks whether the Monthly Settlement Cycle automation tooling was delivered: the Stage 2 tooling exists (Soter Labs' [settlement-cycle repo](https://github.com/soterlabs/settlement-cycle), A.2.4.1.2.2.2.3.1), but no post shows the Stage 3 update (A.2.4.1.2.2.3.3.2). #784 flags the MKR to SKY Delayed Upgrade Penalty for having no ceiling, sunset or review trigger.

---

## Summary

Nine findings. Grouped by type and priority.

### Priority 1: the atlas describes a mechanism that does not exist or has stopped

These might present an opportunity to develop and maintain the missing monitoring mechanisms.

| Finding | Atlas | Entry |
|---|---|---|
| Keepers "must … maintain sufficient funding", but the named providers have dropped away and every job checked runs from one address the atlas does not name | A.3.7.1.4, A.3.7.1.4.1 | [Keepers](#keepers-still-running-but-on-one-unnamed-address-while-the-named-providers-have-dropped-away) |
| The Peg Defense Event watches only LayerZero-connected DEXes (a bridge carrying under 1% of bridged USDS, sUSDS and DAI), has no alert tool or penalties, and its purchase duty has no maximum spend | A.3.3.2.4.1, A.3.3.2.4.1.1, A.3.3.2.4.2, A.3.3.2.4.3 | [Peg Defense Event](#peg-defense-event-defined-over-layerzero-dexes-under-1-of-bridged-usds-susds-and-dai-no-public-alert-tool-penalties-deferred) |
| Risk Capital penalties are waived "while the Risk Framework undergoes refinement", with no end condition | A.3.2.2.7.2.1.1.2, A.3.2.2.7.2.1.1.7, A.3.2.2.7.2.3 | [Risk Capital penalties](#risk-capital-penalties-are-switched-off-with-no-end-condition) |

### Priority 2: the rules conflict or leave a decision open

Following the text as written gives conflicting answers. The finding does not depend on chain state.

| Finding | Atlas | Entry |
|---|---|---|
| A temporary rating cap of 30 with no exit leaves the High and Extreme bands unreachable, Effective Age mixes units, and the reference code disagrees with the prose | A.3.2.2.1.2.2.1, A.3.2.2.1.2.4.2.2, A.3.2.2.1.2.3.4, A.3.2.2.1.1.1.1.5 | [Risk Capital formulas](#risk-capital-formulas-the-rating-cap-empties-the-top-bands-effective-age-mixes-units-and-the-reference-code-disagrees-with-the-prose) |

### Priority 3: written as live or in progress, but not real

| Finding | Atlas | Entry |
|---|---|---|
| Minimum ASC has no penalty, a detection tool whose existence cannot be verified, and a Keel exemption broader than its stated reason | A.3.3.2.2.2, A.3.3.2.2.2.1, A.3.3.2.2.3, A.3.3.2.2.4 | [Minimum ASC](#minimum-actively-stabilizing-collateral-no-penalty-an-unverifiable-detection-tool-an-untested-keel-exemption) |

### Priority 4: stale wording, housekeeping or hardening

| Finding | Atlas | Entry |
|---|---|---|
| Phase-out can run from 125 million USDS, under the 150 million turbo-fill floor as intended, but one month's step is not sized against the 125 million threshold | A.3.7.1.6.6.2, A.3.5.3.2.2, A.2.3.1.2.3 | [Genesis phase-out and the floor](#genesis-phase-out-starts-under-the-turbo-fill-floor-and-one-month-of-it-can-overshoot-the-threshold) |
| Genesis Capital Backstop automation "must be developed", with no owner; Executive Votes (48h GSM delay) cover it today | A.3.7.1.6.1 | [Genesis Capital Backstop](#genesis-capital-backstop-automation-must-be-developed-no-owner-low-priority) |
| "Near term" in Perpetual Positions waits on a model with no owner or date, and the only Ethena exposure that may remain, Grove's Pendle PTs, cannot be verified from the atlas | A.3.2.2.1.1.1.2.1 | ["Near term" / Ethena](#near-term-in-perpetual-positions-and-whether-the-ethena-positions-exist) |
| The srUSDS yield formula still says "Stars" | A.3.2.2.4.2.3.2 | [Stale name](#stale-name-stars-in-the-srusds-yield-formula) |

## Already being addressed elsewhere

These findings, or parts of findings, are covered by an open PR or issue, so the entries leave them out. Where we have something to add about a line that work edits, a short comment is drafted in [atlas-stability-comments.md](atlas-stability-comments.md). Related points it does not edit are drafted as separate issues in [atlas-stability-issues.md](atlas-stability-issues.md).

| Finding (part) | Atlas | Addressed by | Comment |
|---|---|---|---|
| Temporary CRR dashboard: an off-atlas page replaces Atlas capital requirements, with no version; the dashboard is in use but private: a delegate reviewer could not read it and the Atlas records no URL or values ([forum](https://forum.skyeco.com/t/28389/2)) | A.3.2.2.1.4 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) replaces it with the CRR Phase-In Plan, written into the atlas. The provision came from public #369 and [private #1075](https://github.com/soterlabs/next-gen-atlas-private/issues/1075) | none needed |
| Risk Capital penalties: the 90% Encumbrance Ratio is an expectation with no consequence | A.3.2.2.7.2.1.1.7 | [private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883) and [private #893](https://github.com/soterlabs/next-gen-atlas-private/pull/893) (open, competing) add automatic Operating Restrictions above 90% and Fortification Foundation action above 100% | 1 |
| Risk Capital formulas: loss given default cannot be positive; idle USDC is both 25% and 0% | A.3.2.2.1.1.1.1.1.2, A.3.2.2.1.1.1.3.1, A.3.2.2.1.1.1.6.1 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) removes all three documents | none |
| "Near term" / Ethena: the Ethena short-term/long-term clause | A.3.2.2.1.2.4.3 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) removes it and its pointer | none |
| Keepers: Chainlink's payment stream ended on 2026-05-23 | A.3.7.1.4.1 | [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154) (open) | 3 |
| Genesis phase-out: a negative Surplus Buffer is both a normal input and the crisis test | A.3.5.3.1.3, A.3.7.1.6 | [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) counts the buffer "to the extent it is positive"; [private #1079](https://github.com/soterlabs/next-gen-atlas-private/pull/1079) deletes Allocated Genesis Capital (both drafts) | 4 |
| Stale names: the empty Arranger list and the Makerburn/Daistats rule | A.3.4.3.2.1, A.3.4.3.3.2 | [private #341](https://github.com/soterlabs/next-gen-atlas-private/issues/341) (open) proposes removing A.3.4.3 | 5 |
| Stale names: "Sky Core Facilitator" | A.3.2.2.7.2.1.4, A.3.2.2.7.2.3.2 | Not a defect: it is the same role, and [public #242](https://github.com/sky-ecosystem/next-gen-atlas/pull/242) removed "Sky" only "where the context is unambiguous" | none |
| SKY Backstop: "automatic" on paper, switched off on-chain, "temporarily limitless" | A.3.6, A.3.6.1.1 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de38816cbb78e217399fe7f7)), not yet acted on. Not covered there: the 24 billion SKY airdrop has no stated basis (A.3.7.1.6.2) | none |
| Base Rate authority: consult in one article, follow instructions in the other | A.3.1.1.1, A.3.7.1.3.6 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de388134939beeee3213a9a1)), not yet acted on. It frames this as different parties; Core GovOps operates within the Core Executor Agents (A.0.1.1.50), so the narrower issue is whose instructions win | none |
| Lite PSM "is being transitioned to Grove" with no status, and the accord's dates are lapsing | A.3.3.2.7.1.1, A.2.8.2.2.2.6 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de3881af9d12d2af3c5abc3a)), not yet acted on | none |
| srUSDS, Senior Risk Capital and TEJRC written as live but not in use | A.3.2.2.4.2.1, A.3.2.1.2.2.2, A.3.2.1.2.2.1.1.3 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de3881f08a7eca684e23217d)), not yet acted on | none |
| Demand Absorption Buffer called "a subset of ASC", which is defined as non-USDS | A.3.3.2.3.1, A.3.3.1.1 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de3881af9d12d2af3c5abc3a)), not yet acted on. Not covered there: the buffer has no monitor and no penalty (A.3.3.2.3.2) | none |
| Sky Core Vaults: missing A.3.9 reference, the 20 million rule not applied, expired oracle dates | A.3.7.1.1.1, A.3.7.1.1.3.1, A.3.7.1.1.4 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de3881e6aceccfc8740c8f24)), not yet acted on. Not covered there: no end state for the deprecation (A.3.7.1.1), and "20 million" has no unit | none |
| Non-circulating supply table lists ALM Proxies for Spark and Osero only | A.3.5.3.2.1.1.1.0.6.1 | [Atlas Health Check](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3) ([tracker row](https://app.notion.com/p/410d79b5de3881f8b0b9f27c942d805d)), not yet acted on | none |

Each finding below has the same layout: an **Evidence** line naming what was checked, then *What the atlas says*, *What we found*, *Why it matters*, *Possible edit*, *Related work* and *Open follow-ups*. Related work lists matching items on the Redline backlog page, the Projects: Atlas board, and open or recent PRs and issues in the public atlas repository ("public #") and Soter Labs' private working repository ("private #"; bare numbers are its board issues), as read on 8 December 2026. If private PR #1282 merges, A.1 document numbers from A.1.4 on shift down by one.

A natural next step is to turn the Priority 1 to 3 rows into atlas edit proposals, each carrying the "possible edit" from its entry.

---

## Keepers: still running, but on one unnamed address, while the named providers have dropped away

**Evidence:** atlas text; on-chain reads at Ethereum block 26,556,505; recent transactions from the Blockscout API.

### What the atlas says

Keepers · A.3.7.1.4 ([link](/atlas?id=f2bba617-0bc5-4983-8885-4ab686ae4fc7)) :

> Keepers are a critical component of the Sky Protocol infrastructure. […] Due to their importance, it is essential that keepers operate continuously and reliably. They must also maintain sufficient funding to cover gas costs required for their execution. The subdocuments herein specify the current keeper providers and, where applicable, their associated payment streams.

Chainlink Automation · A.3.7.1.4.1 ([link](/atlas?id=af29fc28-e4d4-4921-98e5-9468f06068ec)) :

> Chainlink Automation
>
> Budget: 1,500 USDS per day
> Stream Duration: 3 years (start date 29 May 2023).

TechOps Services · A.3.7.1.4.2 ([link](/atlas?id=cc7914f8-61bd-4cc6-933c-715ceff3ea19)) :

> TechOps Services operates the `SKY` lane in the dss-cron Sequencer, handling keeper creation, setup, and regularly scheduled automatic execution with 24/7 support services for the Sky Protocol.

- **No addresses.** The atlas never names the dss-cron Sequencer contract, its jobs, the Chainlink upkeep or the payment contracts, and lists no TechOps payment stream (A.3.7.1.4, A.3.7.1.4.1, A.3.7.1.4.2).
- **No monitor.** Nobody is assigned to check that keepers "operate continuously and reliably" or are funded (A.3.7.1.4); see the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).

### What we found

#### Where to find them (Sky chainlog, not atlas)

The dss-cron Sequencer (`CRON_SEQUENCER`, `0x238b4E35dAed6100C6162fAE4510261f88996EC9`) registers two networks, `SKY` and `CHAINLINK`, and nine jobs, and Chainlink's payment adapter and top-up contract point to Chainlink Automation upkeep `0x2f9bc66c4d503fae9850502605ca8eaf9bb028a5`.

#### The payment stream

Chainlink's three-year stream (A.3.7.1.4.1) ended on 2026-05-23 with no replacement, as tracked in [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154) (draft comment 3).

#### Are they running?

- **The jobs are.** According to Blockscout, the last 50 calls to each of three jobs all came from one address, `0x39C9fb0257C054609DE6ea4f68391f072B860de3`:
  - [`CRON_AUTOLINE_JOB`](https://eth.blockscout.com/address/0x67AD4000e73579B9725eE3A149F85C4Af0A61361?tab=txs) (debt ceilings): 16 September to 9 December 2026;
  - [`CRON_LITE_PSM_JOB`](https://eth.blockscout.com/address/0x0C86162ba3E507592fC8282b07cF18c7F902C401?tab=txs) (Lite PSM buffer): 20 November to 5 December 2026;
  - [`CRON_ORACLE_JOB`](https://eth.blockscout.com/address/0xe717Ec34b2707fc8c226b34be5eae8482d06ED03?tab=txs) (price feeds): 17 October to 4 December 2026.
  - The atlas gives TechOps the `SKY` lane (A.3.7.1.4.2), so the address is likely TechOps', but the atlas lists none that would confirm it.
- **Chainlink appears not to be.** The upkeep still holds LINK and is not paused, but last performed at block 25,690,080, around 2026-08-06, about ten weeks after its stream ended. #154 records a planned move to the Chainlink Runtime Environment, which may explain it; a change in the sequencer, or the `SKY` lane winning every window, would look the same from here.
- **The named providers have dropped away.** Gelato and Keep3r were deactivated in May 2026 (public #217), Chainlink is idle, and TechOps Services' own status is in question (#1131).
- **It has already failed once.** USDS staking rewards stopped on 2026-12-04 because a keeper ran out of gas ([Soter postmortem](https://app.notion.com/p/42fd79b5de3880009360d2ee1bfec122)).
- **So, in practice, one keeper.** The three jobs checked have a single caller (the other six were not checked), probably TechOps' `SKY` lane (A.3.7.1.4.2). The Article asks that keepers "operate continuously and reliably" and does not require redundancy (A.3.7.1.4); a minimum number of independent networks is a proposal (see Possible edit), not a gap in the text.

### Why it matters

The nine jobs maintain debt ceilings, oracles, D3M and Lite PSM buffers, rewards, the flapper and the emergency paths; a stale oracle or an un-poked emergency path during a stress event is a stability failure. The atlas puts the funding duty on the keepers themselves ("They must also maintain sufficient funding", A.3.7.1.4), names no funder, and the only payment stream it records ended six months ago (A.3.7.1.4.1).

### Possible edit

- list the sequencer, each job, each network's keeper or upkeep address and each payment stream as Active Data, so they can be checked;
- record TechOps' funding source, or that it has none;
- assign someone to monitor keeper liveness and funding, with a minimum of two independent networks.

### Related work

- **TechOps Services** (soterlabs/next-gen-atlas-private#1131, Backlog): asks whether TechOps Services still exists, as it is reported to have merged with the Sky Frontier Foundation. Since TechOps runs the `SKY` lane (A.3.7.1.4.2), the answer also decides who runs the keeper lane.
- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) covers the Chainlink stream ending (#154), not the single caller or the missing addresses.
- **Soter's keeper monitoring:** after USDS staking rewards stopped on 2026-12-04 because a keeper ran out of gas, Soter's [postmortem](https://app.notion.com/p/42fd79b5de3880009360d2ee1bfec122) names "No low-balance alert", "No funding buffer" and "Single point of failure". Its ["Gas and Sky keepers monitoring"](https://app.notion.com/p/430d79b5de38807b9d8ae5e323d3589c) task, in progress, cites the A.3.7.1.4 funding clause.
- **The stream:** [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154) (open) covers the Chainlink stream's expiry and the move to the Chainlink Runtime Environment. It does not cover the quiet upkeep, the single caller or the missing addresses.

### Open follow-ups

- [ ] Confirm whether the Chainlink upkeep migrated to a newer registry, or genuinely stopped.

---

## Peg Defense Event: defined over LayerZero DEXes (under 1% of bridged USDS, sUSDS and DAI), no public alert tool, penalties deferred

**Evidence:** atlas text and history; on-chain balances at Ethereum block 26,556,033; GitHub, web and press search.

### What the atlas says

Peg Defense Event Definition · A.3.3.2.4.1 ([link](/atlas?id=cc9b27bc-7c4e-46fd-a57c-d857875079dd)) :

> A Peg Defense Event is a situation where the average price of USDS on DEXes that are connected via LayerZero falls below 0.999 USD per USDS.

Peg Defense Obligations · A.3.3.2.4.2 ([link](/atlas?id=816e01d2-76a7-45ea-a770-22e4d3bc1247)) :

> In a Peg Defense Event, all Prime Agents must immediately begin to buy USDS at a rate of at least 6.25% of their Actively Stabilizing Collateral requirement every six (6) hours. […]

**The purchase duty has no stated maximum:**
- **It lasts as long as the event.** Primes must keep "sufficient capacity to satisfy this obligation for the duration of the Peg Defense Event" (A.3.3.2.4.2), which ends only when the average price recovers (A.3.3.2.4.1). Nothing caps the cumulative spend before then.
- **Cumulative purchases reach the whole requirement in four days.** 6.25% every six hours is 25% of the requirement per day, and 100% in four days. The rule then continues at the same rate for as long as the event lasts (A.3.3.2.4.2).
- **Funding routes are named, but not sized.** Primes may sell other collateral for USDS or borrow against new USDS (A.3.3.2.4.2.1); nothing says what happens if those routes run out.
- **The amount owed shrinks only as the requirement shrinks.** The requirement is re-measured each period (A.3.3.2.4.2) as 5% of a Collateral Portfolio that excludes USDS (A.3.3.2.2, A.3.3.1.3.1), so selling collateral lowers it somewhat, but the duty stays a fixed share of the requirement, not of the capacity that remains.

- **The definition predates every SkyLink LayerZero bridge.** It has not changed since before 2025-05-28 (history of A.3.3.2.4.1), while the Solana bridge was deployed in November 2025 (A.4.2.2.2.2) and the Avalanche one in April 2026 (A.4.2.2.3.2).
- **The alert tool** that computes the average is "will develop" (A.3.3.2.4.1.1) and is not built; see the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).
- **Keel's exemption is silent on peg defense.** Keel's exemption from the Minimum ASC requirement (A.3.3.2.2.3) does not say whether its peg-defense duty, which is a share of that requirement, is zero as well.

### What we found

#### Is Sky using LayerZero exclusively? No, and LayerZero is the small part

The atlas's SkyLink Bridges section covers only "the LayerZero-based SkyLink bridges" (A.4.2.2). The chainlog's other bridges, the native rollup token bridges (Arbitrum, Base, Optimism, Unichain), appear only as a placeholder in the Spark artifact (A.6.1.1.1.2.6.1.2.2.1.2.1.2.5.2).

Bridge escrows on Ethereum at block 26,556,033 hold roughly 480M of bridged USDS, sUSDS and DAI. The LayerZero `USDS_OFT` adapter holds about 3.75M of it, under 1%; about 90% of the total is sUSDS in `ARBITRUM_ESCROW` (427.0M). Counting USDS alone (about 8.3M bridged), LayerZero's share is about 45%. Escrow balances are a proxy for where bridged USDS can trade, not a measure of the DEX venues the definition averages over.

#### What the definition includes and excludes

- **Excludes** USDS DEX liquidity on Arbitrum, Base, Optimism and Unichain. A depeg there, including one caused by a native-bridge failure, does not count (A.3.3.2.4.1).
- **Ethereum Mainnet is ambiguous.** As the LayerZero hub its DEXes could count as "connected via LayerZero", but the text does not say so (A.3.3.2.4.1), and that is where most USDS DEX liquidity is.
- **"Average price" is undefined.** It does not say whether the average is weighted by volume or liquidity, which DEXes count, or over what window (A.3.3.2.4.1). An unweighted average lets a thin pool move it.

#### What happens if LayerZero fails

- **Outage or freeze.** Once the Solana bridge is frozen (A.4.2.2.1.2, A.4.2.2.2.3.1.1.2), it is unclear whether Solana DEXes are still "connected via LayerZero", so the definition's scope becomes ambiguous exactly when it is needed.
- **Exploit.** Unbacked USDS minted by a forged message and sold on Solana DEXes would trigger a Peg Defense Event (A.3.3.2.4.1), and every Prime would then be obliged to buy the unbacked tokens (A.3.3.2.4.2). The atlas has no carve-out for a bridge exploit; exposure is bounded only by the 5M/day net rate limit (A.4.2.2.2.3.2.1) and the 2/2 validator quorum (A.4.2.2.2.3.3.1.2).
- **Native-bridge failure (the larger risk by value).** A failure on Arbitrum, where ~427M sUSDS sits, could depeg USDS there and trigger nothing, because those DEXes are outside the definition (A.3.3.2.4.1).

#### Who watches for the event?

- **Not a shared tool.** The alert tool the Core Council Risk Advisor "will develop" (A.3.3.2.4.1.1) is not built; details are in the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).
- **The July 2026 edit went around it.** Atlas PR #273 made each Prime responsible for monitoring its own capacity (A.3.3.2.4.2) and left the definition, the alert tool and the penalties untouched.
- **A real stress test has already happened.** Press reports describe more than $2 billion of USDS converted through the PSM around 2026-11-19, with the peg held there; no Peg Defense Event alert or Prime purchase was reported.

#### Penalties are also "a future iteration"

Penalties For Failure To Satisfy Peg Defense Obligations · A.3.3.2.4.3 ([link](/atlas?id=438697e3-7c67-4fc4-b174-df4d2fee176f)) :

> Penalties for failing to fulfill the Peg Defense Obligations will be specified in a future iteration of the Asset Liability Management framework.

- **This is the one that matters in a crisis.** Peg Defense is the only rule that makes a Prime *act* during a depeg, and the purchase is costly exactly when it applies (A.3.3.2.4.2). With no penalty and no public alert (A.3.3.2.4.1.1), a Prime that skips it faces no stated consequence and no outside record.
- **Order matters.** A penalty needs an agreed trigger, so until the alert tool exists and its venue set is fixed (see *What the definition includes and excludes* above), the tool's absence is the real blocker.

### Why it matters

The definition looks written for a world where every SkyLink bridge would be LayerZero, and was never updated when the native rollup bridges ended up carrying almost everything. As written it watches a bridge holding under 1% of bridged value, is unclear about Ethereum Mainnet, could oblige Primes to buy tokens minted by a bridge exploit, and sets no maximum spend (A.3.3.2.4.1, A.3.3.2.4.2). The tool that would detect it and the penalty that would enforce it are both still "future" (A.3.3.2.4.1.1, A.3.3.2.4.3).

### Possible edit

- define the event over a named, liquidity-weighted set of USDS venues on every chain where Sky-recognised USDS circulates, with Ethereum Mainnet named explicitly, whatever the bridge;
- name a time window for the average;
- give the purchase duty (A.3.3.2.4.2) a stated maximum spend, and say what happens if the funding routes in A.3.3.2.4.2.1 run out;
- exclude venues on a chain whose bridge is frozen or under a declared incident, so Primes are never obliged to buy unbacked tokens;
- document the native rollup bridges in A.4.2 alongside the LayerZero ones, with their escrows, rate limits and freezer arrangements;
- give the alert tool (A.3.3.2.4.1.1) a deadline, a named operator and a public, Active Data-listed location, and record every event it fires;
- once the tool has run for N Monthly Settlement Cycles, specify penalties (A.3.3.2.4.3), with an exemption for venues on a frozen bridge;
- say whether Keel's ASC exemption (A.3.3.2.2.3) also zeroes its peg-defense duty.

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks whether the alert tool has been built and notes the penalty is an empty placeholder (A.3.3.2.4.1.1, A.3.3.2.4.3). Nothing covers the LayerZero scope or the purchase duty.
- **PSM monitoring:** Soter runs a live PSM-balance monitor (psm.soterlabs.com). It watches the PSM, not the LayerZero DEX price the definition uses (A.3.3.2.4.1).

### Open follow-ups

- [ ] Check whether the native rollup bridges have freezer or rate-limit arrangements anywhere in the atlas.

---

## Risk Capital penalties are switched off with no end condition

**Evidence:** atlas text and history; the October 2026 settlement workbook (Soter Labs, not atlas).

### What the atlas says

> Short-Term Exemption · A.3.2.2.7.2.1.1.7 ([link](/atlas?id=829e886b-0d00-488a-bb27-27f12dae9b3b)) :
>
> While the Risk Framework undergoes refinement, penalties for any Prime Agent breaches of Required Risk Capital will be calculated by Core GovOps once the infrastructure is in place to do so. This calculation serves the purposes of system monitoring, data gathering, and framework calibration. However, throughout this interim phase, such calculated penalties will not be formally assessed against Prime Agents, and consequently, Prime Agents will not be required to make payment for these penalties. Notwithstanding this temporary exemption from penalty payment, Prime Agents are expected to maintain a Encumbrance Ratio of less than or equal to 90%. See [A.3.2.2.7.2.1.1.1 - Encumbrance Ratio](5435f680-aaaa-461a-bcae-4056bb8964d9).

- **No end condition.** It lasts "while the Risk Framework undergoes refinement" (A.3.2.2.7.2.1.1.7) — no date, no owner, no test for when refinement is done. A framework is always being refined, so as written it never ends on its own.
- **Age.** In the atlas since 2025-06-07, last edited 2025-11-07 (history of A.3.2.2.7.2.1.1.7): "short-term" has lasted about 18 months.
- **Even the shadow calculation is conditional.** Core GovOps calculates penalties only "once the infrastructure is in place to do so" (A.3.2.2.7.2.1.1.7), and that infrastructure is not built; see the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).
- **What is suspended is fully built:** severity bands, penalty schedules and collection are all specified (A.3.2.2.7.2.1.1.2 to A.3.2.2.7.2.1.1.6).

Two defects in that machinery are independent of the waiver. They matter on the day the waiver ends.
- **Exactly 103% is in neither band.** A Low Severity Breach is an Encumbrance Ratio "greater than or equal to 100% but less than 103%" (A.3.2.2.7.2.1.1.2.1). A High Severity Breach is "greater than 103%" (A.3.2.2.7.2.1.1.2.2). A ratio of exactly 103% is neither, so it has no schedule.
- **The extraordinary remedies and the resolution step name different votes.** Conservatorship and Executor Accord termination "must always be escalated to a Sky Governance Executive Vote" (A.3.2.2.7.2.3.1), while the next document says that once a matter has been escalated, "Sky Governance then acts through a Governance Poll" (A.3.2.2.7.2.3.2). Ordinary penalty disagreements "may be escalated", so the clash is limited to those two remedies.

### What we found

#### Every other scheduled penalty is also waived or unwritten (one row is outside the Stability Scope)

| Penalty | Atlas | State |
|---|---|---|
| Operational Executor Agents, for capital failures of the Primes they supervise | A.3.2.2.7.2.2.1 | "In the near term there are no penalties"; collateral and an "insurer" role are future |
| Not supplying capital after a methodology or parameter change | A.3.2.2.6.2.2 | No penalties "in the near term" |
| Minimum Actively Stabilizing Collateral | A.3.3.2.2.2 | No penalties "in the near term"; failures are only reported |
| Late Risk Capital data | A.3.2.2.5.2.3 | Monetary penalties "must be developed" in the future |
| Failing to maintain an Agent Artifact (Governance Scope) | A.1.14.2.10.3 | "will be specified in a future iteration of the Atlas" |

What remains is discretionary:
- **Exposure reductions.** Operational GovOps must reduce a Prime's Allocation Conduit exposure for late data (A.3.2.2.5.2.3), and when a Prime does not work in good faith to supply capital after a methodology change (A.3.2.2.6.2.2).
- **Remedies for capital breaches.** The exemption suspends only payment of the calculated penalties (A.3.2.2.7.2.1.1.7). So Core GovOps can still require additional token issuance (A.3.2.2.7.2.1.2), restrict investments (A.3.2.2.7.2.1.3) or seek conservatorship (A.3.2.2.7.2.1.4).
- **Root Control** by Executive Vote (A.1.14.1.6).

Outside the Stability Scope some penalties are live, for example a Prime Spell Security Incident (A.1.10.2.3.2.2.1.3.4) and the Token Launch Penalty (A.2.8.2.2.2.7.1.2).

#### Other parts of the atlas read as if penalties apply

- The Monthly Settlement Cycle lists "the calculation and application of retroactive penalties" as step 6 of every cycle (A.2.4.1.1).
- TRC Report validation ends in "Finalized Determination Of TRC Position And Penalties", where undetected shortfalls are "assessed and applied retroactively" (A.2.2.10.1.1.3.2.1.3.3).
- Neither points to the exemption, so a reader of the Support Scope alone would conclude penalties are in force.
- Nor does the atlas say whether breaches during the exemption may be charged retroactively once it ends: A.2.2.10.1.1.3.2.1.3.3 allows retroactive assessment, A.3.2.2.7.2.1.1.7 says interim penalties "will not be formally assessed".

### Why it matters

- Once a real breach happens, turning penalties on becomes a decision about one named Prime, so it is much harder to make neutrally.
- Prime capital stacks are junior-only (see the risk capital paths row under *Already being addressed elsewhere*), so the loss layer the penalties protect is thinner than the framework assumes.
- The formula those penalties would apply to has its own defects, in the Risk Capital formulas entry. Switching the waiver off before they are fixed would assess penalties against requirements whose top risk bands cannot be reached (A.3.2.2.1.2.2.1).

### Possible edit

replace the open-ended clause with
- a dated sunset, or an objective trigger (for example, the OVRC infrastructure live plus N consecutive cycles of published shadow penalties);
- Core GovOps publishing the shadow-penalty calculation every Monthly Settlement Cycle (today it is only calculated, A.3.2.2.7.2.1.1.7);
- an explicit answer on whether breaches during the exemption are chargeable later;
- the same treatment for the other near-term waivers in the table above;
- a pointer to the exemption from A.2.4.1.1 and A.2.2.10.1.1.3.2.1.3.3;
- a band for exactly 103% (A.3.2.2.7.2.1.1.2.1, A.3.2.2.7.2.1.1.2.2), and one vote type for conservatorship and accord termination (A.3.2.2.7.2.3.1, A.3.2.2.7.2.3.2).

### Related work

- **The 90% consequence is in progress.** [private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883) and [private #893](https://github.com/soterlabs/next-gen-atlas-private/pull/893) (open) add Operating Restrictions above 90% and Fortification Foundation action above 100% (proposed A.3.2.2.7.2.1.1.8, A.3.2.2.7.2.1.1.9). They leave the open end, the 103% gap and the vote clash unchanged; #883's own flag 6 notes the agreed text said "at or above 103%".
- **The pending proposal adds an exception the waiver may cancel.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (SL#1105, in the 2026-12-07 proposal) makes Phase-In breaches "subject to the penalties specified in A.3.2.2.7.2 - Penalty Mechanisms" (A.3.2.2.6.2.2), but A.3.2.2.7.2 includes the unchanged Short-Term Exemption (A.3.2.2.7.2.1.1.7), so those penalties would be calculated and not paid. Whether that was intended is not stated.

### Open follow-ups

None.

---

## Risk Capital formulas: the rating cap empties the top bands, Effective Age mixes units, and the reference code disagrees with the prose

**Evidence:** atlas text only; no chain read.

### What the atlas says

The Instance RRC methodology (A.3.2.2.1) sets each Prime's capital requirement from financial, smart-contract and administrative parts, given as prose formulas, two with Python reference implementations (A.3.2.2.1.1.1.1.5, A.3.2.2.1.2.3.4). The findings below are places where the prose cannot run as written or disagrees with its own reference code.

### What we found

#### Effective Age is a weight, and it is measured in months

Legal Recourse Assets blend two exposures (A.3.2.2.1.2.4.2.2):

```
Exposure = Equivalent Loss * Effective Age + Raw Exposure * (1 - Effective Age)
```

- **This only works as a 0–1 weight.** Any Effective Age above 1 makes the raw-exposure term negative.
- **The imported quantity is defined in months.** It comes from A.3.2.2.1.2.2.4.3, where Effective Age is CA × ln(1 + gmTVL / TVLthreshold), and contract age CA "is the average age, in months" (A.3.2.2.1.2.2.4.3.1).
- **The cap is in years, and the conversion is unstated.** The imported age "cannot exceed one (1) year" (A.3.2.2.1.2.4.2.2.2), which in years gives the 0–1 weight the formula needs, but nothing says to convert. Left in months, a 3-month-old contract at the TVL threshold gives 3 × ln 2 ≈ 2.08, and the complement goes negative.

#### The rating cap makes High and Extreme dead

Smart Contract Risk Rating Calculation · A.3.2.2.1.2.2 ([link](/atlas?id=00fd9362-f606-49bc-a425-9c96008be238)) :

```
SCRR = min(CAP, (SR + CCR) × LAF × AF)
```

CAP is 30, and both cap documents call it "a temporary cap" (A.3.2.2.1.2.2.1). The Administrative Risk Rating uses the same temporary cap (A.3.2.2.1.3.1.1).

The capital methodology that consumes the rating defines four bands (reference implementation A.3.2.2.1.2.3.4):

| Band | Rating |
|---|---|
| Low | at or below 25 |
| Medium | above 25, at or below 50 |
| High | above 50, at or below 75 |
| Extreme | above 75, which forces a 100% capital ratio |

- **A computed rating never exceeds Medium.** It cannot exceed 30 (A.3.2.2.1.2.2.1), so the High and Extreme branches, including the 100% extreme result, do not run.
- **A root backdoor lands in Medium.** Its starting administrative rating of 100 (A.3.2.2.1.3.1.2.3) is capped at 30 (A.3.2.2.1.3.1.1, A.3.2.2.1.3.1).
- **The cut-off also hides a jump.** The medium-risk blend `(1 − α) × f1 + 0.15 × α × f2` (A.3.2.2.1.2.3.4) is 0.15 times the high-risk result at a rating of 50, and the high-risk branch just above 50 drops the 0.15, a jump of about 6.7 times. The cap at 30 (A.3.2.2.1.2.2.1) means neither can occur.
- **An interim state, not a contradiction.** Because the cap is "temporary" (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1), the unreachable bands read as waiting for the cap to lift. The defect is that nothing says when or on what condition it lifts, so the specified bands cannot run in the meantime.

#### The reference code freezes the rating, and defines exposure differently

- **The code fixes the rating that the prose varies.**
  - In the prose, thresholds are functions of the actual rating: `x_start(r) = i × (r_i − r)` (A.3.2.2.1.2.3.3.1.5.1).
  - In the medium branch, the reference code calls `f1_thresholds_low_risk(25)` and `f2_thresholds_high_risk(50)` (A.3.2.2.1.2.3.4).
  - At a rating of 30, which is inside the cap, the prose F1 start is 0.01 × (50 − 30) = 0.20. The code uses 0.01 × (50 − 25) = 0.25.
- **Exposure at default differs.** The prose defines it as "the total amount of funds from the Allocation System that have been deployed into the decentralized lending protocol" (A.3.2.2.1.1.1.1.1.5.2). The code grosses each debt up by `exp((0.04 + borrow APY) × 1 year)` (A.3.2.2.1.1.1.1.5).
- **One smaller mismatch.** The prose distance-to-default subtracts the debt's own yield r_s as well as its interest. The code subtracts borrow APY and does not subtract a yield on the debt.

### Why it matters

These formulas are the atlas's definition of how much capital a Prime needs (A.3.2.2.1). Waived penalties (A.3.2.2.7.2.1.1.7) and a temporary dashboard that can replace the atlas figures (A.3.2.2.1.4) soften their effect today, but neither removes the text. If either ends, the formulas apply as written, including rating bands that cannot be reached while the temporary cap stands (A.3.2.2.1.2.2.1).

### Possible edit

- state Effective Age for Legal Recourse Assets as a fraction from 0 to 1, and show the conversion from the month-based definition;
- give the temporary cap (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1) an exit condition, or delete the High and Extreme branches until a rating can reach them, and until then say that a root backdoor is capped at 30;
- make the reference code take the actual rating in the medium branch;
- make exposure at default the amount deployed, or change the prose if the gross-up is the intended definition.

### Related work

[sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (SL#1105, approved and in the 2026-12-07 proposal) replaces the lending-market Instance Financial RRC method with BA Labs' CORE model. If it passes:
- **Potential Mistakes tracker:** two unfiled rows cover the cap of 30 and the Effective Age units ([CAP](https://app.notion.com/p/41dd79b5de3881a0983cc938af6a0b37), [Effective Age](https://app.notion.com/p/41dd79b5de388196a94dd60864e88ebc)).
- **To re-check:** the exposure-at-default point, because the lending reference implementation (A.3.2.2.1.1.1.1.5) is rewritten.
- **Unchanged** (draft issue C): the rating cap and bands (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1), the frozen rating in the smart-contract reference code (A.3.2.2.1.2.3.4), and Effective Age, which is only renumbered (A.3.2.2.1.2.4.2.2.2 becomes A.3.2.2.1.2.4.1.2.2).
- **Not binding for now:** while the Phase-In Plan is in force, its CRR replaces any CRR under A.3.2.2.1 except where a 100% CRR is required (proposed A.3.2.2.1.4.1), until Phase 7 (proposed A.3.2.2.1.4.8).

### Open follow-ups

None.

---

## Minimum Actively Stabilizing Collateral: no penalty, an unverifiable detection tool, an untested Keel exemption

**Evidence:** atlas text and history; Keel's on-chain balances and rate limits (read 2026-12-04); Keel's October 2026 settlement workbook (Soter Labs, not atlas).

### What the atlas says

Three documents govern the Minimum ASC requirement (A.3.3.2.2) in the near term, each quoted below: no penalties, only detection and reporting by a tool (A.3.3.2.2.2, A.3.3.2.2.2.1); an exemption for Keel (A.3.3.2.2.3); and an incentive for meeting the requirement (A.3.3.2.2.4).

### What we found

#### The detection tool

Penalties For Failing To Satisfy Actively Stabilizing Collateral Requirement · A.3.3.2.2.2 ([link](/atlas?id=51de8003-cdf3-4f86-93a1-1cc3424f299e)) :

> In the near term there will be no penalties for Prime Agents for failing to maintain the Minimum Actively Stabilizing Collateral. Instead, failures to maintain the Minimum Actively Stabilizing Collateral will be detected and reported as specified in A.3.3.2.2.2.1 - Reporting Of Failures To Satisfy Actively Stabilizing Collateral Requirement.

Reporting Of Failures To Satisfy Actively Stabilizing Collateral Requirement · A.3.3.2.2.2.1 ([link](/atlas?id=b74ba49a-de9e-4c4c-866c-b04d9dd208f7)) :

> In the near term, the Core Council Risk Advisor must develop a tool to automatically detect and report failures by Prime Agents to maintain the Minimum Actively Stabilizing Collateral. Each violation by a Prime Agent must be reported within 24 hours to the following parties: [the Core Facilitator; Core GovOps; the Operational Facilitator for the Prime Agent; Operational GovOps for the Prime Agent; and the Prime Agent.]

- **Has it been built? Unknown, and not checkable from outside.** The duty is to "develop" the tool, with no deadline and no clause saying it must run (A.3.3.2.2.2.1), and all five recipients are insiders. BA Labs listed an "Actively Stabilizing Collateral monitor based on new Atlas language" as work in progress in its monthly reviews up to June 2026 ([forum](https://forum.skyeco.com/t/27738/1)), and later reviews drop it. Neither BA Labs dashboard has an ASC page, and no violation report has been posted on the forum.
- **The intent to run it is clear from the text.** A "24 hours" reporting window (A.3.3.2.2.2.1) only makes sense for a tool that is running. Reading "develop" as "develop and operate" is reasonable, but the atlas should say so (A.3.3.2.2.2.1).

#### The Keel exemption

Near Term Exemption For Keel · A.3.3.2.2.3 ([link](/atlas?id=864611dd-38cd-493e-b594-a85610a9c63e)) :

> In the near term, due to limitations in the infrastructure on Solana, Keel is exempt from the requirement to maintain the Minimum Actively Stabilizing Collateral. This exemption will be removed in a future iteration of the Asset Liability Management Framework.

- **Scope vs reason.** The reason given is Solana (A.3.3.2.2.3), but the exemption covers all of Keel, including its Ethereum ALM (proxy `0xa5139956ec99ae2e51ea39d0b57c42b6d8db0758`). The gap is small today: on 2026-12-04 that proxy held about 1.51 USDS and 1 USDC, and acts mainly as a bridge to Solana.
- **Still worth tightening.** Nothing names the "limitations", so nobody can test whether they are gone, even though Keel's Solana controller now carries USDS, USDC and USDT limits (A.3.3.2.2.3).
- **Settlement context (Soter workbook, not atlas):** Keel's October 2026 cycle is "demand only" (MSC #14), so the ASC incentive below would pay Keel nothing even without the exemption.

#### Incentive, not penalty

- **What is paid.** Incentive = Eligible ASC × (Base Rate − SOFR), per block, paid monthly through the Monthly Settlement Cycle (A.3.3.2.2.4.1, A.3.3.2.2.4.2).
- **The cap.** Eligible ASC is the lesser of the Prime's ASC and its Minimum ASC (A.3.3.2.2.4.1.1). So nothing is earned above 5%, and a Prime below 5% simply earns less: missing the minimum costs only the forgone incentive on the shortfall.
- **No penalty in either direction.** Penalties for falling short are off (A.3.3.2.2.2), and the Low Yield ASC Penalty (A.2.4.1.2.2.1.1.2.3.2) sits under the Stage 1 Simplified P&L, which Stage 2 dropped (A.2.4.1.2.2.2.1), so it appears no longer to apply.
- **The sign can flip.** SOFR is the NY Fed rate (A.3.3.2.2.4.1.3). Whenever Base Rate is below SOFR the formula yields a negative "incentive", and the atlas does not say whether that is floored at zero or charged.
- **Not visible in settlement.** No ASC-incentive line was found in Soter's MSC workbooks.

### Why it matters

Arguments that it is:
- The detection tool (A.3.3.2.2.2.1) should exist by now, and with it a compliance record; if not, that is itself the finding.
- An incentive capped at the minimum rewards hitting 5% but gives no reason to stay there in stress, which is when ASC matters.
- The Low Yield ASC Penalty's lapse with Stage 1 removed the only consequence tied to ASC. It may have been unintended: nothing in Stage 2 replaces it.
- It is the same open-ended "near term" pattern as the Risk Capital waiver. Turning penalties on is easier before anyone is in breach.

### Possible edit

- "develop *and operate*" in A.3.3.2.2.2.1, with a date, and a published monthly summary of violations (counts per Prime are enough);
- the Keel exemption limited to Keel's Solana holdings and tied to a named, testable condition;
- an explicit zero floor (or not) on the incentive;
- a decision on whether the Low Yield ASC Penalty was meant to lapse;
- a penalty that starts after N cycles of published detection data.

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks whether the detection tool has been built and whether the Keel exemption still applies (A.3.3.2.2.2.1, A.3.3.2.2.3). It does not cover the missing penalty or the capped incentive.

### Open follow-ups

- [ ] Ask the Core Council Risk Advisor (forum) whether the ASC monitor listed as work in progress until June 2026 was delivered, and whether it has ever reported a violation.

---

## Genesis phase-out starts under the turbo-fill floor, and one month of it can overshoot the threshold

**Evidence:** atlas text only; amounts are the atlas figures; no new chain read.

### What the atlas says

- **The definitions.**
  - An agent's Genesis Capital is the lesser of its eligible amount and its total capital. The eligible amount is capital contributed by Sky minus phased-out capital (A.3.7.1.6.6).
  - Aggregate Backstop Capital is the sum of that Genesis Capital minus Allocated Genesis Capital (A.3.5.3.1.2).
- **No money moves.** Phase-out reduces the Genesis Capital subject to the backstop and "does not involve any repayment or transfer of capital from the Genesis Agents to Sky" (A.3.7.1.6.6.2).
- **Nothing is phased out yet.** Sky's contributions are 181.5 million USDS across the nine agents (A.3.7.1.6.6.1), and none of it is phased out (A.3.7.1.6.6.2.3.0.6.1).

### What we found

#### The floor that grows the backstop sits above the threshold that shrinks it

| Threshold | Level | Atlas | Effect |
|---|---|---|---|
| Phase-out threshold | 125 million USDS | A.3.7.1.6.6.2.1.1 | phase-out is active at or above it, and pauses for every agent below it |
| Turbo-fill floor | 150 million USDS | A.3.5.3.2.2 | below it, 50% of Step 2 Capital is retained to grow the backstop (A.2.3.1.2.3) |

- **So the two overlap.** Between 125 million and 150 million, retention is in its fastest gear (A.2.3.1.2.3, which does not ask whether the 1.5% target is met) and phase-out is already on.
- **The overlap was intended.** The edit that introduced both explains: "The $25M gap between phase-out floor ($125M) and ABC target ($150M) ensures the buffer is never depleted by phase-out activity" ([private #94](https://github.com/soterlabs/next-gen-atlas-private/issues/94)). The pause at 125 million (A.3.7.1.6.6.2.1.1) is what protects the floor; the next section is about how fast phase-out can reach it.
- **Not all nine agents qualify.** Each also needs a liquid token with at least 10 million USDS of average daily trading volume (A.3.7.1.6.6.2.1.2).

#### The extra amount can retire most of the excess in one month

Per eligible agent, per month (A.3.7.1.6.6.2.2):
- base: 1 million USDS (A.3.7.1.6.6.2.2.1);
- additional: (Aggregate Backstop Capital − 125 million) / 10 (A.3.7.1.6.6.2.2.2).

If all nine were eligible, the additional amounts alone would be 9/10 of the excess over 125 million, about 90% of it, plus 9 million of base. An agent's phased-out total cannot exceed the capital Sky contributed to that agent (A.3.7.1.6.6.2.2).

- **A hardening point: one month could overshoot.** With the base included, a month with an excess under about 90 million would take Aggregate Backstop Capital below 125 million. That needs several eligible agents (A.3.7.1.6.6.2.1.2) whose Genesis Capital falls by the full amount, which happens only where total capital exceeds the eligible amount (A.3.7.1.6.6).
- **The crossing is handled by design.** Phase-out pauses below 125 million (A.3.7.1.6.6.2.1.1); the overshoot is how far one step passes the threshold first. Nothing is phased out today (A.3.7.1.6.6.2.3.0.6.1), so it is hypothetical.

#### The target and the floor answer different questions

- **One scales, one is fixed.** Target Aggregate Backstop Capital is 1.5% of circulating USDS supply (A.3.5.3.2.1); the floor is a fixed 150 million (A.3.5.3.2.2). They are equal at 10 billion of supply.
- **Below that, retention outlasts the target.** Aggregate Backstop Capital can sit above the target and still be under the floor, and A.2.3.1.2.3 keeps 50% there anyway, because its 50% branch does not mention the target.

### Why it matters

Aggregate Backstop Capital is the loss layer behind Prime capital and the Surplus Buffer (A.3.7.1.6), and two rules move it in opposite directions between 125 million and 150 million (A.2.3.1.2.3, A.3.7.1.6.6.2.1.1). The overlap is intended and the pause protects the threshold, so what is left is hardening: the atlas does not state the intent, and one month's step is not sized against the threshold.

### Possible edit

- say in the atlas that retention and phase-out are meant to run together between 125 million and 150 million (A.3.7.1.6.6.2.1.1, A.3.5.3.2.2); today the intent is recorded only in private #94;
- apply the 50% retention (A.2.3.1.2.3) only when Aggregate Backstop Capital is also below the 1.5% target;
- as hardening, cap each month's total phase-out at the excess over 125 million, so one step cannot cross the threshold (A.3.7.1.6.6.2.2).

### Related work

- **A new floor that phase-out would loosen.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) adds A.3.7.1.6.7, which bars a Genesis Agent from moving its SubProxy balance below its Eligible Genesis Capital. Phase-out reduces Eligible Genesis Capital (A.3.7.1.6.6), so it would loosen that floor as well.
- **Draft redefinition:** [private #1079](https://github.com/soterlabs/next-gen-atlas-private/pull/1079) (draft) renames Aggregate Backstop Capital to Sky Reserves (Sky Capital Buffer plus an Operating Cash Balance). The 125 million and 150 million thresholds and the phase-out arithmetic are unchanged.

### Open follow-ups

None.

---

## Genesis Capital Backstop automation: "must be developed", no owner, low priority

**Evidence:** atlas text and history; on-chain read at Ethereum block 26,556,505; GitHub search.

### What the atlas says

Implementation · A.3.7.1.6.1 ([link](/atlas?id=4381df75-0d4f-4f17-a263-f796cc33be27)) :

> In the near term, transfers are made through Executive Votes and may be made through Emergency Spells (see A.1.10.5 - Emergency Spells) as part of the Emergency Response System (see A.1.9.1 - Emergency Response).
>
> A solution must be developed to allow these transfers to be accomplished on an automated basis without waiting for the GSM Pause Delay (see A.1.10.3 - Governance Security Delay Requirements).

- **No owner.** The duty has no owner, date or progress note (A.3.7.1.6.1).
- **What would be transferred.** A pro-rata haircut on each Genesis Agent's Genesis Capital, up to the Aggregate Backstop Capital (A.3.7.1.6). Sky's contributions total 181.5M USDS across nine agents (A.3.7.1.6.6.1), and none has been phased out (A.3.7.1.6.6.2.3.0.6.1).

### What we found

#### How long a transfer takes today

- **The GSM Pause Delay is 48 hours** (`MCD_PAUSE.delay()` = 172,800 s), on top of the time to draft, review and pass the vote.
- **Emergency Spells do not skip it for a transfer.** Only Standby Spells bypass the delay, and only by triggering a MOM circuit-breaker (A.1.10.5.2.1). The listed Standby Spells stop oracles, wipe debt ceilings, disable D3Ms, halt liquidations, halt the Lite PSM, stop the splitter or halt SP-BEAM (A.1.10.5.2.2); none moves capital. So "may be made through Emergency Spells" (A.3.7.1.6.1) still means at least 48 hours.

#### Any sign of a solution?

- **Nothing specific.** No atlas document, deployed contract, chainlog entry or GitHub code mentions an automated Genesis Capital transfer.
- **The general direction exists.** Sky's public design notes (`sky-ecosystem/laniakea-docs`) describe a target of "autonomous operation" by a sentinel network and "automated beacon-operated settlement" in a later phase. That is where such a mechanism would live, but it is roadmap, with no deliverable tied to A.3.7.1.6.1.

### Why it matters

**Priority: low.** Executive Votes handle the transfer today (A.3.7.1.6.1), so this is a missing optimisation, not a missing mechanism. That contrasts with the SKY Backstop and the keeper funding (see those entries), where what the atlas describes does not exist.

A loss sits as protocol debt until it is covered, and the waterfall (A.3.7.1.6, A.3.7.1.6.2) says what pays, not how fast. A 2–3 day gap is tolerable in most scenarios, since USDS keeps redeeming through the Lite PSM. What the delay still risks:
- **A visible deficit.** A loss that is public and on-chain for days could itself trigger outflows, and the November 2026 run (see the Peg Defense entry) shows how fast those move.
- **Coupled timing.** If losses exceed Genesis Capital, the SKY Backstop and a USDS haircut would also need votes while debt auctions are disabled (A.3.7.1.6.2), so the whole waterfall runs at governance speed.

### Possible edit

Low priority: name an owner and say whether the solution is expected from the automation roadmap. Until then, write the step down honestly: "transfers are made through Executive Votes subject to the GSM Pause Delay", with an expected end-to-end time.

### Related work

None found.

### Open follow-ups

None.

---

## "Near term" in Perpetual Positions, and whether the Ethena positions exist

**Evidence:** atlas text and history; on-chain reads at Ethereum block 26,543,296 (public RPC) and Blockscout transfer history.

### What the atlas says

The flagged document, [A.3.2.2.1.1.1.2.1 Near-Term Treatment](/atlas?id=92727d50-1ca0-48a9-93a0-0e504e845654):

> Near-Term Treatment · A.3.2.2.1.1.1.2.1 :
>
> In the near term pending development of the implementation of the model for perpetual positions, the Instance Financial CRRs specified in the documents herein will apply.

- "Near term" has an implicit trigger, "pending development of the implementation of the model for perpetual positions", but no owner, date or deliverable for that model (A.3.2.2.1.1.1.2.1). In practice it lasts until someone writes the replacement, so it reads as standing permission to change the section later, not as a commitment.
- The document was added on 2025-06-07 (history of A.3.2.2.1.1.1.2.1), and its parent, [A.3.2.2.1.1.1.2 Perpetual Positions](/atlas?id=69fac7fa-6168-4b74-99cc-28b557826556), says the model "will be specified in a future iteration of the Atlas". As of 2026-12-02 "near term" has lasted about 18 months.
- Grove's two Pendle PT instances carry "RRC Framework Full Implementation Coverage: **Pending**" (A.6.1.1.2.2.6.1.3.1.4.3.1, A.6.1.1.2.2.6.1.3.1.4.4.1).

### What we found

#### Do the Ethena positions exist on-chain?

- **Spark's USDe and sUSDe instances are closed** (A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2). Its ALM proxy holds 0 USDe and dust sUSDe, and every Ethena rate limit has been 0 since [tx 0x27b6…7cdd](https://etherscan.io/tx/0x27b63834490d97f77f6ccf34fe9e49953fb0413a73afd758572da3be92577cdd) (2026-09-14); the positions have been flat since 2025-10. Spark's Aave USDe instance (A.6.1.1.1.2.6.1.4.1.2.1) never held anything.
- **Grove never held USDe or sUSDe** (A.6.1.1.2.2.6.1.3.1.4.1, A.6.1.1.2.2.6.1.3.1.4.2); its live rate limits are capacity, not a position.
- **Grove's Pendle PTs are with a broker, if anywhere** (A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4). Grove sent about 50M USDC to the FalconX broker address `0xD94F…8036` in November and December 2025 (e.g. [tx 0xa675…3fae](https://etherscan.io/tx/0xa6753b1623a6dad4c6df7d0bdefdcbcc99a8b3e52529fa608aeba1b720b23fae)), and no PT token has ever been transferred to Grove's ALM proxy.

Not checked: Spark's Arkis margin collateral entry for USDe/sUSDe, $500M exposure limit (A.6.1.1.1.3.7.2.2.2.12) — that exposure sits inside Arkis, not in Spark's proxy.

**In short.** The only Ethena exposure that may still exist is Grove's roughly 50M of Pendle PTs, held by the broker if at all. Two atlas gaps make it unverifiable: the PT instances' "Token Address" fields give the underlying assets, not a PT contract (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1, A.6.1.1.2.2.6.1.3.1.4.4.2.2.1), and no maturity is given, though the CRR depends on it (A.3.2.2.1.1.1.2.1.1.1.3.1, A.3.2.2.1.1.1.2.1.1.1.3.2.4.1.1).

#### Are they controlled by Sky Core?

Indirectly only.

- The positions sit in each Prime's ALM proxy, administered by the Prime's SubProxy. Sky Core's hold is Root Control by Executive Vote (A.1.14.1.6), not yet verified on-chain as the SubProxies' controlling ward.
- USDe and sUSDe are Ethena Labs contracts, and once USDC reaches the PT broker neither Grove nor Sky Core has on-chain control of it.

### Why it matters

The near-term treatment sets capital ratios for Ethena positions (A.3.2.2.1.1.1.2.1), most of which no longer exist; the one that may, Grove's Pendle PTs, cannot be checked from the atlas, though its capital ratio depends on a maturity the atlas does not give (A.3.2.2.1.1.1.2.1.1.1.3.1). Because the model "near term" waits on has no owner or date, none of this is scheduled for review.

### Possible edit

- give the perpetual-positions model that ends the near-term treatment (A.3.2.2.1.1.1.2.1) an owner and a date;
- record the PT contract address and maturity in each of Grove's PT instances (A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4);
- mark Spark's closed Ethena instances as inactive, or remove them (A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) names the same document and the same open-ended "near term" label (A.3.2.2.1.1.1.2.1). It does not cover the positions.
- **The pending proposal keeps "near term".** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) rewrites the Ethena treatment: it removes the maturity-decay documents, and the Pendle documents now only define when a 100% CRR applies. It also removes the neighbouring Ethena short-term/long-term clause (A.3.2.2.1.2.4.3). But it keeps "In the near term" (proposed A.3.2.2.1.1.1.2.1).

### Open follow-ups

None.

---

## Stale name: "Stars" in the srUSDS yield formula

**Evidence:** atlas text only; no chain read.

### What the atlas says

Monthly srUSDS yield formula · A.3.2.2.4.2.3.2 ([link](/atlas?id=cb9bb5b1-50a7-49d8-8ff6-27269061f87e)) uses "Total Interest Paid by Stars on ESRC Portion". The rest of the Scope says Prime Agent.

### What we found

The term is left over from before the rename to Prime Agents. No srUSDS deployment was found (see *Already being addressed elsewhere*), so the formula is not in use yet.

### Why it matters

Not a broken mechanism. It is the formula that will set srUSDS yield once srUSDS launches (A.3.2.2.4.2.3.2), and it should use the current term.

### Possible edit

- replace "Stars" with "Prime Agents" in A.3.2.2.4.2.3.2.

### Related work

- **Not tracked.** [public #280](https://github.com/sky-ecosystem/next-gen-atlas/pull/280) (merged) edited this document and left "Stars" in place. Drafted as issue F.

### Open follow-ups

None.
