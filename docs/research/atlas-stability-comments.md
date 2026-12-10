# Draft comments for related PRs and issues

Short notes to post on work that already covers part of a finding in the [Atlas Stability Scope review](atlas-stability-log.md). Each point is about a line or document that PR or issue edits. Related points that it does not edit are drafted as separate issues in [atlas-stability-issues.md](atlas-stability-issues.md). Atlas text is as of public commit `3258eea`. Comments for the public repository never mention the private repository.

---

## 1. soterlabs/next-gen-atlas-private#883 (also #893): Encumbrance Ratio breach consequences

*Posted 2026-12-08: [comment on #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883#issuecomment-7521618831).*

**The sentence this PR appends to the Short-Term Exemption conflicts with public #403.**

- This PR adds to Short-Term Exemption (A.3.2.2.7.2.1.1.7): "This exemption covers **financial penalties only**." The exemption's existing text says calculated penalties "will not be formally assessed against Prime Agents".
- [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403), in the 2026-12-07 proposal, adds to A.3.2.2.6.2.2: "Breaches of Risk Capital requirements caused by the start of a phase of the CRR Phase-In Plan **are subject to the penalties specified in A.3.2.2.7.2**". Those include the financial penalties (A.3.2.2.7.2.1.1.4, A.3.2.2.7.2.1.1.5).

If both merge, a Phase-In breach is both penalised (A.3.2.2.6.2.2) and exempt from financial penalties (A.3.2.2.7.2.1.1.7). Since this PR is already redefining what the exemption covers, it could say whether Phase-In breaches are carved out of it.

**Follow-up reply** (posted 2026-12-08: [reply on #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883#issuecomment-7521902301)): On a closer read this is less a conflict than a question of intent. #403's sentence points to the penalties "specified in A.3.2.2.7.2", and A.3.2.2.7.2 includes the Short-Term Exemption (A.3.2.2.7.2.1.1.7). With this PR, a Phase-In breach would therefore have its financial penalty calculated but not paid, while the Operating Restrictions (A.3.2.2.7.2.1.1.8) apply in full. That reads consistently. The open question is only whether #403 meant Phase-In penalties to be payable.

---

## 2. sky-ecosystem/next-gen-atlas#403: CRR Phase-In Plan and CORE

Dropped: no point was strong enough to post.

---

## 3. soterlabs/next-gen-atlas-private#154: Chainlink Automation stream

*Posted 2026-12-08: [comment on #154](https://github.com/soterlabs/next-gen-atlas-private/issues/154#issuecomment-7522393419).*

On-chain detail for A.3.7.1.4.1 and the open questions above. Everything was read at Ethereum block 26,586,438 (8 December 2026).

**The stream ended on 23 May 2026, not 29 May.**
- According to `awards(32)` on `MCD_VEST_DAI` ([Etherscan](https://etherscan.io/address/0xa4c22f0e25C6630B2017979AcF1f865e94695C4b#readContract)), the award to Chainlink's payment adapter ran from 2023-05-24 to 2026-05-23.
- According to the same read, it paid DAI, not the USDS that A.3.7.1.4.1 names, and it was drawn in full: 1,644,000 of 1,644,000.
- According to the adapter's `treasury()` ([Etherscan](https://etherscan.io/address/0xfb5e1d841bda584af789bdfabe3c6419140ec065#readContract)), it pays a top-up contract whose `keeperRegistry()` is the Chainlink Automation registry. That is how this award is identified as Chainlink's.
- According to a read of every award in `MCD_VEST_DAI` (41) and `MCD_VEST_USDS` (3), no other award pays this adapter.

**@Coolcatcatio, on "the Chainlink lane remains active onchain": the lane is still registered, but its upkeep has been idle since early August.**
- According to `numNetworks()` and `networkAt()` on `CRON_SEQUENCER` ([Etherscan](https://etherscan.io/address/0x238b4E35dAed6100C6162fAE4510261f88996EC9#readContract)), the sequencer still lists two networks, `SKY` and `CHAINLINK`.
- According to `getUpkeep` on the Chainlink Automation registry ([Etherscan](https://etherscan.io/address/0x6593c7de001fc8542bb1703532ee1e5aa0d458fd#readContract); [upkeep page](https://automation.chain.link/mainnet/54617870736745152906494510799239970615562458165653206109311709851388548258865)), the upkeep last performed at block 25,690,080, around 6 August 2026. It still holds 2,723.9 LINK and is not paused.

**The chain fits Dumitru's expectation that TechOps replaces Chainlink.**
- According to Blockscout ([`CRON_ORACLE_JOB` transactions](https://eth.blockscout.com/address/0xe717Ec34b2707fc8c226b34be5eae8482d06ED03?tab=txs)), the last 50 `work` calls to the oracle job, from 17 October to 4 December 2026, all came from one address, `0x39C9fb0257C054609DE6ea4f68391f072B860de3`.
- That address is probably TechOps' `SKY` lane (A.3.7.1.4.2). Neither the chain nor the atlas confirms whose it is, and the other eight jobs were not checked.

**@aa-lex, for the check-in with Vamsi**, three questions the chain does not answer:
1. Has Chainlink's work moved to the Chainlink Runtime Environment, and if so, does it still call the sequencer's jobs from a different address?
2. What happens to the 2,723.9 LINK left in the old upkeep?
3. Is a new payment arrangement coming, or has the Chainlink lane ended? A.3.7.1.4.1 should then either record the new terms or be removed.

---

## 4. soterlabs/next-gen-atlas-private#1091: loss absorption order

*Posted 2026-12-08 as inline comments: [4.1](https://github.com/soterlabs/next-gen-atlas-private/pull/1091#discussion_r4843674158), [4.2](https://github.com/soterlabs/next-gen-atlas-private/pull/1091#discussion_r4843804583).*

Two points on the two documents this PR rewrites.

**1. Step 3 will often be zero.** The new order counts "The Sky Surplus Buffer, to the extent it is positive" (A.3.7.1.6). By design, the Kicker keeps transferring until the buffer reaches about −200 million: khump is −200 million and kbump is 6,000 (A.3.5.2). So in ordinary operation the buffer is often negative, and the haircut on other Genesis Agents follows straight after the failing Prime's own Genesis Capital. It may be worth saying so, so that readers do not count the buffer as a layer.

**2. The rewritten A.3.7.1.6.2 keeps two statements that do not match the deployed system.** Read at Ethereum block 26,586,551 (8 December 2026).

**"the SKY Backstop … is activated. The SKY mint must be sized to cover the remaining loss."** (A.3.7.1.6.2) On-chain, debt auctions are switched off:
- According to `sump()` and `dump()` on `MCD_VOW` ([Etherscan](https://etherscan.io/address/0xA950524441892A31ebddF91d3cEEFa04Bf454466#readContract)), `sump` is 2²⁵⁶−1 and `dump` is 0, so no debt auction can start.
- According to `gem()` on `MCD_FLOP` ([Etherscan](https://etherscan.io/address/0xA41B6EF151E06da0e34B009B86E828308986736D#readContract)), the debt auction mints MKR, not SKY.
- According to `wards()` on `SKY` ([Etherscan](https://etherscan.io/address/0x56072C95FAA701256059aa122697B133aDEd9279#readContract)), `MCD_FLOP` has no right to mint SKY.

Activating the SKY Backstop would need an Executive Vote first because the above parameters prevent a debt auction from starting.

**"Sky will then distribute 24 billion SKY"** (A.3.7.1.6.2). The figure has no stated basis. It matches the original supply, legacy MKR times the 24,000 conversion ratio (A.4.1.2.2.1), and is about the whole of today's supply: 23.44 billion, according to `totalSupply()` on `SKY`.

Since this PR is rewriting this paragraph, it could say that activation needs a vote, and either derive the airdrop figure or drop it.

---

## 5. soterlabs/next-gen-atlas-private#341: obsolete A.3.4 subsections

*Posted 2026-12-08: [comment on #341](https://github.com/soterlabs/next-gen-atlas-private/issues/341#issuecomment-7523563722).*

Noticed this because after reading thru Stability Scope and doing further research with Claude there may be leftover work for closing up some Arranged Strucutres. 

 I'm currently unsure what happened to the funds remaining the the Andromeda and Clydesdale Arranged structures. Best I can tell is there is potentially still a few million in each? Or am I missing something. My thought now is I might be wrong but in that case a forum post explaining where funds went might be pertinent.

**Two Arranged Structures still hold Sky's money and have no Arranger, so A.3.4.1 to A.3.4.3 are not obsolete for them yet.**

"Arrangers are obsolete" holds for new allocations, which now go through Primes. It does not yet hold for two legacy structures whose Arrangers left while money remained off-chain.

- **Andromeda (RWA015-A).** The atlas itself calls it "the Andromeda RWA Arranged Structure" (A.3.3.2.7.2.1).
  - According to Steakhouse's Andromeda ledger ([dashboard](https://docs.google.com/spreadsheets/d/1DUpAMtRf4iZqgIPQfgyK8Mm0zyFo-tO_4JddCowRGnI)), TACO Foundation held $2,999,304 at 2025-06-30. Most of it is a reserve for an indemnity that runs to about June 2027.
  - No statement of accounts has been published since. According to the Q4 2025 to Q2 2026 RWA reports ([Q2 2026](https://forum.skyeco.com/t/real-world-asset-report-2026-q2/28127)), roughly $3M "will be held in the structure", with no new figure.
  - Its Arranger, BlockTower (now Arca), terminated its agreement as of 2025-03-31, according to the [Andromeda forum thread](https://forum.skyeco.com/t/project-andromeda-risk-legal-assessment/20969/16).
- **Clydesdale (RWA007-A), with Coinbase Custody (RWA014-A).**
  - According to Monetalis's final consolidated report ([IPFS](https://gateway.pinata.cloud/ipfs/QmV3j1qsKyWoKY7qXpVh65ZfR97ig8vxr7D1X3niZKv8yA)), the two held $6,448,800.25 at 2024-09-30.
  - The trustee, James Asset (PTC) Limited, went into voluntary liquidation on 2024-10-25, according to the [Clydesdale Vault HQ thread](https://forum.skyeco.com/t/clydesdale-vault-hq/17923/99). According to [OffshoreAlert](https://www.offshorealert.com/james-asset-ptc-ltd-v-rwa-foundation-et-al-fixed-date-claim-form-voluntary-liquidation-court-sanction/), the joint liquidators filed in the BVI High Court on 2026-09-30, concerning James Asset Trusts 1 to 3.
  - According to our scan of transfers from 2024-10-01 to block 26,549,691, nothing has come back to either vault's urn, conduits or jar, which is the route the 2024 Wind-down Resolution named.

**Why this matters for the removal.**

- A.3.4.2 ("Arranged Structures must have an Agent owner") and A.3.4.3 ("Every Arranged Structure must have a designated Arranger responsible for conducting ongoing reporting") are the only atlas text that makes anyone responsible for these structures. Neither structure meets them today (A.3.4.2, A.3.4.3).
- This has happened once before. Until [next-gen-atlas#30](https://github.com/sky-ecosystem/next-gen-atlas/pull/30) (merged 2025-07-18), the Arranger list (A.3.4.3.2.1) said that "the Clydesdale RWA Arranged Structure must be wound down by the Stability Facilitator". Replacing the list with "No current active Arrangers." deleted that rule, and nothing replaced it.

**Suggestion.** Before A.3.4.1 to A.3.4.4 are removed, assign reporting and wind-down for any Arranged Structure that still holds assets. For example, the Core Facilitator could report on them quarterly and wind them down, with residual assets returning to Sky Core, as A.1.14.5.3 provides for terminated Prime Agents. The Arranger sections can then go.

---

## 6. Redline's Potential Mistakes tracker: three Stability Scope rows

Posted on 2026-12-10 as comments on the [Findings](https://app.notion.com/p/41dd79b5de388194834fc4c2af3287b0) rows. The log now lists these points under *Already being addressed elsewhere*.

**[A.3.2.2.1.2.2.1#structural](https://app.notion.com/p/41dd79b5de3881a0983cc938af6a0b37) (cap of 30).** Raising the cap exposes the 6.7× jump at a rating of 50 (A.3.2.2.1.2.3.4); the reference code's medium branch fixes the ratings at 25 and 50, where the prose uses the actual rating (A.3.2.2.1.2.3.3.1.5.1 vs A.3.2.2.1.2.3.4); #403 leaves both unchanged.

**[A.3.2.2.1.2.4.2.2.2#numeric](https://app.notion.com/p/41dd79b5de388196a94dd60864e88ebc) (Effective Age units).** #403 renumbers the document to A.3.2.2.1.2.4.1.2.2, so the row's Doc No will go stale.

**[A.3.3.2.3.1#contradiction](https://app.notion.com/p/41dd79b5de388185ab0ff2afabca94c4) (buffer as "a subset of ASC").** A.3.3.1.3.3 and A.3.3.1.2 define the buffer as USDS, so the fix is to delete "a subset of ASC" in A.3.3.2.3.1, not to change A.3.3.1.1; the buffer also has no monitor and no penalty (A.3.3.2.3.2), and the ASC tool (A.3.3.2.2.2.1) does not cover it.
