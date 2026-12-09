# Atlas Stability Scope review

The following are issues found by Ansharo while reading each doc in the Stability Scope, as of commit `3258eea`. While AI was used to cross-check the findings and create the tables, they were of human origin.

This doc has two sections. The first, "Patterns across the Scope", shows general issues not limited to one doc or family of docs. The second covers about 20 issues, ranked by four levels of priority. Each issue affects between one and six docs. Tables list the issue summaries and link to a section for each that explains the issue in detail.

---

## Patterns across the Scope

1. **Open-ended temporal words.** "Near term", "temporarily", "future iteration", "being transitioned", "gradually" and "while … undergoes refinement" appear throughout. They carry no date, owner or exit test, and several are more than a year old (individual entries give ages from atlas history).
2. **Every scheduled Prime-level financial penalty in the Stability Scope is deferred or waived.** That covers Risk Capital (A.3.2.2.7.2.1.1.7), Minimum ASC (A.3.3.2.2.2), the DAB (A.3.3.2.3.2) and Peg Defense (A.3.3.2.4.3). What remains is discretionary:
   - exposure reductions for late data (A.3.2.2.5.2.3);
   - for capital breaches, which the exemption does not suspend: required token issuance (A.3.2.2.7.2.1.2), investment restrictions (A.3.2.2.7.2.1.3) and conservatorship (A.3.2.2.7.2.1.4).
