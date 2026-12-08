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

**Before removing A.3.4.1 and A.3.4.2, check whether any legacy structure is still an Arranged Structure.**

- Andromeda is "not currently operational" with a zero debt ceiling, yet the atlas says it is "currently being transitioned to Grove" (A.3.3.2.7.2.1).
- Other legacy RWA "must stay for as long as necessary" (A.3.3.2.7.2.2).

If any of these is still an Arranged Structure, removing A.3.4.1 and A.3.4.2 would leave it without a definition. If none is, the Andromeda sentence could be settled in the same edit.
