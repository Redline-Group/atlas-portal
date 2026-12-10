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

Thirteen findings. Grouped by type and priority.

### Priority 1: the atlas describes a mechanism that does not exist or has stopped

These might present an opportunity to develop and maintain the missing monitoring mechanisms.

| Finding | Atlas | Entry | Write-up |
|---|---|---|---|
| The SKY Backstop "will automatically generate and sell SKY", but debt auctions are disabled on-chain and wired to MKR, and it has been "temporarily limitless" since at least 2024 | A.3.6, A.3.6.1, A.3.6.1.1, A.3.7.1.6.2 | [SKY Backstop](#sky-backstop-automatic-on-paper-switched-off-on-chain-temporarily-limitless-since-at-least-2024) | [01](stability-edits/01-sky-backstop.md) |
| The Peg Defense Event watches only LayerZero-connected DEXes (a bridge carrying under 1% of bridged USDS, sUSDS and DAI), has no alert tool or penalties, and its purchase duty has no maximum spend | A.3.3.2.4.1, A.3.3.2.4.1.1, A.3.3.2.4.2, A.3.3.2.4.3 | [Peg Defense Event](#peg-defense-event-defined-over-layerzero-dexes-under-1-of-bridged-usds-susds-and-dai-no-public-alert-tool-penalties-deferred) | [02](stability-edits/02-peg-defense.md) |
| Risk Capital penalties are waived "while the Risk Framework undergoes refinement", with no end condition | A.3.2.2.7.2.1.1.2, A.3.2.2.7.2.1.1.7, A.3.2.2.7.2.3 | [Risk Capital penalties](#risk-capital-penalties-are-switched-off-with-no-end-condition) | [03](stability-edits/03-risk-capital-penalties.md) |

### Priority 2: the rules conflict or leave a decision open

Following the text as written gives conflicting answers, or leaves open who decides. It does not depend on chain state.

| Finding | Atlas | Entry | Write-up |
|---|---|---|---|
| One article has the Core Executor Agents set the Base Rate "in consultation with" the Core Council Risk Advisor, the other has the SP-BEAM operators follow the Risk Advisor's instructions, and nothing says who decides when they disagree | A.3.1.1.1, A.3.7.1.3.6, A.0.1.1.50 | [Base Rate authority](#base-rate-authority-consult-in-one-article-follow-instructions-in-the-other) | [04](stability-edits/04-base-rate-authority.md) |

### Priority 3: written as live or in progress, but not real

| Finding | Atlas | Entry | Write-up |
|---|---|---|---|
| The Lite PSM "is being transitioned to Grove" with no status, owner or trigger, while Sky keeps sole control and the accord's dates lapse | A.3.3.2.7.1.1, A.2.8.2.2.2.6 | [Lite PSM](#the-lite-psm-is-being-transitioned-to-grove-and-nothing-on-chain-has-moved) | [05](stability-edits/05-lite-psm.md) |
| srUSDS, Senior Risk Capital and TEJRC are specified as working parts of the capital stack with no status marker, and none was found in use | A.3.2.1.2.2.1.1.3, A.3.2.1.2.2.2, A.3.2.2.4.2.1, A.3.2.2.4.3 | [Risk capital paths not in use](#risk-capital-paths-written-as-live-but-not-in-use-srusds-senior-risk-capital-and-tejrc) | [06](stability-edits/06-risk-capital-paths.md) |
| Minimum ASC has no penalty, a detection tool whose existence cannot be verified, and a Keel exemption broader than its stated reason | A.3.3.2.2.2, A.3.3.2.2.2.1, A.3.3.2.2.3, A.3.3.2.2.4 | [Minimum ASC](#minimum-actively-stabilizing-collateral-no-penalty-an-unverifiable-detection-tool-an-untested-keel-exemption) | [07](stability-edits/07-minimum-asc.md) |

### Priority 4: stale wording, housekeeping or hardening

| Finding | Atlas | Entry | Write-up |
|---|---|---|---|
| Sky Core Vaults are closed to new debt but still hold ~368M, with no end state and several expired or broken clauses | A.3.7.1.1, A.3.7.1.1.3.1, A.3.7.1.5.2.1, A.3.7.1.1.4, A.3.7.1.1.1 | [Sky Core Vaults](#sky-core-vaults-closed-to-new-debt-still-holding-368m-gradually-being-deprecated-with-no-end-state) | [08](stability-edits/08-sky-core-vaults.md) |
| Phase-out can run from 125 million USDS, under the 150 million turbo-fill floor as intended, but one month's step is not sized against the 125 million threshold | A.3.7.1.6.6.2, A.3.5.3.2.2, A.2.3.1.2.3 | [Genesis phase-out and the floor](#genesis-phase-out-starts-under-the-turbo-fill-floor-and-one-month-of-it-can-overshoot-the-threshold) | [09](stability-edits/09-genesis-phase-out.md) |
| Genesis Capital Backstop automation "must be developed", with no owner; Executive Votes (48h GSM delay) cover it today | A.3.7.1.6.1 | [Genesis Capital Backstop](#genesis-capital-backstop-automation-must-be-developed-no-owner-low-priority) | [10](stability-edits/10-genesis-backstop-automation.md) |
| "Near term" in Perpetual Positions waits on a model with no owner or date, and the only Ethena exposure that may remain, Grove's Pendle PTs, cannot be verified from the atlas | A.3.2.2.1.1.1.2.1 | ["Near term" / Ethena](#near-term-in-perpetual-positions-and-whether-the-ethena-positions-exist) | [11](stability-edits/11-near-term-ethena.md) |
| The non-circulating supply rule covers every Agent ALM Proxy, but the table lists only Spark and Osero | A.3.5.3.2.1.1, A.3.5.3.2.1.1.1.0.6.1 | [Non-circulating positions](#non-circulating-positions-the-rule-covers-every-alm-proxy-and-the-table-lists-two) | [12](stability-edits/12-non-circulating-positions.md) |
| The srUSDS yield formula still says "Stars" | A.3.2.2.4.2.3.2 | [Stale name](#stale-name-stars-in-the-srusds-yield-formula) | [13](stability-edits/13-stars.md) |

## Already being addressed elsewhere

These findings, or parts of findings, are covered by an open PR, issue or Potential Mistakes tracker row, so the entries leave them out. Where we have something to add about a line that work edits, a short comment is drafted in [atlas-stability-comments.md](atlas-stability-comments.md). Related points it does not edit are drafted as separate issues in [atlas-stability-issues.md](atlas-stability-issues.md).

| Finding (part) | Atlas | Addressed by | Comment |
|---|---|---|---|
| Temporary CRR dashboard: an off-atlas page replaces Atlas capital requirements, with no version; the dashboard is in use but private: a delegate reviewer could not read it and the Atlas records no URL or values ([forum](https://forum.skyeco.com/t/28389/2)) | A.3.2.2.1.4 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) replaces it with the CRR Phase-In Plan, written into the atlas. The provision came from public #369 and [private #1075](https://github.com/soterlabs/next-gen-atlas-private/issues/1075) | none needed |
| Risk Capital penalties: the 90% Encumbrance Ratio is an expectation with no consequence | A.3.2.2.7.2.1.1.7 | [private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883) and [private #893](https://github.com/soterlabs/next-gen-atlas-private/pull/893) (open, competing) add automatic Operating Restrictions above 90% and Fortification Foundation action above 100% | 1 |
| Risk Capital formulas: loss given default cannot be positive; idle USDC is both 25% and 0% | A.3.2.2.1.1.1.1.1.2, A.3.2.2.1.1.1.3.1, A.3.2.2.1.1.1.6.1 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) removes all three documents | none |
| Risk Capital formulas: the lending reference code grows exposure at default by a year of interest, where the prose uses the amount deployed | A.3.2.2.1.1.1.1.1.5.2, A.3.2.2.1.1.1.1.5 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) rewrites this reference implementation; re-check if it does not pass | none |
| "Near term" / Ethena: the Ethena short-term/long-term clause | A.3.2.2.1.2.4.3 | [public #403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) removes it and its pointer | none |
| Keepers: Chainlink's payment stream ended on 2026-05-23 | A.3.7.1.4.1 | [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154) (open) | 3 |
| Keepers: the named providers have dropped away, every job checked runs from one address the atlas does not name, and a keeper running out of gas stopped USDS staking rewards on 2026-12-04 | A.3.7.1.4, A.3.7.1.4.1 | Soter Labs' [keeper monitoring task](https://app.notion.com/p/430d79b5de38807b9d8ae5e323d3589c) (in progress, cites the A.3.7.1.4 funding clause) and [postmortem](https://app.notion.com/p/42fd79b5de3880009360d2ee1bfec122) | none |
| Genesis phase-out: a negative Surplus Buffer is both a normal input and the crisis test | A.3.5.3.1.3, A.3.7.1.6 | [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) counts the buffer "to the extent it is positive"; [private #1079](https://github.com/soterlabs/next-gen-atlas-private/pull/1079) deletes Allocated Genesis Capital (both drafts) | 4 |
| Stale names: the empty Arranger list and the Makerburn/Daistats rule | A.3.4.3.2.1, A.3.4.3.3.2 | [private #341](https://github.com/soterlabs/next-gen-atlas-private/issues/341) (open) proposes removing A.3.4.3 | 5 |
| Risk Capital formulas: the temporary cap of 30 has no exit, so the High and Extreme bands cannot run; a jump at a rating of 50; the smart-contract reference code freezes the rating | A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1, A.3.2.2.1.2.3.4 | [Potential Mistakes row](https://app.notion.com/p/41dd79b5de3881a0983cc938af6a0b37) (Redline) | posted on the row |
| Risk Capital formulas: Effective Age is a 0–1 weight but is imported in months | A.3.2.2.1.2.4.2.2, A.3.2.2.1.2.4.2.2.2 | [Potential Mistakes row](https://app.notion.com/p/41dd79b5de388196a94dd60864e88ebc) (Redline) | posted on the row |
| Demand Absorption Buffer: called a subset of ASC, which is defined as non-USDS; no monitor and no penalty | A.3.3.2.3.1, A.3.3.1.1, A.3.3.2.3.2 | [Potential Mistakes row](https://app.notion.com/p/41dd79b5de388185ab0ff2afabca94c4) (Redline) | posted on the row |
| Stale names: "Sky Core Facilitator" | A.3.2.2.7.2.1.4, A.3.2.2.7.2.3.2 | Not a defect: it is the same role, and [public #242](https://github.com/sky-ecosystem/next-gen-atlas/pull/242) removed "Sky" only "where the context is unambiguous" | none |

Each finding below has the same layout: an **Evidence** line naming what was checked, then *What the atlas says*, *What we found*, *Proposed edit* (a link to the finding's decision write-up in [stability-edits/](stability-edits/)), *Related work* and *Open follow-ups*. Related work lists matching items on the Redline backlog page, the Projects: Atlas board, and open or recent PRs and issues in the public atlas repository ("public #") and Soter Labs' private working repository ("private #"; bare numbers are its board issues), as read on 8 December 2026. If private PR #1282 merges, A.1 document numbers from A.1.4 on shift down by one.

This log holds the evidence. The proposed edit for each finding, with the decision box, is in its write-up, linked from the tables above and from each entry.

---

## SKY Backstop: "automatic" on paper, switched off on-chain, "temporarily limitless" since at least 2024

**Evidence:** atlas text and history; on-chain reads at Ethereum block 26,556,386; GitHub and web search.

### What the atlas says

SKY Backstop · A.3.6 ([link](/atlas?id=4d8b0d82-97da-4041-b185-4b98c2779cbe)) :

> This Article governs the SKY Backstop. If the USDS Stablecoin becomes undercollateralized, the Sky Protocol will automatically generate and sell SKY to recapitalize the system. […]

Emission Rate · A.3.6.1 ([link](/atlas?id=463b58c0-79fa-4e50-85e6-20560f3da9a3)) :

> An emissions rate for the SKY backstop function that prevents risk of sudden failure must be defined. This must be continuously assessed and improved to maximize stability of the system in worst case scenarios.

Limitless · A.3.6.1.1 ([link](/atlas?id=193d8b40-bb67-4f22-b452-845e63481737)) :

> The SKY Backstop is temporarily limitless.

The rest of the Article (A.3.6) has the same shape: a maximum per event "must be defined" (A.3.6.2), and the override, halt and worst-case sections say what "must" be specified (A.3.6.3, A.3.6.4, A.3.6.5), but none names a rate, maximum, assessor, contract or end date. The only operative rule is that the Genesis Capital Backstop goes first (A.3.6.6).

- **One sizing rule sits outside the Article.** Post Backstop Settlement says "The SKY mint must be sized to cover the remaining loss" (A.3.7.1.6.2). That ties the mint to the loss, which fits "limitless", but sets no rate, maximum or assessor.
- **Age.** "Temporarily limitless" was present at Atlas v2 genesis (2024-09-02, history of A.3.6.1.1) and has not been edited since, so it has been temporary for at least 27 months.
- **No assessor.** The rate and maximum "must be continuously assessed" (A.3.6.1, A.3.6.2), with no role named; this and the missing halt mechanism (A.3.6.4) are in the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).

### What we found

#### Is it being assessed?

Not visibly, because the mechanism is switched off. At block 26,556,386 no debt auction can start (`MCD_VOW.sump` is 2²⁵⁶−1), and `MCD_FLOP` mints MKR, not SKY, with no SKY mint right; only an Executive Vote can change that. The May 15, 2025 MKR-to-SKY Upgrade Phase One vote disabled MKR debt auctions ([vote.makerdao.com](https://vote.makerdao.com/executive/template-executive-vote-mkr-to-sky-upgrade-phase-one-adding-protego-to-the-chainlog-spark-proxy-spell-may-15-2025)), and nothing has re-enabled them.

- **So "will automatically generate and sell SKY" (A.3.6) does not match the deployed system.** There is no automatic path. A recapitalization today would need an Executive Vote to deploy or re-wire a SKY-minting auction and set its size, the very delay the atlas elsewhere uses to justify emergency multisigs (e.g. A.4.2.2.1.4).
- **"Temporarily limitless" is true only in a trivial sense.** There is no cap because there is no running mechanism, so the limit is whatever governance votes for in the moment.

#### The 24 billion SKY airdrop

Post Backstop Settlement · A.3.7.1.6.2 ([link](/atlas?id=1edfed11-0234-4d15-b52b-37d7493565cd)) ends:

> If losses still exceed what the SKY Backstop can absorb, Sky will adjust the USDS target price below $1 to the extent necessary to settle the remaining deficit; Sky will then distribute 24 billion SKY to USDS holders via an airdrop.

- **The figure has no stated basis.** No rationale is attached to 24 billion (A.3.7.1.6.2).
- **It matches the original supply, not today's.** The initial SKY supply is legacy MKR "multiplied by the conversion ratio of 24,000" (A.4.1.2.2.1), which puts 24 billion at the order of the original supply. Supply has been burned down since (A.4.1.2.2.3).
- **Its trigger is absorption, not emission.** The clause runs when losses exceed "what the SKY Backstop can absorb" (A.3.7.1.6.2), which "limitless" emission (A.3.6.1.1) does not rule out in a falling market, so this branch is reachable, as is a halt (A.3.6.5).

### Proposed edit

See [write-up 01](stability-edits/01-sky-backstop.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the same core defect: debt auctions are disabled, so "temporarily limitless" (A.3.6.1.1) is inaccurate. It has no PR and does not cover the 24 billion airdrop.
- **The airdrop clause:** [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) (draft) rewrites A.3.7.1.6.2 and keeps the SKY Backstop activation and the 24 billion airdrop, so an edit to the figure has to coordinate with it (A.3.7.1.6.2; draft comment 4).

### Open follow-ups

None.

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

### Proposed edit

See [write-up 02](stability-edits/02-peg-defense.md).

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

### Proposed edit

See [write-up 03](stability-edits/03-risk-capital-penalties.md).

### Related work

- **The 90% consequence is in progress.** [private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883) and [private #893](https://github.com/soterlabs/next-gen-atlas-private/pull/893) (open) add Operating Restrictions above 90% and Fortification Foundation action above 100% (proposed A.3.2.2.7.2.1.1.8, A.3.2.2.7.2.1.1.9). They leave the open end, the 103% gap and the vote clash unchanged; #883's own flag 6 notes the agreed text said "at or above 103%".
- **The pending proposal adds an exception the waiver may cancel.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (SL#1105, in the 2026-12-07 proposal) makes Phase-In breaches "subject to the penalties specified in A.3.2.2.7.2 - Penalty Mechanisms" (A.3.2.2.6.2.2), but A.3.2.2.7.2 includes the unchanged Short-Term Exemption (A.3.2.2.7.2.1.1.7), so those penalties would be calculated and not paid. Whether that was intended is not stated.

### Open follow-ups

None.

---

## Base Rate authority: consult in one article, follow instructions in the other

**Evidence:** atlas text only; no chain read.

### What the atlas says

Setting Base Rate · A.3.1.1.1 ([link](/atlas?id=9ced57db-dfcd-4ca3-ba29-b4803c91bb7c)) :

> The Core Executor Agents, in consultation with the Core Council Risk Advisor, must set the Base Rate to ensure (1) a sufficient level of Cash Stablecoins and (2) price stability of USDS and other Stablecoins produced by the Sky Ecosystem. […]

The adjustment process says they should modify it on a daily basis, in consultation with the Risk Advisor (A.3.1.1.1.1). The main guideline is the Lite PSM share of the collateral portfolio (A.3.1.1.1.1.1).

Implementation Of Rate Changes · A.3.1.1.3 ([link](/atlas?id=21a34a01-87a8-4753-be83-ea452b5d388d)) :

> The smart contracts that implement all of the Core Stability Parameters must be configured to allow the Core Executor Agents to modify the Core Stability Parameters using the Stability Parameter Bounded External Access Module. […]

### What we found

#### Who actually has the module

The SP-BEAM operator multisig's signers are three addresses controlled by Core GovOps (A.3.7.1.3.5.1.3). Their use of the module "must wholly adhere to instructions provided by the Core Council Risk Advisor" (A.3.7.1.3.6, [link](/atlas?id=823aa477-5400-40e5-881f-acb9cf724c21)): the Risk Advisor posts each rate request to the Sky Forum (A.3.7.1.3.6.1), and the operators execute it (A.3.7.1.3.6.2).

- **The same actors, by definition.** Core GovOps actors "operate within Core Executor Agents" (A.0.1.1.50), so the operator multisig sits inside the Core Executor Agents, consistent with A.3.1.1.3.
- **The module's bounds** are also the Executor Agents': "All Stability Parameter Bounded External Access Module parameters can be modified by the Core Executor Agents, in consultation with the Core Council Risk Advisor" (A.3.7.1.3.4).
- **What differs is the decision rule.** A.3.1.1.1 has the Executor Agents set the Base Rate "in consultation with" the Risk Advisor, so the Executor Agents decide. A.3.7.1.3.6 has the operators "wholly adhere to instructions provided by" the Risk Advisor, so the Risk Advisor decides. SP-BEAM sets the Sky Savings Rate, which equals the Base Rate minus the Distribution Reward Fee and the Sky Spread (A.3.1.2.2.1), so both rules govern the same daily act.

### Proposed edit

See [write-up 04](stability-edits/04-base-rate-authority.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the same pair of documents (A.3.1.1.1, A.3.7.1.3.6) as giving "the rate decision to different parties"; it has no PR. Since Core GovOps operates within the Core Executor Agents (A.0.1.1.50), the narrower issue is whose instructions win.

### Open follow-ups

- [ ] Check recent SP-BEAM rate changes on the Sky Forum to see who requested each one.

---

## The Lite PSM "is being transitioned to Grove", and nothing on-chain has moved

**Evidence:** atlas text and history; on-chain reads at Ethereum block 26,556,331; Grove's October 2026 settlement workbook (Soter Labs, not atlas).

### What the atlas says

Peg Stability Module · A.3.3.2.7.1 ([link](/atlas?id=29de21b4-0603-435e-8149-170f0ae2866a)) :

> The documents herein outline the legacy Peg Stability Module which supported Dai and USDS peg stability under Sky Core management. Going forward, the PSM will be transitioned to Grove.

Lite Peg Stability Module · A.3.3.2.7.1.1 ([link](/atlas?id=39473e1a-63f8-433b-a850-08f53b2dcf02)) :

> Control of the Lite PSM is being transitioned to Grove. Until this transition is complete, the Lite PSM continues to be controlled by Sky Core, subject to the requirements specified in A.3.3.2.6 - Sky Core Asset Liability Management Rules. Post-transition, Grove will manage the Lite PSM as an ASC asset pursuant to the rules defined in this Article.

The same transition language appears in Grove's artifact (A.6.1.1.2.3.4.2, A.6.1.1.2.3.4.2.2.1), in the parent article (A.3.3.2.7), and for Andromeda, which is "currently being transitioned to Grove" though not operational, with a zero debt ceiling (A.3.3.2.7.2.1).

### What we found

#### The accord has dates, and they are running out

Sky's accord with Grove (Ecosystem Accord 2, A.2.8.2.2) is the only place that dates the transition:
- "Current Control (Until 2026)": Sky manages and controls the PSM "until the full deployment and operationalization of the Actively Stabilizing Collateral (ASC) system" (A.2.8.2.2.2.6.1.1);
- "Beginning in 2025, Grove shall assume operational and accounting ownership of the PSM", with Sky keeping final control "until full ASC implementation" (A.2.8.2.2.2.6.1.2);
- Grove pays "the Base Rate on all assets within the PSM" (A.2.8.2.2.2.6.2.1) and manages it in the "Short Term (2025-2026)" (A.2.8.2.2.2.6.3.1), and "can wind down the PSM entirely" after 2026 if ASC is met elsewhere (A.2.8.2.2.2.6.3.2).

- **It is December 2026.** The "Beginning in 2025" step has no visible effect (see *What the chain shows* below), and "Until 2026" and "2025-2026" end in weeks.
- **Both the Stability Scope and the accord hinge on an undefined event.** Final control moves only at "full ASC implementation" (A.2.8.2.2.2.6.1.2), which nothing defines, while the ASC machinery it waits on is itself unfinished (see the Minimum ASC and Peg Defense entries).

#### What the chain shows

At block 26,556,331 the Lite PSM (`MCD_LITE_PSM_USDC_A`, `0xf6e72Db5454dd049d0788e411b06CfAF16853042`) has only the Sky Pause Proxy and `LITE_PSM_MOM` as admins. Grove's ALM proxies are fee-free swappers (`bud`) only, the same status as Spark's. It holds 2.65B USDC and 0.78B of pre-minted DAI.

- **Grove's only on-chain relationship to the PSM is fee-free use,** as one of the "Authorized Parties" (A.3.3.2.7.1.1.2). The atlas confirms the Core Facilitator still owns parameter changes (A.3.3.2.7.1.1.3, A.6.1.1.2.3.4.2.2.1).
- **Side observation (non-atlas, not a basis for an edit): Grove's settlement does not look like it carries the PSM.** Grove's whole October 2026 cost of funds was 4.44M USD (MSC #14, Soter workbook), while the Base Rate "on all assets within the PSM" (A.2.8.2.2.2.6.2.1), at the 3.80% SSR it is aligned with (A.2.8.2.2.2.2.3), would be about 8.4M a month on the USDC alone. On our reading the settlement method has no line for it, since interest is on USDS a Prime "has borrowed from Sky" (A.2.4.2.1.2).
- **The PSM is still Sky Core's main policy input.** The Base Rate guidelines key off "PSM ASC", the Lite PSM's share of the Sky Collateral Portfolio (A.3.1.1.1.1.1), and nothing says how that rule would work once Grove runs the PSM.

### Proposed edit

See [write-up 05](stability-edits/05-lite-psm.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks to confirm the "being transitioned to Grove" status and flags the stale accord dates (A.3.3.2.7.1.1, A.2.8.2.2.2.6). It has no PR.

### Open follow-ups

- [ ] Find a forum post or poll on the PSM hand-over to Grove (status, blockers, whether Grove still wants it).
- [ ] Confirm from Soter's workbook detail whether any PSM Base Rate is charged to Grove, and whether PSM assets count toward Grove's ASC.

---

## Risk capital paths written as live but not in use: srUSDS, Senior Risk Capital and TEJRC

**Evidence:** atlas text and history; Sky chainlog (Ethereum mainnet); Blockscout token search; GitHub search; Redline address data; the October 2026 settlement workbook (Soter Labs, not atlas); forum research supplied by the reviewer.

### What the atlas says

Beyond a Prime's own junior capital, the Risk Capital framework names three paths, each specified as a working part of the capital stack.

- **srUSDS (External Senior Risk Capital).** "srUSDS is the tokenized form of External Senior Risk Capital. Users can deposit USDS into the srUSDS contract to provide External Senior Risk Capital to the SRC system" ([A.3.2.2.4.2.1](/atlas?id=30e9de3a-d67f-4b89-a777-a9781aab9b1a)).
  - Its queues are processed at each Monthly Settlement Cycle ([A.3.2.2.4.2.2](/atlas?id=38a99586-4a13-4ce3-8b2f-cee025e0c390)) as step 3 of every cycle (A.2.4.1.1), and its conversion rate, yield, fee and reward are specified (A.3.2.2.4.2.3 to A.3.2.2.4.2.4). No address is given.
- **Senior Risk Capital (SRC).** SRC "can be originated from Sky Core on a monthly basis as part of the Monthly Settlement Cycle; Prime Agents can also rent Senior Risk Capital from each other" (A.3.2.1.2.2.2).
  - Originated SRC is drawn from TSRC: Internal Senior Risk Capital (ISRC, a share of Aggregate Backstop Capital, A.2.3.1.3) plus "available External Senior Risk Capital (ESRC) from the srUSDS contract" (A.3.2.2.4.3.2), sold to Primes in a monthly auction (A.3.2.2.4.3).
  - Renting goes through the Risk Capital Rental Primitive (A.2.2.10.2, A.3.2.2.4.4).
- **Tokenized External Junior Risk Capital (TEJRC).**

  > Tokenized External Junior Risk Capital (TEJRC) · A.3.2.1.2.2.1.1.3 ([link](/atlas?id=6dd3c9c2-414b-4f06-bbc7-944f67e1cd89)) :
  >
  > Tokenized External Junior Risk Capital is capital provided by external capital providers depositing sUSDS into the Tokenized External Junior Risk Capital smart contract, from which Primes can encumber funds. The details of this contract will be specified in a future iteration of the Atlas.

  - That is the whole specification: no address, mechanics or administrator, and no word on whether it is one shared contract ("the … smart contract", A.3.2.1.2.2.1.1.3) or one token per Prime.

Specifying a mechanism in the present tense ahead of deployment is normal Atlas style. The gap is the missing status marker: only the TSRC and auction documents say details are still to come (A.3.2.2.4.3.2, A.3.2.2.4.3.1).

### What we found

#### srUSDS: not deployed, on off-atlas evidence

The Sky chainlog (mainnet) has no srUSDS, ESRC or senior-risk key; the only token of this family is stUSDS. Blockscout's Ethereum token search finds no srUSDS token. A public repository, [`sky-ecosystem/srusds`](https://github.com/sky-ecosystem/srusds), holds the contracts, deploy scripts, tests and Certora specs (latest commit 2026-11-24), and no deployed address is recorded anywhere it matches. L2 chainlogs and the repository's file contents were not read.

#### Senior Risk Capital: none found in use

- **External (ESRC) via srUSDS** (A.3.2.2.4.2.1): no deployment found.
- **Internal (ISRC), sold as OSRC in the monthly auction** (A.2.3.1.3, A.3.2.2.4.3): the auction's timing, bidding and allocation documents each leave "Additional operational details" to "a future iteration of the Atlas" (A.3.2.2.4.3.1, A.3.2.2.4.3.3, A.3.2.2.4.3.4). Off-atlas, the latest published settlement (MSC #14, October 2026) has no OSRC charge.
- **Renting OSRC from another Prime** (A.2.2.10.2, A.3.2.2.4.4): the Risk Capital Rental Primitive is `Inactive` for all eight Primes (e.g. Spark A.6.1.1.1.2.6.2.1.1), and every Active Instances folder is empty.
- **The only inter-Prime arrangement is junior.** Grove renting Spark 50% of the RRC for Spark's USDe/sUSDe positions is a Junior Risk Capital rental (A.2.8.2.1.2.9.2), and Spark's Ethena positions have been closed since 2025-10 (see the "Near term" / Ethena entry).
- **What the evidence rests on.** The atlas shows the auction unspecified and the rental primitive inactive; "none in use" rests on the off-atlas checks above.

#### TEJRC: wired into rules, with no contract

TEJRC feeds the EPI ratio cap (A.3.2.1.2.3.1.1, A.3.2.2.2.2.1), a 0.50 SPJ value per unit (A.3.2.2.2.2.2), the Tip JRC base (A.3.2.2.2.1.1) and SRC enablement (A.3.2.2.4.4.2). The TRC Report asks for "the identifier of the TEJRC smart contract or facility" (A.2.2.10.1.1.3.2.1.2.3.2), and Core GovOps validates TEJRC by "querying TEJRC pool contracts" (A.2.2.10.1.1.3.2.1.3.2.1).

- **Nothing on-chain.** No EJRC/TEJRC contract turns up in Blockscout's Ethereum search or in Redline's address data.
- **Planned only, per forum research** (supplied by the reviewer, not re-checked here). One post describes one TEJRC token per Prime ([forum 26985](https://forum.skyeco.com/t/26985)), and the Protocol Roadmap has the user deposit **USDS** ([forum 27417](https://forum.skyeco.com/t/27417)) where the atlas says **sUSDS** (A.3.2.1.2.2.1.1.3). No post announces a deployment.

### Proposed edit

See [write-up 06](stability-edits/06-risk-capital-paths.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the same gap: "srUSDS is not in the Chainlog, and OSRC bidding does not occur", and suggests a "not yet implemented" status (A.3.2.2.4.3). It calls TEJRC "a body with no rules". It has no PR.

### Open follow-ups

- [ ] Confirm from the `sky-ecosystem/srusds` deploy script whether deposits end up held as sUSDS (its wiring takes `USDS_JOIN`, `MCD_VOW` and `SUSDS`; the atlas says USDS, A.3.2.2.4.2.1).
- [ ] Check L2 chainlogs for srUSDS; only Ethereum mainnet was searched.
- [ ] Check the Primes' own TRC Reports, which the atlas does not publish, for any Senior Risk Capital or TEJRC.
- [ ] Settle USDS vs sUSDS as the TEJRC deposit asset (A.3.2.1.2.2.1.1.3).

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

### Proposed edit

See [write-up 07](stability-edits/07-minimum-asc.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks whether the detection tool has been built and whether the Keel exemption still applies (A.3.3.2.2.2.1, A.3.3.2.2.3). It does not cover the missing penalty or the capped incentive.

### Open follow-ups

- [ ] Ask the Core Council Risk Advisor (forum) whether the ASC monitor listed as work in progress until June 2026 was delivered, and whether it has ever reported a violation.

---

## Sky Core Vaults: closed to new debt, still holding ~$368M, "gradually being deprecated" with no end state

**Evidence:** atlas text and history; on-chain reads at Ethereum block 26,556,421 (`MCD_VAT.ilks`, `MCD_JUG.ilks`, every type in `ILK_REGISTRY`).

### What the atlas says

Native Vault Engine · A.3.7.1.1 ([link](/atlas?id=950c138e-c5f6-4ff9-92c0-35a3e1ef0ad3)) :

> The Sky Core Vaults are gradually being deprecated over time to incentivize users to migrate to SparkLend and other borrowing platforms offered by Prime Agents (see A.3.7.1.1.2.3 - Stability Fee). During the transition period, the Core Vaults will have a limited set of collateral types and risk parameters that Core GovOps, in consultation with the Core Council Risk Advisor, must implement according to the following subdocuments.

- **The tool is the fee.** "The Stability Fees must be gradually increased over time to incentivize users to migrate to SparkLend and other borrowing platforms offered by Prime Agents" (A.3.7.1.1.2.3).
- **The offboarding rules:**
  - "the Core Facilitator must offboard collateral types … if they fall below a total debt of 20 million" (A.3.7.1.1.3.1);
  - WBTC types are kept "only for the purpose of Stability Fee consistency" and "should be offboarded" (A.3.7.1.1.3.2);
  - all others go "when the Core Facilitator deems it appropriate and when new mechanisms are in place" (A.3.7.1.1.3.3).
- **No end.** The deprecation has no end date, end state or debt target (A.3.7.1.1).

### What we found

#### What the chain shows

At block 26,556,421 every vault type has a zero debt ceiling, matching the atlas (each Vault Types document says "Debt Ceiling: 0 Dai" or "DC-IAM `line`: 0 Dai").

- **Closed to new borrowing, but not closed.** About 367.8M of debt remains, 96% of it in ETH-A and ETH-C, paying stability fees of 10.25–16%.
- **Deprecated in the sense of "frozen and priced to leave".** Only WBTC shows a later offboarding step (see *Where it does not match its own rules* below).

#### Where it does not match its own rules

- **Below the 20M offboarding line, but still listed.** Every type except ETH-A and ETH-C is below the threshold at which the Core Facilitator "must offboard" (A.3.7.1.1.3.1), yet all remain listed as Vault Types.
  - **WBTC shows what offboarding looks like in practice.** WBTC-A/B/C list `chop` 0% (A.3.7.1.1.1.6 to A.3.7.1.1.1.8), the step the offboarding procedure takes after the second public announcement (A.3.7.1.5.2.1), while the ETH and WSTETH types still list 13%. So WBTC appears to be inside the procedure, and ETH-B, WSTETH-A and WSTETH-B, though below the threshold, are not. WBTC "should be offboarded" (A.3.7.1.1.3.2), but the atlas records no decision.
  - Nothing links the procedure (A.3.7.1.5.2.1) to the 20M rule (A.3.7.1.1.3.1) or names an end state, so it is unclear whether a type below 20M is due for that procedure, already through it, or due for forced closure.
- **A dated clause has expired.** The oracle rule fixes Chronicle v3 "until at least January 1st 2026" and considers other oracles "only … until January 1st, 2026" (A.3.7.1.1.4). Neither half has been updated, so it is unclear what oracle policy applies now.
- **The fee duty has no target.** "Gradually increased" (A.3.7.1.1.2.3) has no rate, ceiling or cadence. Fees are set through SP-BEAM, and nothing says when the increases end.

#### Text defects on the same pages

- **A cross-reference to a document that does not exist.** All eight vault types (A.3.7.1.1.1.1 through A.3.7.1.1.1.8) say the fee is "set by the SP-BEAM specified in A.3.9". There is no A.3.9; SP-BEAM is A.3.7.1.3, as A.3.7.1.1.2.3 already cites.
- **A threshold with no unit.** "A total debt of 20 million" (A.3.7.1.1.3.1), where neighbouring amounts are in Dai or USDS.

Three readings are easy to overstate and are not contradictions of the same kind: parameter authority is not split (A.3.7.1.1.2.4 is a specific carve-out from A.3.7.1.1.5's "If not otherwise specified"); the 13% `chop` on a zero-ceiling type is not yet a breach, since a zero ceiling is not the announcement step that zeroes the penalty (A.3.7.1.5.2.1); and a maximum debt ceiling that "is currently unlimited" (A.3.7.1.1.2.4.1) can coexist with a current ceiling of 0.

#### Context

- **Revenue still flows.** "Sky Core Vault Income" is part of Sky's net revenue (A.2.3.1.2.1.2.6.1), roughly 38M a year at these rates, an economic reason not to force closure.
- **Outside this deprecation:** SKY-backed borrowing, whose debt ceiling is dynamic (A.4.4.1.3.4), and the legacy RWA vaults, governed separately (A.3.3.2.7.2.2).

### Proposed edit

See [write-up 08](stability-edits/08-sky-core-vaults.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags the missing A.3.9 reference, the 20 million rule not applied and the expired oracle dates (A.3.7.1.1.1, A.3.7.1.1.3.1, A.3.7.1.1.4). It has no PR.
- **Edits the same vault types:** [public #401](https://github.com/sky-ecosystem/next-gen-atlas/pull/401) (merged at atlas commit `1d3c32f`) sets WBTC-A, B and C `chip` to 0% and `tip` to 0. It records no end state and keeps "set by the SP-BEAM specified in A.3.9" in every vault type (A.3.7.1.1.1).

### Open follow-ups

None.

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

### Proposed edit

See [write-up 09](stability-edits/09-genesis-phase-out.md).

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

### Proposed edit

See [write-up 10](stability-edits/10-genesis-backstop-automation.md).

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

### Proposed edit

See [write-up 11](stability-edits/11-near-term-ethena.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) names the same document and the same open-ended "near term" label (A.3.2.2.1.1.1.2.1). It does not cover the positions.
- **The pending proposal keeps "near term".** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) rewrites the Ethena treatment: it removes the maturity-decay documents, and the Pendle documents now only define when a 100% CRR applies. It also removes the neighbouring Ethena short-term/long-term clause (A.3.2.2.1.2.4.3). But it keeps "In the near term" (proposed A.3.2.2.1.1.1.2.1).

### Open follow-ups

None.

---

## Non-circulating positions: the rule covers every ALM Proxy, and the table lists two

**Evidence:** atlas text only; no new chain read.

### What the atlas says

Circulating USDS Supply · A.3.5.3.2.1.1 ([link](/atlas?id=1b21d050-e42d-4c93-925e-81f099d42028)) subtracts Non-Circulating Balances from total USDS and Dai. Item 3 of that list:

> 3. USDS and Dai held by an Agent in its ALM Proxy on any blockchain, or deployed by an Agent from its ALM Proxy into Peg Stability Modules, Basins, lending protocols, or liquidity pools;

The positions that actually count are Active Data (A.3.5.3.2.1.1.1.0.6.1), limited to the rule's categories (A.3.5.3.2.1.1.1, pointing to A.3.5.3.2.1.1), and the Core Council Risk Advisor publishes the supply and each balance at `financial.skyeco.com/usds/supply` (A.3.5.3.2.1.1.1).

### What we found

#### The table

The rule itself already makes every ALM Proxy balance non-circulating (A.3.5.3.2.1.1, item 3); the gap is that the Active Data table is an incomplete list of them.

Current Non-Circulating Balance Positions (A.3.5.3.2.1.1.1.0.6.1) lists SubProxies for:
- the Primes: Spark, Grove, Keel, Skybase, Obex, Pattern, Osero and Launch Agent 7;
- three Executor Agents.

Its ALM Proxy rows are only:

| Holder | Position | Network |
|---|---|---|
| Spark | ALM Proxy and positions deployed from it | Ethereum |
| Spark | ALM Proxy | Arbitrum |
| Spark | PSM3 reserves | Arbitrum, Base, Optimism |
| Osero | ALM Proxy and positions deployed from it | Ethereum |

- **Missing ALM Proxies.** There is no Grove, Keel, Obex or Pattern ALM Proxy row.
- **Missing Unichain PSM3.** There is no Spark Unichain PSM3 row, though the ASC calculation names "the PSM3 on Base, Arbitrum, Unichain, Optimism" (A.3.3.2.2.1.1.1); that list counts USDC, but it shows a Unichain PSM3 exists.
- **The pattern.** SubProxies are listed in full. ALM Proxies are the category the rule added (A.3.5.3.2.1.1), and the table only partly fills it.

### Proposed edit

See [write-up 12](stability-edits/12-non-circulating-positions.md).

### Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks why only the Spark and Osero ALM Proxies are listed, and notes the missing Unichain PSM3 row (A.3.5.3.2.1.1.1.0.6.1). It has no PR.
- **The two-row table was a scoping choice.** [private #868](https://github.com/soterlabs/next-gen-atlas-private/issues/868) (closed) asked how ALM Proxies count. Its fix created this rule and table, and listed only the Spark and Osero deployments the Core Council Risk Advisor tracked at the time (A.3.5.3.2.1.1.1.0.6.1).
- **New proxies without rows:** [public #407](https://github.com/sky-ecosystem/next-gen-atlas/pull/407) and [public #410](https://github.com/sky-ecosystem/next-gen-atlas/pull/410) (open) add Spark Savings ALM Proxies on Ethereum and X Layer, with no row here.

### Open follow-ups

None.

---

## Stale name: "Stars" in the srUSDS yield formula

**Evidence:** atlas text only; no chain read.

### What the atlas says

Monthly srUSDS yield formula · A.3.2.2.4.2.3.2 ([link](/atlas?id=cb9bb5b1-50a7-49d8-8ff6-27269061f87e)) uses "Total Interest Paid by Stars on ESRC Portion". The rest of the Scope says Prime Agent.

### What we found

The term is left over from before the rename to Prime Agents. No srUSDS deployment was found (see the risk capital paths entry), so the formula is not in use yet.

### Proposed edit

See [write-up 13](stability-edits/13-stars.md).

### Related work

- **Not tracked.** [public #280](https://github.com/sky-ecosystem/next-gen-atlas/pull/280) (merged) edited this document and left "Stars" in place. Drafted as issue F.

### Open follow-ups

None.