3. **Tools the Scope calls for have no visible output** (A.3.3.2.2.2.1, A.3.3.2.4.1.1, A.3.7.1.6.1, A.3.2.2.7.2.1.1.7):
   - the ASC detection tool (A.3.3.2.2.2.1);
   - the Peg Defense alert tool (A.3.3.2.4.1.1);
   - the Genesis Capital automation (A.3.7.1.6.1);
   - the shadow Risk Capital penalty calculation (A.3.2.2.7.2.1.1.7).

   None is recorded as built, and the atlas has no place (Active Data, URL, operator) where it would be. A fuller list of these tools, with what covers each, can be found in the [monitoring tools table](https://app.notion.com/p/Tools-and-monitors-the-Atlas-requires-and-what-covers-them-431d79b5de388116ad82e8314802bdcb).
4. **Missing addresses.** Several mechanisms the Scope relies on are named only in prose and never located: keepers (A.3.7.1.4), alert tools (A.3.3.2.4.1.1), native rollup bridges (A.4.2.2). That makes them unverifiable from the atlas alone.
5. **Most of the loss waterfall runs at governance speed:**
   1. Prime capital, with penalties waived (A.3.2.2.7.2.1.1.7);
   2. the Sky Surplus Buffer (A.3.7.1.6);
   3. Genesis Capital, transferred by Executive Vote (A.3.7.1.6.1);
   4. SKY Backstop, disabled (A.3.6);
   5. USDS haircut (A.3.7.1.6.2).

   Layer 3 needs an Executive Vote with a 48-hour delay (A.3.7.1.6.1). With debt auctions disabled, layers 4 and 5 would most likely need votes as well (inference).
6. **Defects that a chain read does not show.** They sit in the formulas and the cross-references:
   - the smart-contract and administrative ratings are capped below the bands the methodology then defines (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1);
   - the document that sets the Base Rate has the Executor Agents consult the Risk Advisor, while the document that moves it has the operators follow the Risk Advisor's instructions (A.3.1.1.1, A.3.7.1.3.6);
   - the buffer that is supposed to be USDS is called a subset of a category defined as non-USDS (A.3.3.2.3.1, A.3.3.1.1);
   - vault parameters cite a document number that does not exist (A.3.7.1.1.1).

The board tracks the same patterns elsewhere in the atlas. #879 asks whether the Monthly Settlement Cycle automation tooling was ever delivered. The Stage 2 tooling exists: Soter Labs' open-source [settlement-cycle repo](https://github.com/soterlabs/settlement-cycle) and the settle.soterlabs.com dashboard ([forum](https://forum.skyeco.com/t/28037/1), A.2.4.1.2.2.2.3.1). Two demand-side primitives, Core Governance Rewards and the Chronicle Points accord, are not yet in the repo, and no post shows the Stage 3 update for on-chain Base Rate accrual (A.2.4.1.2.2.3.3.2). #784 flags the MKR to SKY Delayed Upgrade Penalty for having no ceiling, sunset or review trigger.

---

## Summary

Sixteen findings. Grouped by type and priority.

### Priority 1: the atlas describes a mechanism that does not exist or has stopped

These might present an opportunity to develop and maintain the missing monitoring mechanisms.

| Finding | Atlas | Entry |
|---|---|---|
| The SKY Backstop "will automatically generate and sell SKY", but debt auctions are disabled on-chain and wired to MKR; "temporarily limitless" since at least 2024; no one assesses it; the post-backstop clause distributes 24 billion SKY, about the original supply | A.3.6, A.3.6.1, A.3.6.1.1, A.3.7.1.6.2 | [SKY Backstop](#sky-backstop-automatic-on-paper-switched-off-on-chain-temporarily-limitless-since-at-least-2024) |
| Keepers "must … maintain sufficient funding", but of the named providers Gelato and Keep3r are deactivated and Chainlink's upkeep last ran around 2026-08-06; the jobs still run, and all three checked are called by one address the atlas doesn't name | A.3.7.1.4, A.3.7.1.4.1 | [Keepers](#keepers-still-running-but-on-one-unnamed-address-while-the-named-providers-have-dropped-away) |
| The Peg Defense Event watches LayerZero DEXes (by bridge-escrow balance, a proxy for where USDS trades, the LayerZero bridge carries under 1% of bridged USDS, sUSDS and DAI combined), its alert tool is not recorded as built, its penalties are deferred, and a bridge exploit could oblige Primes to buy unbacked USDS; at 6.25% of the ASC requirement every 6 hours, cumulative purchases equal the whole requirement in 4 days, and no maximum spend is stated | A.3.3.2.4.1, A.3.3.2.4.1.1, A.3.3.2.4.2, A.3.3.2.4.3 | [Peg Defense Event](#peg-defense-event-defined-over-layerzero-dexes-under-1-of-bridged-usds-susds-and-dai-no-public-alert-tool-penalties-deferred) |
| Risk Capital penalties are waived "while the Risk Framework undergoes refinement", with no end condition, and even the shadow calculation is conditional; exactly 103% is in neither breach band; extraordinary remedies go to an Executive Vote and the next document resolves every escalated matter by a Governance Poll. Pending PR #403 points Phase-In breaches at these penalties, which the waiver still covers | A.3.2.2.7.2.1.1.2, A.3.2.2.7.2.1.1.7, A.3.2.2.7.2.3 | [Risk Capital penalties](#risk-capital-penalties-are-switched-off-with-no-end-condition) |

### Priority 2: the rules conflict or leave a decision open

Following the text as written gives conflicting answers, or leaves open who decides. Neither finding depends on chain state.

| Finding | Atlas | Entry |
|---|---|---|
| Both risk ratings carry "a temporary cap" of 30, so High and Extreme cannot run, and nothing says when the cap ends. Effective Age is a 0–1 weight imported from a quantity in months, with no stated conversion. The medium-risk code freezes the rating; exposure at default differs between prose and code | A.3.2.2.1.2.2.1, A.3.2.2.1.2.4.2.2, A.3.2.2.1.2.3.4, A.3.2.2.1.1.1.1.5 | [Risk Capital formulas](#risk-capital-formulas-the-rating-cap-empties-the-top-bands-effective-age-mixes-units-and-the-reference-code-disagrees-with-the-prose) |
| The Core Executor Agents set the Base Rate "in consultation with" the Core Council Risk Advisor; the SP-BEAM operators, a Core GovOps multisig (Core GovOps operates within the Core Executor Agents, A.0.1.1.50), "must wholly adhere to instructions" from the Risk Advisor. Two decision rules for the same daily act, and nothing says who decides when they disagree | A.3.1.1.1, A.3.7.1.3.6, A.0.1.1.50 | [Base Rate authority](#base-rate-authority-consult-in-one-article-follow-instructions-in-the-other) |

### Priority 3: written as live or in progress, but not real

| Finding | Atlas | Entry |
|---|---|---|
| The Lite PSM (2.65B USDC, plus 0.78B of pre-minted DAI) "is being transitioned to Grove" with no status, owner or trigger, while Sky still holds sole control; the accord's 2025/2026 dates are lapsing | A.3.3.2.7.1.1, A.2.8.2.2.2.6 | [Lite PSM](#the-lite-psm-is-being-transitioned-to-grove-and-nothing-on-chain-has-moved) |
| srUSDS, the Senior Risk Capital routes and TEJRC are specified as working parts of the capital stack, with no status marker; off-atlas checks find no srUSDS or TEJRC deployment and no Senior Risk Capital in use, and the SRC auction's details are unspecified | A.3.2.1.2.2.1.1.3, A.3.2.1.2.2.2, A.3.2.2.4.2.1, A.3.2.2.4.3 | [Risk capital paths not in use](#risk-capital-paths-written-as-live-but-not-in-use-srusds-senior-risk-capital-and-tejrc) |
| Minimum ASC: no penalty, a detection tool whose existence cannot be verified, a Keel exemption broader than its stated reason, and an incentive capped at the minimum | A.3.3.2.2.2, A.3.3.2.2.2.1, A.3.3.2.2.3, A.3.3.2.2.4 | [Minimum ASC](#minimum-actively-stabilizing-collateral-no-penalty-an-unverifiable-detection-tool-an-untested-keel-exemption) |
| The Demand Absorption Buffer has no assigned monitor and no penalty; its definition contradicts itself: A.3.3.2.3.1 calls it a subset of ASC consisting of USDS, and A.3.3.1.1 defines ASC as non-USDS assets | A.3.3.1.1, A.3.3.2.3, A.3.3.2.3.1, A.3.3.2.3.2 | [Demand Absorption Buffer](#demand-absorption-buffer-a-requirement-with-no-monitor-and-no-penalty) |

### Priority 4: stale wording, housekeeping or hardening

| Finding | Atlas | Entry |
|---|---|---|
| Sky Core Vaults are frozen to new debt but still hold ~368M at 10–16%; no end state; types under the 20M threshold still listed; oracle dates expired; every vault type cites A.3.9 for the SP-BEAM, which does not exist; "20 million" has no unit; nothing links the offboarding procedure to the 20M rule | A.3.7.1.1, A.3.7.1.1.3.1, A.3.7.1.5.2.1, A.3.7.1.1.4, A.3.7.1.1.1 | [Sky Core Vaults](#sky-core-vaults-closed-to-new-debt-still-holding-368m-gradually-being-deprecated-with-no-end-state) |
| Phase-out can run from 125 million USDS, under the 150 million turbo-fill floor; the overlap is intended, and phase-out pauses below 125 million (A.3.7.1.6.6.2.1.1). A hardening point: if several agents were eligible and each one's Genesis Capital fell by the full amount, one month's phase-out could cross 125 million before the pause. Phase-out is an accounting write-down, not a transfer | A.3.7.1.6.6.2, A.3.5.3.2.2, A.2.3.1.2.3 | [Genesis phase-out and the floor](#genesis-phase-out-starts-under-the-turbo-fill-floor-and-one-month-of-it-can-overshoot-the-threshold) |
| Genesis Capital Backstop automation "must be developed", with no owner; Executive Votes (48h GSM delay) cover it today | A.3.7.1.6.1 | [Genesis Capital Backstop](#genesis-capital-backstop-automation-must-be-developed-no-owner-low-priority) |
| "Near term" in Perpetual Positions waits on a model with no owner, date or deliverable; the Ethena positions it names are closed at Spark; Grove never held USDe or sUSDe directly, and its ~50M of Pendle PT exposure through a broker is unverified | A.3.2.2.1.1.1.2.1 | ["Near term" / Ethena](#near-term-in-perpetual-positions-and-whether-the-ethena-positions-exist) |
| The non-circulating supply rule covers every Agent ALM Proxy on any chain; the table lists Spark and Osero only. It overstates circulating supply only if the omitted proxies hold USDS or Dai, which was not checked | A.3.5.3.2.1.1, A.3.5.3.2.1.1.1.0.6.1 | [Non-circulating positions](#non-circulating-positions-the-rule-covers-every-alm-proxy-and-the-table-lists-two) |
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

Each finding below has the same layout: an **Evidence** line naming what was checked, then *What the atlas says*, *What we found*, *Why it matters*, *Possible edit*, *Related work* and *Open follow-ups*. Related work lists matching items on the Redline backlog page, the Projects: Atlas board, and open or recent PRs and issues in the public atlas repository ("public #") and Soter Labs' private working repository ("private #"; bare numbers are its board issues), as read on 8 December 2026. If private PR #1282 merges, A.1 document numbers from A.1.4 on shift down by one.

A natural next step is to turn the Priority 1 to 3 rows into atlas edit proposals, each carrying the "possible edit" from its entry.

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

The rest of the Article (A.3.6) has the same shape: each section says what must exist and none of them says what does.

| Section | Atlas | Says | Specifies |
|---|---|---|---|
| Emission Rate | A.3.6.1 | a rate "must be defined" and "continuously assessed" | no rate, no assessor |
| Limitless | A.3.6.1.1 | "temporarily limitless" | no end date or condition |
| Maximum Level Of Emission | A.3.6.2 | a maximum per event "must be defined" and "continuously assessed" | no maximum, no assessor |
| Override Mechanism | A.3.6.3 | "This Section must specify research processes and principles" | none specified |
| Halt Mechanism | A.3.6.4 | the Protocol "must contain" a halt | no contract named |
| Mitigate Worst Case Scenario | A.3.6.5 | a USDS haircut settles remaining bad debt; "This Section must define elements and infrastructure" | none defined |
| Relation To Genesis Capital Backstop | A.3.6.6 | the Genesis Capital Backstop (A.3.7.1.6) goes first | the only operative rule |

- **One sizing rule sits outside the Article.** Post Backstop Settlement says "The SKY mint must be sized to cover the remaining loss" (A.3.7.1.6.2). That ties the mint to the loss, which fits "limitless", but sets no rate, maximum or assessor.
- **Age.**
  - A.3.6.1 traces to MIP101 §5.11.1 (2023-03-27), and was present at Atlas v2 genesis (2024-09-02).
  - "Temporarily limitless" was present at genesis too (history of A.3.6.1.1), so it has been temporary for at least 27 months.
  - Neither has been edited since.
- **Nobody is named.** A.3.6.1 and A.3.6.2 say the rate and maximum "must be continuously assessed" in the passive voice. No role is assigned (not the Core Council Risk Advisor, not Core GovOps, not a Facilitator), and there is no cadence and no output.

### What we found

#### Is it being assessed?

Not visibly, and there is little to assess, because the mechanism is switched off.

| Check (on-chain) | Value | Meaning |
|---|---|---|
| `MCD_VOW.sump` (debt-auction bid size) | 2²⁵⁶−1 | a debt auction can never start |
| `MCD_VOW.dump` (tokens per auction) | 0 | no tokens would be offered |
| `MCD_FLOP.gem` (token the auction mints) | MKR `0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2` | the auction is wired to MKR, not SKY |
| `SKY.wards(MCD_FLOP)` | 0 | the debt auction has no SKY mint right |
| `MCD_FLOP.kicks` | 0 | this auction contract has never run |
| `MCD_FLOP` admin | Sky Pause Proxy and `MCD_VOW` | only an Executive Vote can change it |

- The May 15, 2025 Executive Vote for MKR-to-SKY Upgrade Phase One disabled MKR debt ("flop") auctions ([vote.makerdao.com](https://vote.makerdao.com/executive/template-executive-vote-mkr-to-sky-upgrade-phase-one-adding-protego-to-the-chainlog-spark-proxy-spell-may-15-2025)). The values above are consistent with that and nothing has re-enabled them.
- **So "will automatically generate and sell SKY" (A.3.6) does not match the deployed system.**
  - There is no automatic path.
  - A recapitalization today would need an Executive Vote to deploy or re-wire a SKY-minting auction and set its size. That is the very situation "the preparation time required for an Executive Vote" is used elsewhere to justify emergency multisigs for (e.g. A.4.2.2.1.4).
- **"Temporarily limitless" is true only in a trivial sense.** There is no cap because there is no running mechanism, so the limit is whatever governance votes for in the moment.
- **No assessment found.**
  - No public document, forum post or code found assesses a SKY backstop emission rate or maximum. A GitHub code search for "SKY Backstop" finds only copies of the atlas.
  - The atlas records no assessor and no result.

#### The 24 billion SKY airdrop

Post Backstop Settlement · A.3.7.1.6.2 ([link](/atlas?id=1edfed11-0234-4d15-b52b-37d7493565cd)) ends:

> If losses still exceed what the SKY Backstop can absorb, Sky will adjust the USDS target price below $1 to the extent necessary to settle the remaining deficit; Sky will then distribute 24 billion SKY to USDS holders via an airdrop.

- **The figure has no stated basis.** No rationale is attached to 24 billion (A.3.7.1.6.2).
- **It matches the original supply, not today's.** The initial SKY supply "is derived from the total number of legacy MKR tokens as of the launch of Sky, multiplied by the conversion ratio of 24,000" (A.4.1.2.2.1). A million MKR at that ratio is 24 billion SKY, which is the order of the original supply. Supply has been burned down since (A.4.1.2.2.3), and the airdrop figure is not tied to what remains.
- **Its trigger is absorption, not emission.** The clause runs when losses exceed "what the SKY Backstop can absorb" (A.3.7.1.6.2). "Limitless" (A.3.6.1.1) is about emission, not about how much loss SKY sales can absorb in a falling market, so this branch is reachable, as is a halt (A.3.6.5).

### Why it matters

- **It is the last line of defence, and the order before it is now explicit.** The atlas orders it as:
  1. Prime capital;
  2. the Sky Surplus Buffer;
  3. the Genesis Capital Backstop (A.3.7.1.6, A.3.6.6);
  4. the SKY Backstop (A.3.6).

  Other entries show the layers above it are thinner than written: no Senior Risk Capital, Risk Capital penalties waived. That makes the last layer more likely to be reached, not less.
- **Token-supply promises lean on it.** "No new SKY tokens may be emitted except for (1) emissions required to recapitalize the protocol if it is at risk of insolvency (see A.3.6 - SKY Backstop) …" (A.4.1.2.2.2). Holders reading that would assume a defined, bounded backstop. Today the exception is unbounded and undefined.
- **"Limitless" idles one of the worst-case triggers.** A.3.6.5 has two: the backstop limit "is reached and not overridden", or the backstop "is halted during the event". The first cannot fire while the backstop is limitless (A.3.6.1.1); the second can (A.3.6.4).

### Possible edit

- update A.3.6 to describe the deployed state: debt auctions are disabled, and recapitalization requires an Executive Vote;
- or, if an automatic backstop is wanted, name the contract, the token (SKY, not MKR) and the parameters;
- assign the "continuously assessed" duty (A.3.6.1, A.3.6.2) to a named role (the Core Council Risk Advisor is the obvious one), with a cadence and a published result;
- replace "temporarily limitless" with either a maximum or an explicit, dated decision that none applies;
- fill or delete the placeholder sections (A.3.6.3 to A.3.6.5), so the Article only promises what exists;
- either derive the 24 billion from the supply rule (A.4.1.2.2.1) or delete the figure (A.3.7.1.6.2).

### Related work

- **Not tracked.** Nothing covers the disabled debt auctions, "temporarily limitless" or who assesses the backstop.
- **Adjacent, on the waterfall order:** [public #224](https://github.com/sky-ecosystem/next-gen-atlas/pull/224) (merged) put the Genesis Capital Backstop before the SKY Backstop. [public #227](https://github.com/sky-ecosystem/next-gen-atlas/pull/227) (merged) removed a 24 billion SKY distribution to Genesis Agents from A.3.7.1.6.2, and kept the 24 billion airdrop to USDS holders. [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) (draft) sets an explicit loss order in A.3.7.1.6 and rewrites A.3.7.1.6.2, keeping the SKY Backstop activation and the 24 billion airdrop (draft comment 4).

### Open follow-ups

- [ ] Find the Executive Vote text or spell code that set `sump`, and whether any later vote discussed a SKY-denominated replacement.
- [ ] At block 26,556,386, `vat.sin(MCD_VOW)` (780.1M) exceeds `vat.dai(MCD_VOW)` (735.0M) by about 45M. This may be timing: the Savings Rate accrues on-chain every block, while Prime Base Rate payments arrive monthly by Executive Vote under the Stage 2 Virtual Base Rate (A.2.4.1.2.2.2.1). Check across a settlement date before reading anything into it. [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) would count the Surplus Buffer in the loss order only to the extent it is positive.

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

- **No addresses.**
  - The atlas never names the dss-cron Sequencer contract, the jobs it runs, the Chainlink upkeep or the payment contracts (A.3.7.1.4, A.3.7.1.4.1, A.3.7.1.4.2).
  - Nobody is assigned to check that keepers "operate continuously and reliably" or are funded (A.3.7.1.4).
  - TechOps has no payment stream listed.

### What we found

#### Where to find them (Sky chainlog, not atlas)

| What | Address |
|---|---|
| dss-cron Sequencer (`CRON_SEQUENCER`) | `0x238b4E35dAed6100C6162fAE4510261f88996EC9` |
| Networks registered in it | `SKY`, `CHAINLINK` (on-chain `networkAt`) |
| Jobs (9) | `CRON_AUTOLINE_JOB`, `CRON_LERP_JOB`, `CRON_REWARDS_DIST_JOB`, `CRON_CLIPPER_MOM_JOB`, `CRON_ORACLE_JOB`, `CRON_D3M_JOB`, `CRON_LITE_PSM_JOB`, `CRON_FLAP_JOB`, `CRON_STARGUARD_JOB` |
| Chainlink payment adapter (stream recipient) | `0xfb5e1d841bda584af789bdfabe3c6419140ec065` |
| Chainlink top-up contract (adapter's treasury) | `0xbe1ce564574377acb17c2b7628e4f6dd38067a55` |
| Chainlink Automation registry / upkeep target | `0x6593c7de001fc8542bb1703532ee1e5aa0d458fd` / `0x2f9bc66c4d503fae9850502605ca8eaf9bb028a5` |

The top-up contract's `linkToken()` is LINK and its `keeperRegistry()` is the registry above. That is how the stream is identified as Chainlink's.

#### The payment stream

Chainlink's three-year stream (A.3.7.1.4.1) ended on 2026-05-23, drawn in full, with no replacement. That is tracked in [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154), and the on-chain detail is in draft comment 3.

#### Are they running?

- **The jobs are.** According to Blockscout, the last 50 calls to each of three jobs all came from one address, `0x39C9fb0257C054609DE6ea4f68391f072B860de3`:
  - [`CRON_AUTOLINE_JOB`](https://eth.blockscout.com/address/0x67AD4000e73579B9725eE3A149F85C4Af0A61361?tab=txs) (debt ceilings): 16 September to 9 December 2026;
  - [`CRON_LITE_PSM_JOB`](https://eth.blockscout.com/address/0x0C86162ba3E507592fC8282b07cF18c7F902C401?tab=txs) (Lite PSM buffer): 20 November to 5 December 2026;
  - [`CRON_ORACLE_JOB`](https://eth.blockscout.com/address/0xe717Ec34b2707fc8c226b34be5eae8482d06ED03?tab=txs) (price feeds): 17 October to 4 December 2026.
  - Whose address that is is not established on-chain here. The atlas gives TechOps the `SKY` lane (A.3.7.1.4.2), so it is likely TechOps.
  - The atlas lists no addresses that would confirm it (A.3.7.1.4.2).
- **Chainlink appears not to be.** The upkeep reads:
  - balance 2,723.9 LINK, not paused;
  - 19,613 LINK spent in total;
  - last performed at block 25,690,080, about 120 days ago (around 2026-08-06).

  So Chainlink kept working for about ten weeks after its stream ended, on its remaining LINK, then stopped performing on this registry with LINK still in it. #154 records a planned move from Chainlink Automation to the Chainlink Runtime Environment, which may explain it; a change in the sequencer, or the `SKY` lane winning every window, would look the same from here.
- **The named providers have dropped away.** Gelato and Keep3r were deactivated in May 2026 (public #217), Chainlink's stream ended and its upkeep is idle, and TechOps Services' own status is in question (#1131). The keeper function itself is live.
- **So, in practice, one keeper.** The three jobs checked have a single caller; the other six were not checked. Sky's scheduled protocol upkeep runs on one address, probably TechOps' `SKY` lane (A.3.7.1.4.2), which the atlas does not name. The Article asks that keepers "operate continuously and reliably" and does not require redundancy (A.3.7.1.4); a minimum number of independent networks is a proposal (see Possible edit), not a gap in the text.

### Why it matters

The nine jobs maintain debt ceilings (autoline), oracles, D3M and Lite PSM buffers, rewards distribution, the flapper, and the Clipper and Starguard emergency paths. A stale oracle or an un-poked emergency path during a stress event is a stability failure. The atlas puts the funding duty on the keepers themselves ("They must also maintain sufficient funding", A.3.7.1.4), names no funder, and the only payment stream it records ended six months ago (A.3.7.1.4.1).

### Possible edit

- list the sequencer, each job, each network's keeper or upkeep address and each payment stream as Active Data, so they can be checked;
- record TechOps' funding source, or that it has none;
- assign someone to monitor keeper liveness and funding, with a minimum of two independent networks.

### Related work

- **TechOps Services** (soterlabs/next-gen-atlas-private#1131, Backlog): asks whether TechOps Services still exists, as it is reported to have merged with the Sky Frontier Foundation. It counts 15 atlas references, 4 of them on the emergency path.
- **Emergency Response Overhaul** (Projects: Atlas, Formulating): covers who replaces TechOps Services on the emergency path.
- **The stream:** [private #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154) (open) covers the Chainlink stream's expiry and the move to the Chainlink Runtime Environment, deferred since July. It does not cover the quiet upkeep, the single caller or the missing addresses.
- **The other 2023 networks:** [public #217](https://github.com/sky-ecosystem/next-gen-atlas/pull/217) (merged) removed the deactivated Gelato and Keep3r networks, which are probably vest awards 30 and 31.
- **The gap:** nothing covers the upkeep or the single job caller. Since TechOps runs the `SKY` lane (A.3.7.1.4.2), the answer to #1131 also decides who runs the keeper lane.

### Open follow-ups

- [ ] Confirm whether the Chainlink upkeep migrated to a newer registry, or genuinely stopped, and whether any vote discussed renewing it.
- [ ] Identify `0x39C9fb02…0de3` and check the remaining six jobs for the same single-caller pattern.

---

## Peg Defense Event: defined over LayerZero DEXes (under 1% of bridged USDS, sUSDS and DAI), no public alert tool, penalties deferred

**Evidence:** atlas text and history; on-chain balances at Ethereum block 26,556,033; GitHub, web and press search.

### What the atlas says

Peg Defense Event Definition · A.3.3.2.4.1 ([link](/atlas?id=cc9b27bc-7c4e-46fd-a57c-d857875079dd)) :

> A Peg Defense Event is a situation where the average price of USDS on DEXes that are connected via LayerZero falls below 0.999 USD per USDS.

Peg Defense Obligations · A.3.3.2.4.2 ([link](/atlas?id=816e01d2-76a7-45ea-a770-22e4d3bc1247)) :

> In a Peg Defense Event, all Prime Agents must immediately begin to buy USDS at a rate of at least 6.25% of their Actively Stabilizing Collateral requirement every six (6) hours. […]

**The purchase duty has no stated maximum:**
- **It lasts as long as the event.** Primes must keep "sufficient capacity to satisfy this obligation for the duration of the Peg Defense Event" (A.3.3.2.4.2). The event is the situation where the average price "falls below 0.999" (A.3.3.2.4.1), so the duty ends when the price recovers. Nothing caps the cumulative spend before then.
- **Cumulative purchases reach the whole requirement in four days.** 6.25% every six hours is 25% of the requirement per day, and 100% in four days. The rule then continues at the same rate for as long as the event lasts (A.3.3.2.4.2).
- **Funding routes are named, but not sized.** Purchases may be funded by "(1) selling other types of collateral for USDS, or (2) by using USDS, or generating new USDS via the Allocation System, that is then used as collateral to borrow other types of assets" (A.3.3.2.4.2.1). Nothing says what happens if those routes run out.
- **The amount owed shrinks only as the requirement shrinks.** The requirement is "measured as of the start of each period" (A.3.3.2.4.2). It is 5% of the Collateral Portfolio (A.3.3.2.2), which excludes capital held in USDS (A.3.3.1.3.1), so selling collateral for USDS lowers the next period's requirement somewhat. The duty is still a fixed share of the requirement, not of the capacity that remains.

- **Age.** The definition predates the atlas's git history (first seen between 2024-09-02 and 2025-05-28, history of A.3.3.2.4.1) and has not changed since.
  - That is before any LayerZero bridge existed: the Solana SkyLink Bridge was deployed in November 2025 (A.4.2.2.2.2), the Avalanche one in April 2026 (A.4.2.2.3.2).
  - So, by the atlas's own deployment dates, no SkyLink LayerZero bridge existed when the definition was written.
- **Penalties for not defending the peg** are a placeholder, "a future iteration" (A.3.3.2.4.3).
- **The alert tool** that computes the average is "will develop" (A.3.3.2.4.1.1), with no date and no published status. It is the same pattern as the ASC tool below.
- **Keel's exemption is silent on peg defense.** Keel's exemption from the Minimum ASC requirement (A.3.3.2.2.3) does not say whether its peg-defense duty, which is a share of that requirement, is zero as well. The exemption names the minimum-ASC requirement only.

### What we found

#### Is Sky using LayerZero exclusively? No, and LayerZero is the small part

The atlas's SkyLink Bridges section covers only LayerZero bridges: "the LayerZero-based SkyLink bridges deployed by the Sky Ecosystem" (A.4.2.2).

| Bridge | Atlas | Technology |
|---|---|---|
| Solana SkyLink | A.4.2.2.2 | LayerZero OFT; token bridge validators LayerZero + Nethermind, 2/2 (A.4.2.2.2.3.3.1.1, A.4.2.2.2.3.3.1.2); 5M USDS/day, net accounting (A.4.2.2.2.3.2.1, A.4.2.2.2.3.2.2) |
| Avalanche SkyLink | A.4.2.2.3 | LayerZero; USDS rate limit 0/day (A.4.2.2.3.3.2.2) |
| Plasma SkyLink | A.4.2.2.4 | LayerZero; not deployed (A.4.2.2.4.2) |

The general definition of Skylink is broader, "connecting USDS, SKY and other Sky Ecosystem tokens from the Ethereum Mainnet to other chains and L2 protocols" (A.0.1.1.33).

But the chainlog's other bridges are the native rollup token bridges (Arbitrum, Base, Optimism, Unichain). The Protocol Scope's SkyLink article does not document them. They appear in the atlas only as placeholders in the Spark artifact ("Bridge USDS / sUSDS Using OP Token Bridge … will be specified in a future iteration", A.6.1.1.1.2.6.1.2.2.1.2.1.2.5.2).

**What is locked on Ethereum behind each bridge** (chainlog addresses, on-chain read; amounts rounded):

| Bridge (chainlog key) | USDS | sUSDS | DAI |
|---|---:|---:|---:|
| `ARBITRUM_ESCROW` (native) | 0.47M | 427.0M | 14.8M |
| `BASE_ESCROW` (native) | 4.1M | 10.8M | 0 |
| `OPTIMISM_ESCROW` (native) | ~0 | 4.3M | 13.5M |
| `UNICHAIN_ESCROW` (native) | ~0 | 0.15M | 0 |
| `STARKNET_ESCROW` (native, legacy DAI) | 0 | 0 | 0.37M |
| `USDS_OFT` (LayerZero, Solana + Avalanche) | 3.75M | n/a | n/a |
| `SUSDS_OFT` (LayerZero) | n/a | 0 | n/a |

LayerZero carries about 3.75M of roughly 480M bridged USDS/sUSDS/DAI, under 1%. The native bridges carry the other ~99%, about 90% of all bridged value as sUSDS on Arbitrum. Counting USDS alone (about 8.3M bridged), LayerZero's share is about 45%; the native bridges' weight comes from sUSDS and DAI.

These are bridge-escrow balances. They are a proxy for where bridged USDS can trade, not a measure of the DEX venues the definition averages over; DEX liquidity per chain was not measured (open follow-ups).

#### What the definition includes and excludes

- **Excludes** USDS DEX liquidity on Arbitrum, Base, Optimism and Unichain. A depeg there, including one caused by a native-bridge failure, does not count (A.3.3.2.4.1).
- **Ethereum Mainnet is ambiguous.** It is the hub of the LayerZero adapter, so its DEXes could count as "connected via LayerZero", but the text does not say so. That is where most USDS DEX liquidity is, so this ambiguity decides whether the definition works at all.
- **"Average price" is undefined.** It does not say whether the average is weighted by volume or liquidity, which DEXes count, or over what window (A.3.3.2.4.1). An unweighted average lets a thin pool move it.

#### What happens if LayerZero fails

- **Outage or freeze.**
  - Either freezer multisig can halt the Solana bridge: Ethereum 2/5 (A.4.2.2.1.2) or Solana 2/4 (A.4.2.2.2.3.1.1.2).
  - Once frozen, Solana USDS is cut off from Ethereum redemption, and it is unclear whether Solana DEXes are still "connected via LayerZero".
  - The definition's scope becomes ambiguous exactly when it is needed.
- **Exploit (forged message mints unbacked USDS on Solana).**
  - Unbacked USDS sold on Solana DEXes pushes the LayerZero-DEX average under 0.999. That is a Peg Defense Event (A.3.3.2.4.1).
  - Every Prime would then be obliged to buy USDS at 6.25% of its ASC requirement every six hours (A.3.3.2.4.2), which means buying the unbacked tokens.
  - The atlas has no carve-out for a bridge exploit, and nothing says a frozen bridge's tokens stop counting.
  - Exposure is bounded by the 5M/day net rate limit (A.4.2.2.2.3.2.1, A.4.2.2.2.3.2.2) and the 2/2 validator quorum (A.4.2.2.2.3.3.1.2).
- **Native-bridge failure (the larger risk by value).** A failure on Arbitrum, where ~427M sUSDS sits, could depeg USDS there and trigger nothing, because those DEXes are outside the definition (A.3.3.2.4.1).
- **In practice the trigger has no teeth either way.** Penalties are unwritten (A.3.3.2.4.3) and the alert tool's status is unknown (A.3.3.2.4.1.1).

#### Where is the alert tool?

Peg Defense Event Alert Tool · A.3.3.2.4.1.1 ([link](/atlas?id=f2c381b3-96db-4f04-9817-6b69cdca8622)) :

> The Core Council Risk Advisor, in consultation with Core GovOps, will develop a tool that calculates the average price of USDS on DEXes that are connected via LayerZero in real time. This tool must be made available to all Prime Agents and functionality must be developed that notifies Sky and Prime Agents in real time when a Peg Defense Event has been triggered.

- **Who.** The Core Council Risk Advisor is BA Labs (A.1.8.1.1.2). The clause named BA Labs directly until 2025-10-23, when the name was swapped for the role. The duty itself never changed.
- **How old.** It predates the git history (before 2025-05-28) and was edited four times in 2025 (history of A.3.3.2.4.1.1):

  | Date | Change |
  |---|---|
  | 2025-08-15 | "Star Agents" → "Prime Agents" |
  | 2025-09-19 | "Stability Facilitators" → "Core GovOps" |
  | 2025-10-02 | "the" dropped |
  | 2025-10-23 | "BA Labs" → "The Core Council Risk Advisor" |

  - Every edit was a rename. None set a date, said whether the tool exists, or revisited "connected via LayerZero".
- **Unlike the ASC tool, this one is meant to be shared.** It "must be made available to all Prime Agents" and must notify "Sky and Prime Agents" (A.3.3.2.4.1.1). But no location is given: no URL, no Active Data entry, no named operator for the notifications.
- **Nothing public found.**
  - The atlas has no document recording the tool as built.
  - A GitHub code search for "Peg Defense Event" finds only the atlas itself, Sky's archived design notes (`sky-ecosystem/laniakea-docs`, under `inactive/`, which repeat the LayerZero-DEX definition) and third-party copies.
  - A web search found no tool or dashboard of that name.
  - The Sky forum has no post about an alert tool. The Atlas edit text says "each Prime Agent must monitor and maintain sufficient capacity during a Peg Defense Event" ([forum](https://forum.skyeco.com/t/28028/1), A.3.3.2.4.2), so monitoring is each Prime's own duty. No Peg Defense Event declaration appears on the forum either, and BA Labs' monthly reviews for August to November 2026 do not mention one.
- **The July 2026 edit went around it.** Poll "Atlas edit weekly cycle proposal" (2026-07-06), merged as atlas PR #273, rewrote the obligation text (A.3.3.2.4.2) to add the six-hour periods and "Each Prime Agent is responsible for monitoring its Actively Stabilizing Collateral requirement and maintaining sufficient capacity". It did not touch the definition, the alert tool or the penalties. So Primes must monitor their own capacity, while the shared event alert remains "will develop" (A.3.3.2.4.1.1).
- **A real stress test has already happened.**
  - Press reports (web search snippets; the articles themselves could not be fetched from this environment) describe more than $2 billion of USDS converted through the PSM around 2026-11-19, with the peg held at the PSM.
  - Whether USDS on any DEX traded below 0.999 then is unverified here: that needs archive price data.
  - Either way, no public Peg Defense Event alert or Prime peg-defense purchase was reported. A shared real-time alert would be the record that answers this, and none was found.

#### Penalties are also "a future iteration"

Penalties For Failure To Satisfy Peg Defense Obligations · A.3.3.2.4.3 ([link](/atlas?id=438697e3-7c67-4fc4-b174-df4d2fee176f)) :

> Penalties for failing to fulfill the Peg Defense Obligations will be specified in a future iteration of the Asset Liability Management framework.

- **Age.** Present before 2025-05-28 and last edited 2025-10-31 (history of A.3.3.2.4.3), the same day the ASC tool and the Keel exemption were added. The deferral has been in place for at least 18 months.
- **It is now a set.** With this clause, all three Prime duties in the Asset Liability Management implementation (A.3.3.2) have their penalties deferred or waived:
  - Minimum ASC (A.3.3.2.2.2);
  - Demand Absorption Buffer (A.3.3.2.3.2);
  - Peg Defense Obligations (A.3.3.2.4.3).
- **This is the one that matters in a crisis.**
  - The ASC and DAB rules govern what Primes hold in normal times. Peg Defense is the only rule that makes a Prime *act* during a depeg, and the 6.25%-per-six-hours purchase is costly exactly when it applies (A.3.3.2.4.2).
  - With no penalty, a Prime that judges the purchase unprofitable faces no stated consequence.
  - With no public alert either (A.3.3.2.4.1.1), nobody outside could easily show that a Prime should have bought.
- **Order matters.** A penalty needs an agreed trigger. Until the alert tool exists and its venue set is fixed (section 3), there is nothing objective to penalise against. So the tool is the prerequisite, and its absence is the real blocker.

### Why it matters

The definition looks written for a planned world where every SkyLink bridge would be LayerZero. It was never updated when the native rollup bridges ended up carrying almost everything. As written, it watches only venues reached by a bridge whose escrow holds under 1% of bridged value (about 45% of bridged USDS alone; escrow balances are a proxy, not a DEX measure), is unclear about Ethereum Mainnet, and could oblige Primes to buy tokens minted by a bridge exploit. The tool that would detect it and the penalty that would enforce it are both still "future" (A.3.3.2.4.1.1, A.3.3.2.4.3). At the stated rate, cumulative purchases equal the whole ASC requirement after four days, with no maximum spend (A.3.3.2.4.2).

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

- **Avalanche USDS limit** (#760, Backlog): the flat "0 USDS per day" for the Avalanche SkyLink Bridge (A.4.2.2.3.3.2.2) is incomplete. The OFT adapter has separate inbound and outbound limits, and only the outbound one was zeroed. The bridge table in this entry quotes that statement, so read its Avalanche row with #760 in mind.
- **Avalanche sUSDS limit** (#761, Backlog): A.4.2.2.3.3.2.3 says sUSDS has no rate limit, which on the contract means sUSDS cannot be bridged at all.
- **Adjacent:** [private #400](https://github.com/soterlabs/next-gen-atlas-private/issues/400) (closed) led to the July 2026 rewrite of how the obligation is calculated (A.3.3.2.4.2). It did not cover the LayerZero scope, the alert tool, the penalties or a spending cap.
- **The gap:** nothing covers the LayerZero scope, the alert tool or the purchase duty.

### Open follow-ups

- [ ] Measure USDS DEX liquidity per chain (Ethereum, Solana, Base, Arbitrum, Optimism, Unichain) to show which venues the definition actually watches.
- [ ] Check whether the native rollup bridges have freezer or rate-limit arrangements anywhere in the atlas.
- [ ] Ask BA Labs (forum) whether the Peg Defense alert tool exists and which venues it averages. The forum shows no Peg Defense Event declared during the November 2026 outflows.
- [ ] Pull USDS DEX prices for 2026-11-18 to 2026-11-22 from an archive source to see whether a Peg Defense Event occurred.

---

## Risk Capital penalties are switched off with no end condition

**Evidence:** atlas text and history; the October 2026 settlement workbook (Soter Labs, not atlas).

### What the atlas says

> Short-Term Exemption · A.3.2.2.7.2.1.1.7 ([link](/atlas?id=829e886b-0d00-488a-bb27-27f12dae9b3b)) :
>
> While the Risk Framework undergoes refinement, penalties for any Prime Agent breaches of Required Risk Capital will be calculated by Core GovOps once the infrastructure is in place to do so. This calculation serves the purposes of system monitoring, data gathering, and framework calibration. However, throughout this interim phase, such calculated penalties will not be formally assessed against Prime Agents, and consequently, Prime Agents will not be required to make payment for these penalties. Notwithstanding this temporary exemption from penalty payment, Prime Agents are expected to maintain a Encumbrance Ratio of less than or equal to 90%. See [A.3.2.2.7.2.1.1.1 - Encumbrance Ratio](5435f680-aaaa-461a-bcae-4056bb8964d9).

- **No end condition.** It lasts "while the Risk Framework undergoes refinement" (A.3.2.2.7.2.1.1.7) — no date, no owner, no test for when refinement is done. A framework is always being refined, so as written it never ends on its own.
- **Age.** In the atlas since 2025-06-07, last edited 2025-11-07 (history of A.3.2.2.7.2.1.1.7): "short-term" has lasted about 18 months.
- **Even the shadow calculation is conditional.** Core GovOps calculates penalties only "once the infrastructure is in place to do so" (A.3.2.2.7.2.1.1.7), and nothing says whether it is. No published penalty ledger was found; the October 2026 settlement (MSC #14, Soter workbook — not atlas) has no penalty line.
- **What is suspended is fully built.** Breach severity, length, separate Low and High Severity penalty schedules, and collection from the Prime's SubProxy by Sky Governance are all specified (A.3.2.2.7.2.1.1.2 to A.3.2.2.7.2.1.1.6).

Two defects in that "fully built" machinery are independent of the waiver. They matter on the day the waiver ends.
- **Exactly 103% is in neither band.** A Low Severity Breach is an Encumbrance Ratio "greater than or equal to 100% but less than 103%" (A.3.2.2.7.2.1.1.2.1). A High Severity Breach is "greater than 103%" (A.3.2.2.7.2.1.1.2.2). A ratio of exactly 103% is neither, so it has no schedule.
- **The extraordinary remedies and the resolution step name different votes.**
  - Conservatorship and Executor Accord termination "must always be escalated to a Sky Governance Executive Vote" (A.3.2.2.7.2.3.1).
  - The next document says that once a matter has been escalated, "Sky Governance then acts through a Governance Poll" (A.3.2.2.7.2.3.2).
  - Ordinary disagreements over penalties are only "may be escalated", not a mandatory Executive Vote. The clash is the two remedies that must go to an Executive Vote and are then resolved by a poll (A.3.2.2.7.2.3.1, A.3.2.2.7.2.3.2).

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

So Prime-level monetary penalties inside the Stability Scope are waived or unwritten (table above). Outside it some penalties are live, for example a Prime Spell Security Incident (A.1.10.2.3.2.2.1.3.4) and the Token Launch Penalty (A.2.8.2.2.2.7.1.2).

#### Other parts of the atlas read as if penalties apply

- The Monthly Settlement Cycle lists "the calculation and application of retroactive penalties" as step 6 of every cycle (A.2.4.1.1).
- TRC Report validation ends in "Finalized Determination Of TRC Position And Penalties", where undetected shortfalls are "assessed and applied retroactively" (A.2.2.10.1.1.3.2.1.3.3).
- None of these points to the exemption. A reader of the Support Scope alone would conclude penalties are in force.
- Open question: may breaches during the exemption be charged retroactively once it ends? A.2.2.10.1.1.3.2.1.3.3 allows retroactive assessment; A.3.2.2.7.2.1.1.7 says interim penalties "will not be formally assessed". The atlas does not reconcile the two.

### Why it matters

- Once a real breach happens, turning penalties on becomes a decision about one named Prime, so it is much harder to make neutrally.
- Prime capital stacks are junior-only (see the risk capital paths entry), so the loss layer the penalties protect is thinner than the framework assumes.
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
- **The pending proposal adds an exception the waiver may cancel.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (SL#1105, approved and in the 2026-12-07 proposal) adds to A.3.2.2.6.2.2 that breaches caused by the start of a CRR Phase-In phase "are subject to the penalties specified in A.3.2.2.7.2 - Penalty Mechanisms". That is an explicit exception to the near-term no-penalty rule, not a contradiction. But A.3.2.2.7.2 includes the Short-Term Exemption (A.3.2.2.7.2.1.1.7), unchanged, so a Phase-In breach's financial penalty would be calculated and not paid, like any other. Whether the exception was meant to make Phase-In penalties payable is not stated.
- **Adjacent:** #404 (open question) on financial penalties for process exceptions.

### Open follow-ups

- [ ] Find out whether Core GovOps has the infrastructure in place and publishes shadow penalties anywhere (forum MSC posts).
- [ ] Check whether any Prime has run above the 90% Encumbrance Ratio.

---

## Risk Capital formulas: the rating cap empties the top bands, Effective Age mixes units, and the reference code disagrees with the prose

**Evidence:** atlas text only; no chain read.

### What the atlas says

The Instance RRC methodology (A.3.2.2.1) sets each Prime's capital requirement in three parts: financial (A.3.2.2.1.1), smart contract (A.3.2.2.1.2) and administrative (A.3.2.2.1.3). Each part is given as prose formulas, and two have Python reference implementations (A.3.2.2.1.1.1.1.5, A.3.2.2.1.2.3.4). The findings below are places where the prose cannot run as written or disagrees with its own reference code; each quotes the formula it concerns.

### What we found

#### Effective Age is a weight, and it is measured in months

Legal Recourse Assets blend two exposures (A.3.2.2.1.2.4.2.2):

```
Exposure = Equivalent Loss * Effective Age + Raw Exposure * (1 - Effective Age)
```

- **This only works as a 0–1 weight.** Any Effective Age above 1 makes the raw-exposure term negative.
- **The imported quantity is defined in months.** It comes from A.3.2.2.1.2.2.4.3, where Effective Age is CA × ln(1 + gmTVL / TVLthreshold), and contract age CA "is the average age, in months" (A.3.2.2.1.2.2.4.3.1). The Lindy maximum next to that definition is 60 months.
- **The cap is in years, and the conversion is unstated.** The Legal Recourse Asset document says the imported age "cannot exceed one (1) year" (A.3.2.2.1.2.4.2.2.2). Read in years, that makes it the 0–1 weight the formula needs, but nothing says to convert the month-based value.
- **Left in months, the weight exceeds 1.** For example, a 3-month-old contract with TVL equal to the threshold gives 3 × ln 2 ≈ 2.08, and the complement goes negative. At a tenth of the threshold it would be 3 × ln 1.1 ≈ 0.29.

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
- **A root backdoor lands in Medium.** It has a starting administrative rating of 100 (A.3.2.2.1.3.1.2.3). After the cap (A.3.2.2.1.3.1.1) it is at most 30, since ARR = min(CAP, SR × DF × LAF) (A.3.2.2.1.3.1).
- **The cut-off also hides a jump.**
  - The medium-risk blend is `(1 − α) × f1 + 0.15 × α × f2` (A.3.2.2.1.2.3.4). At a rating of 50 it is 0.15 times the high-risk result.
  - The high-risk branch just above 50 drops the 0.15. That is a jump of about 6.7 times, and it is what the prose specifies.
  - The cap at 30 (A.3.2.2.1.2.2.1) means a rating of 50 cannot occur, so the jump cannot occur either.
- **The dead branches and the jump are one problem:** the top of the scale is specified and then cut off.
- **An interim state, not a contradiction.** Because the cap is "temporary" (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1), the unreachable bands read as waiting for the cap to lift. The defect is that nothing says when or on what condition it lifts, so the specified bands cannot run in the meantime.

#### The reference code freezes the rating, and defines exposure differently

- **The code fixes the rating that the prose varies.**
  - In the prose, thresholds are functions of the actual rating: `x_start(r) = i × (r_i − r)` (A.3.2.2.1.2.3.3.1.5.1).
  - In the medium branch, the reference code calls `f1_thresholds_low_risk(25)` and `f2_thresholds_high_risk(50)` (A.3.2.2.1.2.3.4).
  - At a rating of 30, which is inside the cap, the prose F1 start is 0.01 × (50 − 30) = 0.20. The code uses 0.01 × (50 − 25) = 0.25.
- **Exposure at default differs.** The prose defines it as "the total amount of funds from the Allocation System that have been deployed into the decentralized lending protocol" (A.3.2.2.1.1.1.1.1.5.2). The code grosses each debt up by `exp((0.04 + borrow APY) × 1 year)` (A.3.2.2.1.1.1.1.5).
- **One smaller mismatch.** The prose distance-to-default subtracts the debt's own yield r_s as well as its interest. The code subtracts borrow APY and does not subtract a yield on the debt.

### Why it matters

These formulas are the atlas's definition of how much capital a Prime needs (A.3.2.2.1). Two things soften their effect today:
- penalties for falling short are waived (A.3.2.2.7.2.1.1.7);
- a temporary dashboard, which a delegate reviewer could not read, can replace the atlas figures for listed instances (A.3.2.2.1.4).

Neither removes the text. If either ends, the formulas apply as written, including rating bands that cannot be reached while the temporary cap stands (A.3.2.2.1.2.2.1).

### Possible edit

- state Effective Age for Legal Recourse Assets as a fraction from 0 to 1, and show the conversion from the month-based definition;
- give the temporary cap (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1) an exit condition, or delete the High and Extreme branches until a rating can reach them, and until then say that a root backdoor is capped at 30;
- make the reference code take the actual rating in the medium branch;
- make exposure at default the amount deployed, or change the prose if the gross-up is the intended definition.

### Related work

[sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) (SL#1105, approved and in the 2026-12-07 proposal) replaces the lending-market Instance Financial RRC method with BA Labs' CORE model. If it passes:
- **To re-check:** the exposure-at-default point, because the lending reference implementation (A.3.2.2.1.1.1.1.5) is rewritten.
- **Unchanged** (draft issue C): the rating cap and bands (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1), the frozen rating in the smart-contract reference code (A.3.2.2.1.2.3.4), and Effective Age, which is only renumbered (A.3.2.2.1.2.4.2.2.2 becomes A.3.2.2.1.2.4.1.2.2).
- **Not binding for now:** while the Phase-In Plan is in force, its CRR replaces any CRR under A.3.2.2.1, "whether that CRR is higher or lower", except where a 100% CRR is required (proposed A.3.2.2.1.4.1). The formulas that remain stop binding for listed allocations until Phase 7, which is based on the CORE CRR (proposed A.3.2.2.1.4.8).

### Open follow-ups

- [ ] Run both reference implementations on a sample position, with the prose and code variants, to show the size of each difference.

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

| What | Atlas | Says |
|---|---|---|
| Operator signers | A.3.7.1.3.5.1.3 | the operator multisig's signers are three addresses controlled by Core GovOps |
| Update Process | A.3.7.1.3.6 ([link](/atlas?id=823aa477-5400-40e5-881f-acb9cf724c21)) | the operators' use of the module "must wholly adhere to instructions provided by the Core Council Risk Advisor" |
| Request By Core Council Risk Advisor | A.3.7.1.3.6.1 | any request to change a rate set by the module is posted to the Sky Forum by the Core Council Risk Advisor |
| Operator Execution | A.3.7.1.3.6.2 | once posted, the operators execute it |

- **The same actors, by definition.** "Core Council GovOps ("Core GovOps") actors are GovOps actors that operate within Core Executor Agents" (A.0.1.1.50). So the operator multisig sits inside the Core Executor Agents, and A.3.1.1.3, which has the contracts let the Executor Agents use the module, is consistent with the operator section.
- **The module's bounds** are also the Executor Agents': "All Stability Parameter Bounded External Access Module parameters can be modified by the Core Executor Agents, in consultation with the Core Council Risk Advisor" (A.3.7.1.3.4).
- **What differs is the decision rule.** A.3.1.1.1 has the Executor Agents set the Base Rate "in consultation with" the Risk Advisor, so the Executor Agents decide. A.3.7.1.3.6 has the operators "wholly adhere to instructions provided by" the Risk Advisor, so the Risk Advisor decides. SP-BEAM sets the Sky Savings Rate, which equals the Base Rate minus the Distribution Reward Fee and the Sky Spread (A.3.1.2.2.1), so both rules govern the same daily act.

### Why it matters

- **Nothing says who decides when they disagree.** If the Executor Agents, having consulted, want one rate and the Risk Advisor instructs another, A.3.1.1.1 says the Executor Agents set it and A.3.7.1.3.6 says the operators follow the Risk Advisor.
- **This is the scope's main daily act.** The Base Rate "should" be modified daily (A.3.1.1.1.1), so the question is live every day, not only in a dispute.

The Lite PSM guideline those actors are told to follow is covered in the Lite PSM entry. This entry is only about who decides.

### Possible edit

pick one decision rule and write it in both articles (A.3.1.1.1, A.3.7.1.3.6). Either:
- the Executor Agents decide after consulting the Risk Advisor, and A.3.7.1.3.6 says the operators act on the Executor Agents' decision, posted by the Risk Advisor; or
- the Risk Advisor's instruction is the decision, and A.3.1.1.1 says the Executor Agents implement it.

### Related work

None found on the backlog page or the Projects: Atlas board.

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

The same transition language appears in four more places:
- Grove's artifact: "Control of the Lite PSM is currently being transitioned to Grove" (A.6.1.1.2.3.4.2);
- Grove's artifact on parameter changes: "This process is currently being transitioned over to Grove" (A.6.1.1.2.3.4.2.2.1);
- the parent: legacy mechanisms "will be either offboarded entirely or transitioned to Prime Agents" (A.3.3.2.7);
- Andromeda is "currently being transitioned to Grove", and is not operational with a zero debt ceiling (A.3.3.2.7.2.1).

**Age.** "Grove" replaced "Launch Agent 1" in A.3.3.2.7.1.1 on 2025-07-04, and replaced "either offboarded or transitioned to Star Agents" in A.3.3.2.7.1 on 2025-07-11 (atlas history). The present-tense "is being transitioned" has stood for about 17 months.

### What we found

#### The accord has dates, and they are running out

Sky's accord with Grove (Ecosystem Accord 2, A.2.8.2.2) is the only place that dates the transition:

| Clause | Atlas | Text (abridged) |
|---|---|---|
| Current Control (Until 2026) | A.2.8.2.2.2.6.1.1 | Sky manages and controls the PSM "until the full deployment and operationalization of the Actively Stabilizing Collateral (ASC) system" |
| Transition to Grove (2025) | A.2.8.2.2.2.6.1.2 | "Beginning in 2025, Grove shall assume operational and accounting ownership of the PSM, incorporating the PSM's assets into its total value locked (TVL)"; Sky keeps final control "until full ASC implementation" |
| Base Rate Obligation | A.2.8.2.2.2.6.2.1 | "Grove will be required to pay the Base Rate on all assets within the PSM" |
| Yield on USDC | A.2.8.2.2.2.6.2.2 | Grove earns custody yield on the PSM's USDC through Coinbase Custody |
| Short Term (2025-2026) | A.2.8.2.2.2.6.3.1 | "Grove will manage the PSM, paying the Base Rate while earning USDC yield" |
| Long Term (Post-2026) | A.2.8.2.2.2.6.3.2 | The PSM's role diminishes; Grove "can wind down the PSM entirely" if ASC is met elsewhere |

- **It is December 2026.** The "Beginning in 2025" step has no visible effect (section 3), and "Until 2026" and "2025-2026" end in weeks.
- **Both the Stability Scope and the accord hinge on an undefined event.** Final control moves only at "full ASC implementation" (A.2.8.2.2.2.6.1.2), which nothing defines. Meanwhile ASC penalties are off, the ASC detection tool is unverified, and the Peg Defense alert tool is not recorded as built (see the Minimum ASC and Peg Defense entries).

#### What the chain shows

The Lite PSM (`MCD_LITE_PSM_USDC_A`, `0xf6e72Db5454dd049d0788e411b06CfAF16853042`):

| Check | Result |
|---|---|
| Admin (`wards`) | Sky Pause Proxy and `LITE_PSM_MOM` (emergency halt) only |
| Grove ALM proxies (monolithic and Diamond PAU) | **not** admin; fee-free swappers (`bud`) only, the same status as the Spark ALM proxy |
| USDC held (pocket `0x37305B1cD40574E4C5Ce33f8e8306Be057fD7341`) | 2.65B USDC |
| Pre-minted DAI held | 0.78B DAI |
| Debt (`Art`) / current ceiling (`line`) | 3.43B / 4.44B DAI |

- **Grove's only on-chain relationship to the PSM is fee-free use.** That is the "Authorized Parties" list (A.3.3.2.7.1.1.2), which also names Spark, Keel, Obex, Pattern and Osero. Operational control has not moved; the atlas confirms the Core Facilitator still owns parameter changes (A.3.3.2.7.1.1.3, A.6.1.1.2.3.4.2.2.1).
- **Side observation (non-atlas, not a basis for an edit): Grove's settlement does not look like it carries the PSM.**
  - Grove's whole October 2026 cost of funds was 4.44M USD (MSC #14, Soter workbook; not atlas).
  - The accord charges the Base Rate "on all assets within the PSM" (A.2.8.2.2.2.6.2.1). Those assets are the 2.65B of USDC. The 0.78B of pre-minted DAI is the PSM's own buffer, which the supply rule treats as non-circulating (A.3.5.3.2.1.1).
  - The Base Rate is to be "aligned with the SSR" (A.2.8.2.2.2.2.3), and the SSR reads 3.80% today. On 2.65B that would be about 8.4M a month.
  - At any Base Rate above about 2.0%, the PSM alone would exceed Grove's whole cost of funds, which suggests the Base Rate obligation (A.2.8.2.2.2.6.2.1) is not being charged.
  - This is an inference from workbook totals: the workbook has no PSM line to confirm it either way.
  - **On our reading, the settlement method has no line for it.** A Prime's interest is calculated on utilized USDS, "the liquidity a Prime Agent has borrowed from Sky", less "USDS held idle in a Peg Stability Module" (A.2.4.2.1.2). Grove did not borrow the PSM's USDC, so the accord's obligation (A.2.8.2.2.2.6.2.1) has no line in the method.
- **The PSM is still Sky Core's main policy input.** The Base Rate guidelines key off "PSM ASC", the Lite PSM's share of the Sky Collateral Portfolio (A.3.1.1.1.1.1). A PSM run by Grove for Grove's ASC would also have to change that rule, and nothing says how. Who decides on that guideline is a separate question, in the Base Rate authority entry.

### Why it matters

- **The largest stabilizing asset sits outside the Prime framework.** About 2.65B USD of USDC sits in the Lite PSM (section 3), held directly by Sky Core. The Prime-based ASC system is meant to replace this (A.3.3.2.7), yet its penalties are off (A.3.3.2.2.2, A.3.3.2.3.2, A.3.3.2.4.3).
- **It is what actually held the peg.** Press reports of the November 2026 outflows credit the PSM, not Prime peg-defense purchases (see the Peg Defense entry).
- **The status is open-ended.** A.3.3.2.7.1.1 states the interim itself: "Until this transition is complete, the Lite PSM continues to be controlled by Sky Core". The defect is that "is being transitioned" has no status, owner or trigger, and has stood for about 17 months while the accord's dates lapse (A.2.8.2.2.2.6.1.1, A.2.8.2.2.2.6.3.1).
- **The accord and Grove's artifact mislead.** A reader of the accord would assume Grove has had operational and accounting ownership since 2025 (A.2.8.2.2.2.6.1.2), and a reader of Grove's artifact a live hand-over (A.6.1.1.2.3.4.2). Nothing on-chain has moved.
- **The economics may have changed the plan.** The accord itself says Grove "should empty the PSM" if better ASC options exist (A.2.8.2.2.2.6.2.3). If the hand-over was quietly abandoned, the atlas should say so rather than keep describing it as underway.

### Possible edit

- replace "is being transitioned" with a status (planned / in progress / paused / abandoned), an owner and either a date or a named trigger;
- define "full ASC implementation" (A.2.8.2.2.2.6.1.2) concretely, or replace it with a vote-gated step;
- update the dated accord clauses (A.2.8.2.2.2.6.1.1, A.2.8.2.2.2.6.1.2, A.2.8.2.2.2.6.3.1) before they lapse, and say whether the Base Rate obligation on PSM assets (A.2.8.2.2.2.6.2.1) is in force;
- state how the Base Rate guidelines (A.3.1.1.1.1.1) would work once the PSM belongs to a Prime;
- apply the same treatment to Andromeda (A.3.3.2.7.2.1), which is inactive but still "being transitioned".

### Related work

- **Not tracked as such.** Nothing covers the hand-over to Grove or the Base Rate obligation (A.3.3.2.7.1.1, A.2.8.2.2.2.6.2.1).
- **Adjacent open items:**
  - #412: a process for whitelisting fee-free swappers on the Lite PSM;
  - #420: updating the Liquidity Layer process for the PSM;
  - #218 / [private #221](https://github.com/soterlabs/next-gen-atlas-private/pull/221): a 4 billion USDC minimum balance in the Lite PSM (proposed A.3.3.2.7.1.1.4), held "until Sky's public communication". The 2.65B read here would be under it;
  - #890: the Lite PSM is spelled three ways.

### Open follow-ups

- [ ] Find a forum post or poll on the PSM hand-over to Grove (status, blockers, whether Grove still wants it).
- [ ] Confirm from Soter's workbook detail whether any PSM Base Rate is charged to Grove, and whether PSM assets count toward Grove's ASC.
- [ ] Check whether the PSM's USDC actually sits at Coinbase Custody (A.2.8.2.2.2.6.2.2) or on-chain in the pocket (2.65B on-chain today).

---

## Risk capital paths written as live but not in use: srUSDS, Senior Risk Capital and TEJRC

**Evidence:** atlas text and history; Sky chainlog (Ethereum mainnet); Blockscout token search; GitHub search; Redline address data; the October 2026 settlement workbook (Soter Labs, not atlas); forum research supplied by the reviewer.

### What the atlas says

Beyond a Prime's own junior capital, the Risk Capital framework names three paths, each specified as a working part of the capital stack.

- **srUSDS (External Senior Risk Capital).** "srUSDS is the tokenized form of External Senior Risk Capital. Users can deposit USDS into the srUSDS contract to provide External Senior Risk Capital to the SRC system" ([A.3.2.2.4.2.1](/atlas?id=30e9de3a-d67f-4b89-a777-a9781aab9b1a)).
  - The contract "utilizes distinct queues", processed at each Monthly Settlement Cycle ([A.3.2.2.4.2.2](/atlas?id=38a99586-4a13-4ce3-8b2f-cee025e0c390)), and step 3 of every cycle is "Queued conversions between USDS and srUSDS within the SRC system are processed" (A.2.4.1.1).
  - Conversion rate, monthly yield, ESRC earnings fee and an srUSDS Distribution Reward are specified (A.3.2.2.4.2.3, A.3.2.2.4.2.3.2, A.3.2.2.4.2.3.3.2, A.3.2.2.4.2.4). The yield formula still says "Stars" (see the stale-name entry).
  - No address is given. The document predates the first git snapshot (2025-05-28); its wording was last substantively edited on 2025-08-15.
- **Senior Risk Capital (SRC).** SRC "can be originated from Sky Core on a monthly basis as part of the Monthly Settlement Cycle; Prime Agents can also rent Senior Risk Capital from each other" (A.3.2.1.2.2.2).
  - Originated SRC is drawn from TSRC: Internal Senior Risk Capital (ISRC, a share of Aggregate Backstop Capital, A.2.3.1.3) plus "available External Senior Risk Capital (ESRC) from the srUSDS contract" (A.3.2.2.4.3.2), sold to Primes in a monthly auction (A.3.2.2.4.3).
  - Renting goes through the Risk Capital Rental Primitive (A.2.2.10.2, A.3.2.2.4.4).
- **Tokenized External Junior Risk Capital (TEJRC).**

  > Tokenized External Junior Risk Capital (TEJRC) · A.3.2.1.2.2.1.1.3 ([link](/atlas?id=6dd3c9c2-414b-4f06-bbc7-944f67e1cd89)) :
  >
  > Tokenized External Junior Risk Capital is capital provided by external capital providers depositing sUSDS into the Tokenized External Junior Risk Capital smart contract, from which Primes can encumber funds. The details of this contract will be specified in a future iteration of the Atlas.

  - That is the whole specification. It predates the first git snapshot and was last edited on 2025-08-15 (history of A.3.2.1.2.2.1.1.3), so the contract has been "a future iteration" for at least 18 months.
  - Left unspecified: the address; whether it is one shared contract ("the … smart contract", singular, A.3.2.1.2.2.1.1.3) or one token per Prime; what "encumber" means; how a Prime loss reaches holders; the reward; deposits, withdrawals and lock-ups; and who deploys and administers it.

Specifying a mechanism in the present tense ahead of deployment is normal Atlas style. The gap is the missing status marker: none of these documents says the path is not yet available. Only the TSRC and auction documents say details are still to come (A.3.2.2.4.3.2, A.3.2.2.4.3.1).

### What we found

#### srUSDS: not deployed, on off-atlas evidence

- **Sky chainlog** (`chainlog.skyeco.com`, mainnet, 506 keys): no srUSDS, ESRC or senior-risk entry. The only token of this family is `STUSDS` (stUSDS, plus its rate setter and Mom).
- **Ethereum token search** (Blockscout): no srUSDS token. Every "sr…" hit is unrelated: Strata Senior USDe / USDat (`srUSDe`, `srUSDat`) and their Pendle, Aave and Euler wrappers, and Reservoir `srUSD`.
- **Code:** a public repository [`sky-ecosystem/srusds`](https://github.com/sky-ecosystem/srusds) exists. Seen through GitHub search only (file list and commit messages, not file contents):
  - it holds `SrUsds.sol`, `SrUsdsQueues.sol`, `SrUsdsMom.sol`, `SrUsdsBeam.sol`, deploy and init scripts, tests and Certora specs;
  - first commit 2025-11-24; the design was reworked into "two contracts (sUSDS-like token + LCTSQueues vault)" on 2026-10-23; Certora specs were added 2026-11-24 (the latest commit);
  - the deploy script is a template that reads addresses from the chainlog, and no deployed address is recorded anywhere it matches.
- **Limits of the check:** L2 chainlogs and the repository's file contents were not read.

#### Senior Risk Capital: none found in use

| Route | Atlas | Status |
|---|---|---|
| External (ESRC) via srUSDS | A.3.2.1.2.2.2.1.2, A.3.2.2.4.2.1 | No deployment found (above) |
| Internal (ISRC), sold to Primes in the monthly origination auction as OSRC | A.2.3.1.3, A.3.2.2.4.3 | The auction's timing, bidding and allocation documents each leave "Additional operational details" to "a future iteration of the Atlas" (A.3.2.2.4.3.1, A.3.2.2.4.3.3, A.3.2.2.4.3.4), so its operation is unspecified. Off-atlas: the latest published settlement (MSC #14, October 2026) has no OSRC charge, and Soter's settlement repositories contain no "Senior Risk" or OSRC term |
| Renting OSRC from another Prime | A.2.2.10.2, A.3.2.2.4.4 | The Risk Capital Rental Primitive's Global Activation Status is `Inactive` for all eight Primes (Spark A.6.1.1.1.2.6.2.1.1, Grove A.6.1.1.2.2.6.2.1.1, Keel A.6.1.1.3.2.6.2.1.1, Skybase A.6.1.1.4.2.6.2.1.1, Obex A.6.1.1.5.2.6.2.1.1, Pattern A.6.1.1.6.2.6.2.1.1, Osero A.6.1.1.7.2.6.2.1.1, Launch Agent 7 A.6.1.1.8.2.6.2.1.1), and every Active Instances folder is empty |

- **The only inter-Prime arrangement is junior.** Grove renting Spark 50% of the RRC for Spark's USDe/sUSDe positions is a Junior Risk Capital rental (A.2.8.2.1.2.9.2), with the Rental Primitive marked inactive and Spark's Ethena positions closed since 2025-10 (see the "Near term" / Ethena entry).
- **What the evidence rests on.** The atlas shows the auction unspecified and the rental primitive inactive. "None in use" rests on the settlement workbook, the repository search and the srUSDS checks above, none of them atlas.

#### TEJRC: wired into rules, with no contract

| Rule | What it does with TEJRC |
|---|---|
| EPI ratio · A.3.2.1.2.3.1.1, A.3.2.2.2.2.1 | Caps PEJRC + TEJRC at 1.00× a Prime's IJRC |
| SPJ values · A.3.2.2.2.2.2 | Sets EPI-acquired TEJRC at **0.50** SRC per unit, SPJ-acquired TEJRC at 0 |
| Tip JRC · A.3.2.2.2.1.1 | Counts TEJRC in the 10% Tip JRC base |
| SRC enablement · A.3.2.2.4.4.2 | Lists TEJRC as JRC that can enable rented OSRC |
| TRC Report · A.2.2.10.1.1.3.2.1.2.3.2 | For each TEJRC source, the report must include "the identifier of the TEJRC smart contract or facility"; no contract is known, though the text also allows a facility |
| GovOps validation · A.2.2.10.1.1.3.2.1.3.2.1 | Core GovOps validates reported TEJRC "by cross-referencing data from the relevant smart contract systems. This may involve querying TEJRC pool contracts"; no such pool contract is known |

- **Nothing on-chain.** No contract named or labelled EJRC/TEJRC turns up in Blockscout's Ethereum search, and none is in Redline's address or liquidity-layer data.
- **Planned only, per forum research** (supplied by the reviewer, not re-checked here):
  - "Sky Ecosystem Entities and the Treasury Management Function", 2025-08-07 ([forum 26985](https://forum.skyeco.com/t/26985)): expert users "buy TEJRC tokens of a specific Prime Agent", which describes one token per Prime, not one shared contract.
  - "Sky Agent Framework: Protocol Roadmap", 2025-11-13 ([forum 27417](https://forum.skyeco.com/t/27417)): "Tokenized EJRC" is a roadmap item where the user deposits **USDS**; the atlas says **sUSDS** (A.3.2.1.2.2.1.1.3).
  - BA Labs product update, 2025-07-08 ([forum 26631/15](https://forum.skyeco.com/t/26631/15)) repeats the atlas definition; later mentions up to 2026-07 are edit proposals and vote summaries, and none announces a deployment.
  - stUSDS is live but funds borrowing against staked SKY, not Prime risk capital.

### Why it matters

- **On this evidence, every Prime's capital stack is junior only.** ESRC is zero, TSRC is ISRC alone, and no Prime holds OSRC or TEJRC. The loss layer behind the penalties (see the Risk Capital penalties entry) and in front of the SKY Backstop is thinner than the framework reads.
- **Rules that depend on these paths are dormant, and will take effect unrevised.** Step 3 of every Monthly Settlement Cycle (A.2.4.1.1) has nothing to process; the 0.50 SPJ value (A.3.2.2.2.2.2) and the TEJRC report and validation steps (A.2.2.10.1.1.3.2.1.2.3.2, A.2.2.10.1.1.3.2.1.3.2.1) have nothing to apply to until a contract is named.
- **The atlas alone does not say which paths are open,** because none of these documents carries a status (A.3.2.2.4.2.1, A.3.2.1.2.2.2, A.3.2.1.2.2.1.1.3).

### Possible edit

- mark the srUSDS contract (A.3.2.2.4.2.1) as not yet deployed, with External Senior Risk Capital zero until it is, and note on step 3 of the Monthly Settlement Cycle (A.2.4.1.1) that it has nothing to process until then;
- say in A.3.2.1.2.2.2 which Senior Risk Capital routes are open today, so the SPJ ratios (A.3.2.2.2.2.2) read as dormant until one opens;
- fill the auction's deferred details (A.3.2.2.4.3.1, A.3.2.2.4.3.3, A.3.2.2.4.3.4), or mark the auction as not yet running;
- either specify the TEJRC contract in A.3.2.1.2.2.1.1.3 (address, deposit asset, what "encumber" means, how losses pass to holders, withdrawals and lock-ups, who administers it), or mark TEJRC as not yet available and the rules that depend on it as dormant;
- add the srUSDS and TEJRC addresses as Active Data once deployed.

### Related work

- **Not tracked** as a whole.
- **srUSDS:** [private #1192](https://github.com/soterlabs/next-gen-atlas-private/issues/1192) (closed) lists "Backstop Rental Cover (once srUSDS has launched)" as a Treasury Management Function step, which confirms it is not live.
- **ISRC:** [private #242](https://github.com/soterlabs/next-gen-atlas-private/issues/242) (open) asks to confirm the ISRC sourcing rules "in advance of implementing the ISRC system".

### Open follow-ups

- [ ] Read the `sky-ecosystem/srusds` README and deploy script for audit status and target date, and confirm whether deposits end up held as sUSDS (the deploy wiring takes `USDS_JOIN`, `MCD_VOW` and `SUSDS`; the atlas says USDS, A.3.2.2.4.2.1).
- [ ] Check L2 chainlogs for srUSDS; only Ethereum mainnet was searched.
- [ ] Check the Primes' own TRC Reports, which the atlas does not publish, for any Senior Risk Capital or TEJRC.
- [ ] Re-check the forum sources and record exact quotes; settle USDS vs sUSDS as the TEJRC deposit asset.
- [ ] Ask whether the 0.50 SPJ value for TEJRC (A.3.2.2.2.2.2) was set against a design or is a placeholder.

---

## Minimum Actively Stabilizing Collateral: no penalty, an unverifiable detection tool, an untested Keel exemption

**Evidence:** atlas text and history; Keel's on-chain balances and rate limits (read 2026-12-04); Keel's October 2026 settlement workbook (Soter Labs, not atlas).

### What the atlas says

Three documents govern the Minimum ASC requirement (A.3.3.2.2) in the near term:
- no penalties, only detection and reporting by a tool the Core Council Risk Advisor must develop (A.3.3.2.2.2, A.3.3.2.2.2.1);
- an exemption for Keel (A.3.3.2.2.3);
- an incentive for meeting the requirement (A.3.3.2.2.4).

Each is quoted in its section below.

### What we found

#### The detection tool

Penalties For Failing To Satisfy Actively Stabilizing Collateral Requirement · A.3.3.2.2.2 ([link](/atlas?id=51de8003-cdf3-4f86-93a1-1cc3424f299e)) :

> In the near term there will be no penalties for Prime Agents for failing to maintain the Minimum Actively Stabilizing Collateral. Instead, failures to maintain the Minimum Actively Stabilizing Collateral will be detected and reported as specified in A.3.3.2.2.2.1 - Reporting Of Failures To Satisfy Actively Stabilizing Collateral Requirement.

Reporting Of Failures To Satisfy Actively Stabilizing Collateral Requirement · A.3.3.2.2.2.1 ([link](/atlas?id=b74ba49a-de9e-4c4c-866c-b04d9dd208f7)) :

> In the near term, the Core Council Risk Advisor must develop a tool to automatically detect and report failures by Prime Agents to maintain the Minimum Actively Stabilizing Collateral. Each violation by a Prime Agent must be reported within 24 hours to the following parties: [the Core Facilitator; Core GovOps; the Operational Facilitator for the Prime Agent; Operational GovOps for the Prime Agent; and the Prime Agent.]

- **Has it been built? Unknown, and not checkable from outside.**
  - The duty is to "develop" the tool (A.3.3.2.2.2.1). It has no deadline and no clause saying it must run.
  - All five recipients are insiders, and nothing is published.
  - The forum has BA Labs listing an "Actively Stabilizing Collateral monitor based on new Atlas language" as work in progress in its monthly reviews from October 2025 ([forum](https://forum.skyeco.com/t/27388/1)) to June 2026 ([forum](https://forum.skyeco.com/t/27738/1) carries the same line). The July to November 2026 reviews drop it.
  - BA Labs' Star Monitoring page measured ASC for the whole ecosystem, not per Prime Agent ([forum](https://forum.skyeco.com/t/26631/15)). That page now redirects to its RRC page ([info.skyeco.com](https://info.skyeco.com/required-risk-capital)), which shows no ASC, and neither BA Labs dashboard has an ASC page. No violation report has been posted on the forum.
  - Searched: Soter's settlement-cycle code and MSC workbooks (no stabilizing-collateral check), the msc-dashboard, the Sky forum MSC posts and this repo. Nothing found.
- **The intent to run it is clear from the text.** A "24 hours" reporting window (A.3.3.2.2.2.1) only makes sense for a tool that is running. Reading "develop" as "develop and operate" is reasonable, but the atlas should say so.
- **Age.** A.3.3.2.2.2.1 was added 2025-10-31, about 13 months ago, the same day as the Keel exemption below.

#### The Keel exemption

Near Term Exemption For Keel · A.3.3.2.2.3 ([link](/atlas?id=864611dd-38cd-493e-b594-a85610a9c63e)) :

> In the near term, due to limitations in the infrastructure on Solana, Keel is exempt from the requirement to maintain the Minimum Actively Stabilizing Collateral. This exemption will be removed in a future iteration of the Asset Liability Management Framework.

- **Scope vs reason.**
  - The reason given is Solana (A.3.3.2.2.3), but the exemption covers all of Keel.
  - Keel also has an Ethereum monolithic ALM: controller `0xef26bdc34f35669c235345aef24a251b1ee80ef3`, proxy `0xa5139956ec99ae2e51ea39d0b57c42b6d8db0758`.
- **In practice the gap is small today.** Keel's Ethereum deployment acts as a bridge to Solana (on-chain, read 2026-12-04):
  - The proxy holds about 1.51 USDS and 1 USDC.
  - The USDS mint limit is 10,000.
  - The large limits are routes to Solana: CCTP domain 5 and LayerZero endpoint 30168, 100M each, plus a 100M sUSDS deposit and a 100M USDS→USDC swap.
- **Still worth tightening:**
  - Nothing names the "limitations", so nobody can test whether they are gone.
  - Keel's Solana controller now carries USDS, USDC and USDT limits (25M ceilings, 10M/day refill).
  - Whether that is enough to hold ASC on Solana is exactly the question the exemption should answer, and it does not say what would (A.3.3.2.2.3).
- **Settlement context (Soter workbook, not atlas):** Keel's October 2026 cycle is "demand only": To Sky 0, supply kept 0, agent rate 34,033.81 USDS (MSC #14). The ASC incentive below would therefore pay Keel nothing even without the exemption.

#### Incentive, not penalty

- **What is paid.** Incentive = Eligible ASC × (Base Rate − SOFR), per block, paid monthly through the Monthly Settlement Cycle (A.3.3.2.2.4.1, A.3.3.2.2.4.2).
- **The cap.** Eligible ASC is the lesser of the Prime's ASC and its Minimum ASC (A.3.3.2.2.4.1.1).
  - So nothing is earned above 5%.
  - A Prime below 5% simply earns less. Missing the minimum costs only the forgone incentive on the shortfall.
- **No penalty in either direction.**
  - Penalties for falling short are off (A.3.3.2.2.2).
  - The Low Yield ASC Penalty for holding too much low-yield ASC (A.2.4.1.2.2.1.1.2.3.2) sits under Stage 1 Simplified P&L. Stage 1 covered 2025-07-01 to 2025-10-31 (A.2.4.1.2.2.1.2).
  - Stage 2 runs from 2025-11-01 without the Simplified P&L (A.2.4.1.2.2.2.1, A.2.4.1.2.2.2.2), so that penalty appears no longer to apply, since it sits under the Stage 1 Simplified P&L (A.2.4.1.2.2.1.1.2.3.2).
- **The sign can flip.** SOFR is the NY Fed rate (A.3.3.2.2.4.1.3). Whenever Base Rate is below SOFR the formula yields a negative "incentive", and the atlas does not say whether that is floored at zero or charged.
- **Not visible in settlement.** No ASC-incentive line was found in Soter's MSC workbooks. Whether it is paid, netted or not yet implemented is unknown.

### Why it matters

Arguments that it is:
- The detection tool (A.3.3.2.2.2.1) should exist by now (13 months), so a compliance record should exist. If it does not, that is itself the finding.
- An incentive capped at the minimum rewards hitting 5% but gives no reason to stay there in stress, which is when ASC matters.
- The Low Yield ASC Penalty's lapse with Stage 1 removed the only consequence tied to ASC. It may have been unintended: nothing in Stage 2 replaces it.
- It is the same open-ended "near term" pattern as the Risk Capital waiver below. Turning penalties on is easier before anyone is in breach.

### Possible edit

- "develop *and operate*" in A.3.3.2.2.2.1, with a date, and a published monthly summary of violations (counts per Prime are enough);
- the Keel exemption limited to Keel's Solana holdings and tied to a named, testable condition;
- an explicit zero floor (or not) on the incentive;
- a decision on whether the Low Yield ASC Penalty was meant to lapse;
- a penalty that starts after N cycles of published detection data (see the Demand Absorption Buffer entry for the sequence).

### Related work

- **Not tracked.**
- **Adjacent:** [private #507](https://github.com/soterlabs/next-gen-atlas-private/issues/507) (open) lists atlas gaps found in an asset audit run "to facilitate ASC calculation", so ASC is being computed somewhere. Whether that is the detection tool (A.3.3.2.2.2.1) is not stated.

### Open follow-ups

- [ ] Ask the Core Council Risk Advisor (forum) whether the ASC monitor listed as work in progress until June 2026 was delivered, and whether it has ever reported a violation.
- [ ] Find where, if anywhere, the ASC incentive appears in MSC settlement (Soter workbooks or the Executive Vote payment lines).
- [ ] Check Keel's Solana ALM holdings to see whether ASC-eligible assets are already held there.

---

## Demand Absorption Buffer: a requirement with no monitor and no penalty

**Evidence:** atlas text and history; Keel's on-chain rate limits (read 2026-12-04).

### What the atlas says

Minimum Demand Absorption Buffer · A.3.3.2.3 ([link](/atlas?id=1e129119-a2ce-4978-b235-c50f2a1c5e2e)) :

> Every Prime Agent must maintain a Demand Absorption Buffer equal to 25% of their required Actively Stabilizing Collateral.

Penalties For Failing To Satisfy Demand Absorption Buffer Requirement · A.3.3.2.3.2 ([link](/atlas?id=eabe411c-6325-4732-8615-8fb9f2037945)) :

> Penalties for failing to maintain the Minimum Demand Absorption Buffer will be specified in a future iteration of the Asset Liability Management framework.

- In effect the requirement is 25% of 5%, so 1.25% of each Prime's Collateral Portfolio (A.3.3.2.3, A.3.3.2.2).
- What the implementation sentence counts (A.3.3.2.3.1): USDS for sale at no more than 1.001 USD; USDS or DAI in PSMs; or "autonomous systems that generate USDS dynamically through the allocation as needed".
- The penalty clause is flagged as a placeholder: its content is not yet specified (A.3.3.2.3.2).
- **Age.** The clause predates the atlas's git history: it first appeared between Atlas v2 genesis (2024-09-02) and the first git snapshot (2025-05-28), per the history of A.3.3.2.3.2. Its text has not changed since, so "a future iteration" has been pending for at least 18 months and perhaps more than two years.

**The definition contradicts itself.** A.3.3.2.3.1 says the buffer is "a subset of ASC consisting of USDS". The conceptual framework says the opposite:
- A.3.3.1.1 defines Actively Stabilizing Collateral as "highly liquid market making non-USDS assets".
- A.3.3.1.2 defines the Demand Absorption Buffer, separately, as "highly liquid market making USDS assets".
- A.3.3.1.3.3 says "The Demand Absorption Buffer is USDS that actively supports the peg of USDS", and A.3.3.1.3.1 excludes capital held in USDS from the Agent Collateral Portfolio on which ASC is measured.
- The implementation list of what counts as ASC (A.3.3.2.2.1, A.3.3.2.2.1.1.1) is cash stablecoins, USDC in PSMs and similar non-USDS balances. USDS held for sale is not on it.

So the buffer cannot be a subset of ASC under the definition that opens the article (A.3.3.1.1), and the "subset" sentence and the "non-USDS" sentence cannot both be followed. So an ASC check is the wrong tool for a USDS balance, even before the point that a Prime can meet ASC without buffer assets.

### What we found

#### Is there a monitor? Not in the atlas

The Demand Absorption Buffer subtree is only these three documents (A.3.3.2.3, A.3.3.2.3.1, A.3.3.2.3.2). Unlike its two neighbours, nobody is assigned to check it:

| Requirement | Who checks it | Atlas |
|---|---|---|
| Risk Capital | Core GovOps, every Settlement Cycle | A.3.2.2.7.1 |
| Minimum ASC | The Core Council Risk Advisor builds a detection tool; violations reported within 24h | A.3.3.2.2.2.1 |
| Demand Absorption Buffer | **Nobody named** | A.3.3.2.3 subtree |

- The ASC tool (A.3.3.2.2.2.1) detects failures to keep the *Minimum Actively Stabilizing Collateral*. Because the buffer is USDS and ASC is defined as non-USDS (A.3.3.1.1), that tool does not see the buffer. Even on the "subset" reading (A.3.3.2.3.1), a Prime can meet the ASC minimum entirely with non-buffer assets, so the tool would still not cover the buffer by its own terms.
- Outside the atlas, no public DAB monitor was found: no line in Soter's MSC workbooks, nothing on the Sky forum MSC posts checked, nothing in this repo.

#### Could one be built? Mostly from the chain

- **USDS/DAI in PSMs** and **USDS held for sale** are on-chain balances of a Prime's ALM proxy.
- **"Autonomous systems that generate USDS dynamically"** (A.3.3.2.3.1) best matches a Prime's live USDS mint rate limit. That is on-chain too (Redline already reads every PAU's limits).
  - Example: Keel's Ethereum `LIMIT_USDS_MINT` has a 10,000 USDS ceiling and refills 5,000 per day (read 2026-12-04 from rate-limits contract `0x65e7b39e508944f7c4278d3e4580f84eb20b26a7`; set in tx `0x0af39af5…b2e3`).
  - That is a few thousand dollars of "dynamic" buffer.
- **The denominator** (Collateral Portfolio) is off-chain. Soter's settlement workbooks are the closest public source.
- **Gap in the definition:** the atlas does not say whether unused mint headroom counts at its full value or needs some backing. That decides whether most Primes trivially comply.

#### How would the ecosystem know a monitor exists?

Today it would not:
- **The ASC tool has no published output.** Its reports go to five named parties, with no public channel named (A.3.3.2.2.2.1), and the atlas has no Active Data, URL or registry entry for the tool.
- **The same would hold for a DAB monitor** unless the atlas names it.

The pattern elsewhere in the atlas is an Active Data document that lists the live instance (address, URL, responsible party), so a monitor's existence becomes an atlas fact that can be audited.

#### When to switch penalties on

The usual sequence, and where each of the three stands:

| Step | Risk Capital | Minimum ASC | DAB |
|---|---|---|---|
| Rule written | yes (A.3.2.2) | yes (A.3.3.2.2) | yes (A.3.3.2.3) |
| Measurement method defined | yes | yes | partly (section 3, and the subset/non-USDS clash) |
| Monitor assigned | yes (A.3.2.2.7.1) | yes (A.3.3.2.2.2.1) | **no** |
| Monitor public | no | no | no |
| Penalty specified | yes, suspended (A.3.2.2.7.2.1.1.7) | no (A.3.3.2.2.2) | no (A.3.3.2.3.2) |

**A possible trigger for this and its neighbours:** penalties start after the monitor's output has been published for N consecutive Monthly Settlement Cycles with a stated compliance baseline. Grace periods and cure windows would be written in advance, before any Prime is in breach. This gives Primes notice, tests the monitor on real data, and keeps the decision away from any one named Prime (see the Risk Capital penalties entry).

### Why it matters

The buffer is the Prime-level tool for absorbing excess USDS supply at close to 1 USD (A.3.3.2.3.1). It has no monitor, no penalty (A.3.3.2.3.2), and a definition that contradicts the framework it sits in (A.3.3.1.1). So nothing in the atlas shows whether any Prime holds one, or what would count if it did.

### Possible edit

- delete "a subset of ASC" from A.3.3.2.3.1, and point the buffer at A.3.3.1.2, which already defines it as USDS; A.3.3.1.3.3 (the buffer "is USDS") and A.3.3.1.3.1 (USDS excluded from the Agent Collateral Portfolio) support the same reading;
- a DAB monitoring clause, assigning someone to measure DAB each cycle (the Core Council Risk Advisor's ASC tool, A.3.3.2.2.2.1, is the natural home only after the definition is fixed; until then it is the wrong category);
- a clarification of how mint headroom counts toward the DAB;
- an Active Data entry naming the monitor and where its results are published;
- a dated or triggered sunset for "a future iteration".

### Related work

None found on the backlog page or the Projects: Atlas board.

### Open follow-ups

- [ ] Ask whether the Core Council Risk Advisor's ASC tool (A.3.3.2.2.2.1) also measures DAB, and whether either has any output.
- [ ] Compute each Prime's DAB from chain data (PSM balances and mint headroom) against 1.25% of its Collateral Portfolio from the latest MSC workbook.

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
- **Age.**
  - The Native Vault Engine traces to MIP104 §14.3 (2023-05-01).
  - On 2025-10-02 its text changed from "will be upgraded to support Agent ownership and transferred to the first Agent incubated" to "gradually being deprecated" (history of A.3.7.1.1).
  - So the deprecation plan is about 14 months old. It has no end date, no end state (closed? migrated? forced?) and no debt target.

### What we found

#### What the chain shows

| Vault type | Atlas | Debt (USDS/DAI) | Debt ceiling | Stability fee |
|---|---|---:|---:|---:|
| ETH-C | A.3.7.1.1.1.3 | 178.22M | 0 | 10.25% |
| ETH-A | A.3.7.1.1.1.1 | 176.67M | 0 | 10.50% |
| WSTETH-B | A.3.7.1.1.1.5 | 5.11M | 0 | 11.25% |
| WSTETH-A | A.3.7.1.1.1.4 | 4.31M | 0 | 11.50% |
| ETH-B | A.3.7.1.1.1.2 | 1.75M | 0 | 11.00% |
| WBTC-C | A.3.7.1.1.1.8 | 1.07M | 0 | 15.25% |
| WBTC-A | A.3.7.1.1.1.6 | 0.58M | 0 | 15.50% |
| WBTC-B | A.3.7.1.1.1.7 | 0.08M | 0 | 16.00% |
| **Total** | | **≈ 367.8M** | | |

- **Closed to new borrowing.** Every type has a zero debt ceiling, matching the atlas (each Vault Types document says "Debt Ceiling: 0 Dai" or "DC-IAM `line`: 0 Dai").
- **Not closed.** About 368M of debt remains, 96% of it in ETH-A and ETH-C, paying 10–16%.
- **Deprecated in the sense of "frozen and priced to leave".** Only WBTC shows a later offboarding step (`chop` 0%, section 3); the other types are not offboarded or wound down.

#### Where it does not match its own rules

- **Below the 20M offboarding line, but still listed.** Every type except ETH-A and ETH-C is below the threshold at which the Core Facilitator "must offboard" (A.3.7.1.1.3.1): ETH-B (1.75M), WSTETH-A (4.31M), WSTETH-B (5.11M) and the three WBTC types.
  - Their debt ceilings are zero. Liquidation ratios stay at 130–175% and they remain listed as Vault Types.
  - **WBTC shows what offboarding looks like in practice.** WBTC-A/B/C list `chop` 0% (A.3.7.1.1.1.6 to A.3.7.1.1.1.8). That is the step the offboarding procedure takes after the second public announcement (A.3.7.1.5.2.1). The ETH and WSTETH types still list 13%. So WBTC appears to be inside the procedure, and ETH-B, WSTETH-A and WSTETH-B, though below the threshold, are not.
  - The offboarding procedure lists the actions (debt ceiling to zero, two public announcements, then a 0% liquidation penalty), and it starts "Upon approval by Sky Governance" (A.3.7.1.5.2.1). Nothing links it to the 20M rule (A.3.7.1.1.3.1) or names an end state, so it is unclear whether a type below 20M is due for that procedure, already through it, or due for something more (forced closure).
- **WBTC "should be offboarded" (A.3.7.1.1.3.2), with no trigger beyond "when the Core Facilitator deems it appropriate" (A.3.7.1.1.3.3).** Its 0% `chop` suggests the procedure has started, but the atlas does not record a decision.
- **A dated clause has expired.** The oracle rule fixes Chronicle v3 "until at least January 1st 2026" and considers other oracles "only … until January 1st, 2026" (A.3.7.1.1.4). Eleven months on, neither half has been updated, so it is unclear what oracle policy applies now.
- **The fee duty has no target.** "Gradually increased" (A.3.7.1.1.2.3) has no rate, ceiling or cadence. Fees are set through SP-BEAM, and nothing says when the increases end.

#### Text defects on the same pages

Two text defects sit on the same pages:
- **A cross-reference to a document that does not exist.** The Stability Fee line of all eight vault types (A.3.7.1.1.1.1 through A.3.7.1.1.1.8) says the fee is "set by the SP-BEAM specified in A.3.9". There is no A.3.9. The Stability Parameter Bounded External Access Module is A.3.7.1.3, and the parameter-definition document already cites it correctly (A.3.7.1.1.2.3).
- **A threshold with no unit.** The offboarding threshold is "a total debt of 20 million" (A.3.7.1.1.3.1). Neighbouring amounts in the same article are in Dai or USDS.

Three further readings are easy to overstate, so they are recorded here as not being contradictions of the same kind:
- **Parameter authority is not split.** A.3.7.1.1.2.4 has the Core Facilitator set the DC-IAM parameters, and A.3.7.1.1.5 gives Core GovOps the other parameters "If not otherwise specified", so the DC-IAM rule is a specific carve-out.
- **The liquidation penalty is still 13%, which is not yet a breach.** The offboarding procedure sets the liquidation penalty to 0% after the second public announcement (A.3.7.1.5.2.1). ETH-A, ETH-B, ETH-C, WSTETH-A and WSTETH-B still list `chop` at 13% with a debt ceiling of 0, while WBTC-A/B/C already list 0%. That is the same open question as whether the 20M rule invokes the offboarding procedure: a zero ceiling is not, by itself, the announcement step that zeroes the penalty.
- **"Unlimited" and 0 are different parameters.** A.3.7.1.1.2.4.1 says the maximum debt ceiling (`line`) "is currently unlimited", while every vault type lists a current debt ceiling of 0. Both can be true. A frozen book only makes the "unlimited" sentence look stale.

#### Context

- **Revenue still flows.** Vault income is part of Sky's net revenue as "Sky Core Vault Income" (A.2.3.1.2.1.2.6.1). At ~10.4% on ~368M this is roughly 38M a year, so there is an economic reason not to force closure. The atlas does not say whether the intent is to wait for organic run-off or to close the vaults.
- **SKY-backed borrowing is a separate vault.**
  - Its definition sits next to the Native Vault Engine's in the same income clause (A.2.3.1.2.1.2.6.1).
  - It is not part of this deprecation: its debt ceiling is dynamic (A.4.4.1.3.4).
  - On-chain `LSEV2-SKY-A` holds 90.2M of debt with a current ceiling of 0 and a 41.67% borrow rate. That is a stress signal for a different entry.
- **Legacy RWA vaults** (RWA009, RWA002, RWA005, RWA004; about 66.7M together) are governed separately (A.3.3.2.7.2.2), not by this Article.

### Why it matters

About 368M of debt sits in vaults the atlas says are being deprecated, with no end state (A.3.7.1.1). The offboarding rule is binding text (A.3.7.1.1.3.1), yet the listing does not show it applied to most of the types below 20M. Nothing ties that rule to the offboarding procedure (A.3.7.1.5.2.1), and the same pages carry a broken cross-reference. Vault income is still part of Sky's net revenue (A.2.3.1.2.1.2.6.1), so whether these vaults run off or close is a real decision, and the atlas leaves it unstated.

### Possible edit

- state the end state (organic run-off, or forced closure on a date) and a debt level at which the Article is removed;
- link the 20M rule (A.3.7.1.1.3.1) to the offboarding procedure (A.3.7.1.5.2.1) and name its end state, so a zero-ceiling type below 20M is either explicitly done or explicitly due;
- give "gradually increased" (A.3.7.1.1.2.3) a schedule or a stop condition;
- update the expired oracle dates (A.3.7.1.1.4);
- repoint the eight Stability Fee lines from A.3.9 to A.3.7.1.3 (A.3.7.1.1.1.1 to A.3.7.1.1.1.8);
- give "20 million" a unit (A.3.7.1.1.3.1).

### Related work

- **Not tracked.**
- **Adjacent, open:** [public #401](https://github.com/sky-ecosystem/next-gen-atlas/pull/401) sets WBTC-A, B and C `chip` to 0% and `tip` to 0. It records no end state and keeps "set by the SP-BEAM specified in A.3.9" in every vault type (A.3.7.1.1.1).

### Open follow-ups

- [ ] Pull the stability-fee history (SP-BEAM changes) to see whether fees are still being raised.
- [ ] Check the trend of Core Vault debt over 2025–2026 to estimate organic run-off.

---

## Genesis phase-out starts under the turbo-fill floor, and one month of it can overshoot the threshold

**Evidence:** atlas text only; amounts are the atlas figures; no new chain read.

### What the atlas says

- **The definitions.**
  - An agent's Genesis Capital is the lesser of its eligible amount and its total capital. The eligible amount is capital contributed by Sky minus phased-out capital (A.3.7.1.6.6).
  - Aggregate Backstop Capital is the sum of that Genesis Capital minus Allocated Genesis Capital (A.3.5.3.1.2).
- **No money moves.** Phase-out increases Phased-Out Genesis Capital and so reduces the Genesis Capital subject to the backstop. It "does not involve any repayment or transfer of capital from the Genesis Agents to Sky" (A.3.7.1.6.6.2). The shrink is in the measure, not in a cash movement.
- **Nothing is phased out yet.** Sky's contributions are 181.5 million USDS across the nine agents (A.3.7.1.6.6.1), and none of it is phased out (A.3.7.1.6.6.2.3.0.6.1).

### What we found

#### The floor that grows the backstop sits above the threshold that shrinks it

| Threshold | Level | Atlas | Effect |
|---|---|---|---|
| Phase-out threshold | 125 million USDS | A.3.7.1.6.6.2.1.1 | phase-out is active at or above it, and pauses for every agent below it |
| Turbo-fill floor | 150 million USDS | A.3.5.3.2.2 | below it, 50% of Step 2 Capital is retained to grow the backstop (A.2.3.1.2.3) |

- **The retention branch ignores the target.** The first branch of A.2.3.1.2.3 does not ask whether the 1.5% target has already been met.
- **So the two overlap.** Between 125 million and 150 million, retention is in its fastest gear and phase-out is already on.
- **The overlap was intended.** The edit that introduced both explains: "The $25M gap between phase-out floor ($125M) and ABC target ($150M) ensures the buffer is never depleted by phase-out activity" ([private #94](https://github.com/soterlabs/next-gen-atlas-private/issues/94)). The pause at 125 million (A.3.7.1.6.6.2.1.1) is what protects the floor; the next section is about how fast phase-out can reach it.
- **Not all nine agents qualify.** An agent also needs its own eligibility: a liquid token with at least 10 million USDS of average daily trading volume over thirty days (A.3.7.1.6.6.2.1.2). Nine is the count of Genesis Agents, not the count of agents that qualify today.

#### The extra amount can retire most of the excess in one month

Per eligible agent, per month (A.3.7.1.6.6.2.2):
- base: 1 million USDS (A.3.7.1.6.6.2.2.1);
- additional: (Aggregate Backstop Capital − 125 million) / 10 (A.3.7.1.6.6.2.2.2).

If all nine were eligible, the additional amounts alone would be 9/10 of the excess over 125 million, about 90% of it, plus 9 million of base. An agent's phased-out total cannot exceed the capital Sky contributed to that agent (A.3.7.1.6.6.2.2).

- **A hardening point: one month could overshoot.** With the base included, a month with an excess under about 90 million would take Aggregate Backstop Capital below 125 million. That needs several agents to meet the 10 million USDS trading-volume condition (A.3.7.1.6.6.2.1.2), and assumes each agent's Genesis Capital falls by the full amount; Genesis Capital is the lesser of the eligible amount and the agent's total capital (A.3.7.1.6.6), so it falls one-for-one only where total capital exceeds the eligible amount.
- **The crossing is handled by design.** Phase-out pauses below 125 million (A.3.7.1.6.6.2.1.1). The overshoot is how far one month's step can pass the threshold before that pause takes effect. Nothing is phased out today (A.3.7.1.6.6.2.3.0.6.1), so it is hypothetical.

#### The target and the floor answer different questions

- **One scales, one is fixed.** Target Aggregate Backstop Capital is 1.5% of circulating USDS supply (A.3.5.3.2.1). The floor is a fixed 150 million (A.3.5.3.2.2).
- **They meet at 10 billion.** The two are equal when circulating supply is 10 billion, because 150 million / 0.015 = 10 billion.
- **Below that, retention outlasts the target.** The target is then under 150 million, so Aggregate Backstop Capital can sit above the target and still be under the floor. A.2.3.1.2.3 keeps 50% in that region anyway, because the 50% branch is "below the floor" and does not mention the target.

### Why it matters

Aggregate Backstop Capital is the loss layer behind Prime capital and the Surplus Buffer (A.3.7.1.6). Two rules move it in opposite directions over the same range:
- retention grows it below 150 million (A.2.3.1.2.3);
- phase-out shrinks it from 125 million (A.3.7.1.6.6.2.1.1).

The overlap is intended ([private #94](https://github.com/soterlabs/next-gen-atlas-private/issues/94)), and the pause at 125 million protects the threshold (A.3.7.1.6.6.2.1.1). What is left is hardening: the atlas does not state the intent, and one month's step is not sized against the threshold.

This is separate from the Genesis Capital Backstop automation entry. That entry is about how a haircut is transferred; this one is about how large the backstop is when it happens.

### Possible edit

- say in the atlas that retention and phase-out are meant to run together between 125 million and 150 million (A.3.7.1.6.6.2.1.1, A.3.5.3.2.2); today the intent is recorded only in private #94;
- apply the 50% retention (A.2.3.1.2.3) only when Aggregate Backstop Capital is also below the 1.5% target;
- as hardening, cap each month's total phase-out at the excess over 125 million, so one step cannot cross the threshold (A.3.7.1.6.6.2.2).

### Related work

- **The contributed-capital figure is in question.** Two Backlog open questions bear on the 181.5 million used here:
  - #901: the phase-out cap reads the contributed-capital table (A.3.7.1.6.6.1) with no correction for pass-through funding, so Core Council Executor Agent 1's ceiling may be 500,000 USDS too high;
  - #885: whether Grove's withheld Token Launch Penalty counts as capital contributed by Sky.
- **A new floor that phase-out would loosen.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) adds A.3.7.1.6.7, which bars a Genesis Agent from moving its SubProxy balance below its Eligible Genesis Capital. Phase-out reduces Eligible Genesis Capital (A.3.7.1.6.6), so it would loosen that floor as well.
- **Draft redefinition:** [private #1079](https://github.com/soterlabs/next-gen-atlas-private/pull/1079) (draft) renames Aggregate Backstop Capital to Sky Reserves (Sky Capital Buffer plus an Operating Cash Balance). The 125 million and 150 million thresholds and the phase-out arithmetic are unchanged.
- **A current figure:** [private #1077](https://github.com/soterlabs/next-gen-atlas-private/issues/1077) (open) asks for a published Genesis Capital figure, about 141 million held against 181.5 million contributed; and [public #399](https://github.com/sky-ecosystem/next-gen-atlas/pull/399) (merged) lets Grove temporarily use Genesis Capital from its SubProxy.
- **Consistent with recent fixes:** SL#1231 (published) corrected the Kicker transfer condition to khump plus kbump (A.3.5.2.2), which matches the figures here.

### Open follow-ups

- [ ] Check current Aggregate Backstop Capital against the 125 million and 150 million thresholds.

---

## Genesis Capital Backstop automation: "must be developed", no owner, low priority

**Evidence:** atlas text and history; on-chain read at Ethereum block 26,556,505; GitHub search.

### What the atlas says

Implementation · A.3.7.1.6.1 ([link](/atlas?id=4381df75-0d4f-4f17-a263-f796cc33be27)) :

> In the near term, transfers are made through Executive Votes and may be made through Emergency Spells (see A.1.10.5 - Emergency Spells) as part of the Emergency Response System (see A.1.9.1 - Emergency Response).
>
> A solution must be developed to allow these transfers to be accomplished on an automated basis without waiting for the GSM Pause Delay (see A.1.10.3 - Governance Security Delay Requirements).

- **Age.** In the atlas since 2025-10-02. The only later edits re-pointed cross-references after renumbering (history of A.3.7.1.6.1). The duty is about 14 months old, with no owner, date or progress note.
- **What would be transferred.** A pro-rata haircut on each Genesis Agent's Genesis Capital, up to the Aggregate Backstop Capital (A.3.7.1.6). Sky's contributions total 181.5M USDS across nine agents (A.3.7.1.6.6.1), and none has been phased out (A.3.7.1.6.6.2.3.0.6.1).

### What we found

#### How long a transfer takes today

- **The GSM Pause Delay is 48 hours** (`MCD_PAUSE.delay()` = 172,800 s), on top of the time to draft, review and pass the vote.
- **Emergency Spells do not skip it for a transfer.**
  - Only Standby Spells bypass the delay, and only by triggering a MOM circuit-breaker (A.1.10.5.2.1).
  - The listed Standby Spells stop oracles, wipe debt ceilings, disable D3Ms, halt liquidations, halt the Lite PSM, stop the splitter or halt SP-BEAM (A.1.10.5.2.2). None moves capital.
  - So "may be made through Emergency Spells" (A.3.7.1.6.1) still means at least 48 hours.

#### Any sign of a solution?

- **Nothing specific.** No atlas document, deployed contract, chainlog entry or GitHub code mentions an automated Genesis Capital transfer.
- **The general direction exists.** Sky's public design notes (`sky-ecosystem/laniakea-docs`, active files, GitHub search fragments) describe a target of "autonomous operation" by a sentinel network, "automated beacon-operated settlement" in a later phase, and a post-transition SpellCore/SpellGuard governance layer. That is where such a mechanism would live. But it is roadmap, with no deliverable tied to A.3.7.1.6.1.

### Why it matters

**Priority: low.** Executive Votes handle the transfer today (A.3.7.1.6.1), so this is a missing optimisation, not a missing mechanism. That contrasts with the SKY Backstop and the keeper funding (see those entries), where what the atlas describes does not exist.

- **A loss sits as protocol debt until it is covered.** Nothing on-chain forces same-block recapitalisation; the waterfall order (A.3.7.1.6, A.3.7.1.6.2) says what pays, not how fast.
- **Nothing automatic would act on it anyway.** USDS keeps redeeming through the Lite PSM, and the automatic SKY auction is disabled (see the SKY Backstop entry).
- **A 2–3 day gap is tolerable in most scenarios.**

What the delay still risks:
- **A visible deficit.** A loss that is public and on-chain for days before it is covered could itself trigger outflows. The November 2026 run (see the Peg Defense entry) shows how fast those move.
- **Coupled timing.** If losses exceed Genesis Capital, the next layers, the SKY Backstop and a USDS haircut, would in practice also need votes while debt auctions are disabled (A.3.7.1.6.2). The whole waterfall then runs at governance speed.

The phase-out arithmetic, which is a different question from this automation gap, is in the entry "Genesis phase-out starts under the turbo-fill floor".

### Possible edit

Low priority: name an owner and say whether the solution is expected from the automation roadmap. Until then, write the step down honestly: "transfers are made through Executive Votes subject to the GSM Pause Delay", with an expected end-to-end time.

### Related work

- **None found for the automation itself.**
- **Adjacent:** [private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091) (draft) aligns the backstop's loss order with the waterfall (A.3.7.1.6).
- **Adjacent:** #397, "Emergency Spells should be fleshed out", the Emergency Spell route this entry describes (A.1.10.5, A.3.7.1.6.1).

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

- "Near term" has an implicit trigger, "pending development of the implementation of the model for perpetual positions", but no owner, date or deliverable for that model (A.3.2.2.1.1.1.2.1). Every reader takes it to mean "about now, but not forever"; in practice it lasts until someone writes the replacement, so it reads as standing permission for a future editor to change the section, not as a commitment.
- The document was added on 2025-06-07 (history of A.3.2.2.1.1.1.2.1). Its parent, [A.3.2.2.1.1.1.2 Perpetual Positions](/atlas?id=69fac7fa-6168-4b74-99cc-28b557826556), has said the model "will be specified in a future iteration of the Atlas" since 2025-08-22. As of 2026-12-02 "near term" has lasted about 18 months.
- Grove's two Pendle PT instances carry "RRC Framework Full Implementation Coverage: **Pending**" (A.6.1.1.2.2.6.1.3.1.4.3.1, A.6.1.1.2.2.6.1.3.1.4.4.1).

The CRRs the near-term treatment applies, for reference: 3% for Direct Ethena Exposures (A.3.2.2.1.1.1.2.1.1.1.1); 3% for Ethena assets lent against Ethena collateral (A.3.2.2.1.1.1.2.1.1.1.2.1); 4% for non-Ethena assets lent against Ethena collateral (A.3.2.2.1.1.1.2.1.1.1.2.2); 100% Instance Total CRR for Pendle Ethena Exposures more than six months from maturity (A.3.2.2.1.1.1.2.1.1.1.3.1) and for Pendle Ethena investments above 20% of a Prime's Allocation System Investments (A.3.2.2.1.1.1.2.1.1.1.3.3).

### What we found

#### Do the Ethena positions exist on-chain?

| Prime / instance | Atlas | On-chain now | History |
|---|---|---|---|
| Spark · USDe, sUSDe | A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2 | ALM proxy `0x1601…347E` holds 0 USDe, 80.9 sUSDe (dust), no sUSDe cooldown pending. Every rate limit is 0 since [tx 0x27b6…7cdd](https://etherscan.io/tx/0x27b63834490d97f77f6ccf34fe9e49953fb0413a73afd758572da3be92577cdd) (2026-09-14); the atlas states 0 too | Active 2025-01 to 2025-10. sUSDe peaked near 401M (month-end 2025-07); about 3.34B USDe passed through in and out. Flat since 2025-10 |
| Spark · Aave USDe | A.6.1.1.1.2.6.1.4.1.2.1 | 0 aEthUSDe; limits 0 (same tx) | Never held |
| Grove · USDe, sUSDe | A.6.1.1.2.2.6.1.3.1.4.1, A.6.1.1.2.2.6.1.3.1.4.2 | ALM proxy `0x491E…A44E` holds 0. Limits **live**: sUSDe deposit 250M max / 100M per day, USDe mint 250M USDC, burn 500M, cooldown unlimited — all from [tx 0x3937…27ed](https://etherscan.io/tx/0x39372da80325b306a02f93de009ecaffdd6e106b7cbd7f305ab7a39adbc527ed) (2025-08-11) | Never held USDe or sUSDe. Capacity, no position |
| Grove · PT-USDe, PT-sUSDe | A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4 (broker: FalconX) | 0 PT tokens. A 50M USDC transfer limit to the broker address `0xD94F…8036` (A.6.1.1.2.2.6.1.3.1.4.3.2.2.3), set in [tx 0xf559…8745](https://etherscan.io/tx/0xf5590375e7fd63002cc0f3b5613f42d2d7f35c24312b713c80b519afff998745) | Grove sent 25,000,000 USDC ([tx 0xa675…3fae](https://etherscan.io/tx/0xa6753b1623a6dad4c6df7d0bdefdcbcc99a8b3e52529fa608aeba1b720b23fae), 2025-11-24) and 24,999,000 USDC ([tx 0x45f8…11fa](https://etherscan.io/tx/0x45f8a63c48adb2bcbc867130753f801bc19c63b033a9a6d75e33cbcdf2a311fa), 2025-12-16) to the broker, plus two 1,000 USDC test sends; the broker forwarded each to `0x1157A207…`. No PT token has ever been transferred to Grove's ALM proxy (full transfer history scanned) |

Not checked: Spark's Arkis margin collateral entry for USDe/sUSDe, $500M exposure limit (A.6.1.1.1.3.7.2.2.2.12) — that exposure sits inside Arkis, not in Spark's proxy.

**In short.** The only Ethena exposure that may still exist is Grove's roughly 50M of Pendle PTs, held by the broker if at all, and not visible from any address the atlas lists. Two atlas gaps make it unverifiable:

- The PT instances' "Token Address" fields give the underlying assets, not a PT contract: USDe for PT-USDe (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1) and USDC for PT-sUSDe (A.6.1.1.2.2.6.1.3.1.4.4.2.2.1).
- No maturity is given, yet the CRR depends on it: the six-month rule (A.3.2.2.1.1.1.2.1.1.1.3.1) and the linear decay to the Direct Ethena CRR at maturity (A.3.2.2.1.1.1.2.1.1.1.3.2.4.1.1).

#### Are they controlled by Sky Core?

Indirectly only.

- The positions sit in each Prime's ALM proxy. `DEFAULT_ADMIN_ROLE` on Spark's proxy, controller and rate limits is held by `SPARK_SUBPROXY` `0x3300…f8c4` ([grant tx](https://etherscan.io/tx/0x242fc5c65e1f16331d4c8d93c1e0e55b5a8e04593c0c20e43d7d53b913f6eea1)); on Grove's by `GROVE_SUBPROXY` `0x1369…91ba` ([grant tx](https://etherscan.io/tx/0x1248f1afe95150e9b6dbe41aeb9219ae436d8109a53e2d2221b5f647dd4da1f9)). Grove's newer diamond AccessControls and RateLimits also grant it to `PAS_CONFIGURATOR` `0xb7e6…b929` ([grant tx](https://etherscan.io/tx/0x14e1678e7a9b28bb99373e5590e649c23cd9cf26bebb988e211521288e7fa2cf)).
- Sky Core's hold is the Root Control clause, Root Control · A.1.14.1.6 : "Sky Core retains, at all times, ultimate 'root-level' authority over Agents via Executive Vote". Not yet verified on-chain: that the Sky pause proxy is the controlling ward of both SubProxies.
- USDe, sUSDe, the minter and the cooldown are Ethena Labs contracts; Sky does not control them.
- For the PT route, once USDC reaches the broker neither Grove's admin nor Sky Core has on-chain control of the asset; that rests on the broker arrangement.

### Why it matters

The near-term treatment sets capital ratios for Ethena positions (A.3.2.2.1.1.1.2.1), and most of those positions no longer exist. The one that may, Grove's Pendle PT exposure, cannot be checked from the atlas: its instance documents give the underlying assets rather than a PT contract, and no maturity (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1), although the capital ratio depends on maturity (A.3.2.2.1.1.1.2.1.1.1.3.1). Because the model "near term" waits on has no owner or date, none of this is scheduled for review.

### Possible edit

- give the perpetual-positions model that ends the near-term treatment (A.3.2.2.1.1.1.2.1) an owner and a date;
- record the PT contract address and maturity in each of Grove's PT instances (A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4);
- mark Spark's closed Ethena instances as inactive, or remove them (A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2).

### Related work

- **Grove's PT rate limits:** RL#25 (Drafting) corrects Grove's Ethena PT-USDe and PT-sUSDe outflow Rate Limit IDs, and #1222 (Backlog) notes that the PT-sUSDe outflow limit is not configured on chain.
- **The pending proposal keeps "near term".** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) rewrites the Ethena treatment: it removes the maturity-decay documents, and the Pendle documents now only define when a 100% CRR applies. It also removes the neighbouring Ethena short-term/long-term clause (A.3.2.2.1.2.4.3). But it keeps "In the near term" (proposed A.3.2.2.1.1.1.2.1).

### Open follow-ups

- [ ] Find where Grove's PTs are custodied and their maturities.
- [ ] Verify the wards of `SPARK_SUBPROXY` and `GROVE_SUBPROXY`.
- [ ] Check Spark's Arkis USDe/sUSDe margin exposure.

---

## Non-circulating positions: the rule covers every ALM Proxy, and the table lists two

**Evidence:** atlas text only; no new chain read.

### What the atlas says

Circulating USDS Supply · A.3.5.3.2.1.1 ([link](/atlas?id=1b21d050-e42d-4c93-925e-81f099d42028)) subtracts Non-Circulating Balances from total USDS and Dai. Item 3 of that list:

> 3. USDS and Dai held by an Agent in its ALM Proxy on any blockchain, or deployed by an Agent from its ALM Proxy into Peg Stability Modules, Basins, lending protocols, or liquidity pools;

- **The Active Data is the list.** The positions that actually count are Active Data, in A.3.5.3.2.1.1.1.0.6.1.
- **The rule bounds what can be added.** A position may be added only if it falls inside one of the rule's categories (A.3.5.3.2.1.1).
- **The supply is published.** The Core Council Risk Advisor publishes the supply and each balance at `financial.skyeco.com/usds/supply`.

### What we found

#### The table

Whether each omitted proxy holds a balance is a chain question this entry does not answer. The rule itself already makes those balances non-circulating (A.3.5.3.2.1.1, item 3); the gap is that the Active Data table is an incomplete list of them.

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
- **Missing Unichain PSM3.** There is no Spark Unichain PSM3 row, though the resting ASC calculation does name one: "USDC in the PSM3 on Base, Arbitrum, Unichain, Optimism" (A.3.3.2.2.1.1.1). That list is USDC, a different balance from the USDS and Dai this table tracks, but it is the atlas acknowledging a Unichain PSM3 that the non-circulating table has no row for.
- **The pattern.** SubProxies are listed in full. ALM Proxies are the category the rule added (A.3.5.3.2.1.1), and the table only partly fills it.

### Why it matters

The target backstop is 1.5% of circulating supply (A.3.5.3.2.1). If the published supply is computed from the table's rows, an omitted proxy that holds USDS or Dai would overstate circulating supply and so the target. Whether any omitted proxy holds USDS or Dai was not checked, so the size of the effect, if any, is unknown.

### Possible edit

- reconcile the table (A.3.5.3.2.1.1.1.0.6.1) to item 3, with a row, or an explicit zero, for each Prime ALM Proxy on each chain where one is deployed;
- include PSM3 reserves on Unichain;
- use the dashboard at `financial.skyeco.com` as the check that the Active Data and the published supply use the same rows.

### Related work

- **The two-row table was a scoping choice.** [private #868](https://github.com/soterlabs/next-gen-atlas-private/issues/868) (closed) asked how ALM Proxies count. Its fix created this rule and table, and listed only the Spark and Osero deployments the Core Council Risk Advisor tracked at the time (A.3.5.3.2.1.1.1.0.6.1).
- **New proxies without rows:** [public #407](https://github.com/sky-ecosystem/next-gen-atlas/pull/407) and [public #410](https://github.com/sky-ecosystem/next-gen-atlas/pull/410) (open) add Spark Savings ALM Proxies on Ethereum and X Layer, with no row here.

### Open follow-ups

- [ ] Read each omitted ALM Proxy's USDS and Dai balance to size the overstatement.

---

## Stale name: "Stars" in the srUSDS yield formula

**Evidence:** atlas text only; no chain read.

### What the atlas says

Monthly srUSDS yield formula · A.3.2.2.4.2.3.2 ([link](/atlas?id=cb9bb5b1-50a7-49d8-8ff6-27269061f87e)) uses "Total Interest Paid by Stars on ESRC Portion". The rest of the Scope says Prime Agent.

### What we found

The term is left over from before the rename to Prime Agents. No srUSDS deployment was found (see the risk capital paths entry), so the formula is not in use yet.

### Why it matters

Not a broken mechanism. It is the formula that will set srUSDS yield once srUSDS launches (A.3.2.2.4.2.3.2), and it should use the current term.

### Possible edit

- replace "Stars" with "Prime Agents" in A.3.2.2.4.2.3.2.

### Related work

- **Not tracked.** [public #280](https://github.com/sky-ecosystem/next-gen-atlas/pull/280) (merged) edited this document and left "Stars" in place. Drafted as issue F.

### Open follow-ups

None.
