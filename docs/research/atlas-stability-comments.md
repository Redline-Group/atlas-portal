# Draft comments for related PRs and issues

Short notes to post on work that already covers part of a finding in the [Atlas Stability Scope review](atlas-stability-log.md). Each point is about a line or document that PR or issue edits. Related points that it does not edit are drafted as separate issues in [atlas-stability-issues.md](atlas-stability-issues.md). Atlas text is as of public commit `3258eea`. Comments for the public repository never mention the private repository.

---

## 1. soterlabs/next-gen-atlas-private#883 (also #893): Encumbrance Ratio breach consequences

*Posted 2026-12-08: [comment on #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883#issuecomment-7521618831).*

**The sentence this PR appends to the Short-Term Exemption conflicts with public #403.**

- This PR adds to Short-Term Exemption (A.3.2.2.7.2.1.1.7): "This exemption covers **financial penalties only**." The exemption's existing text says calculated penalties "will not be formally assessed against Prime Agents".
- [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403), in the 2026-12-07 proposal, adds to A.3.2.2.6.2.2: "Breaches of Risk Capital requirements caused by the start of a phase of the CRR Phase-In Plan **are subject to the penalties specified in A.3.2.2.7.2**". Those include the financial penalties (A.3.2.2.7.2.1.1.4, A.3.2.2.7.2.1.1.5).

If both merge, a Phase-In breach is both penalised (A.3.2.2.6.2.2) and exempt from financial penalties (A.3.2.2.7.2.1.1.7). Since this PR is already redefining what the exemption covers, it could say whether Phase-In breaches are carved out of it.

**Follow-up reply (not posted):** On a closer read this is less a conflict than a question of intent. #403's sentence points to the penalties "specified in A.3.2.2.7.2", and A.3.2.2.7.2 includes the Short-Term Exemption (A.3.2.2.7.2.1.1.7). With this PR, a Phase-In breach would therefore have its financial penalty calculated but not paid, while the Operating Restrictions (A.3.2.2.7.2.1.1.8) apply in full. That reads consistently. The open question is only whether #403 meant Phase-In penalties to be payable.

---

## 2. sky-ecosystem/next-gen-atlas#403: CRR Phase-In Plan and CORE

**1. While the Short-Term Exemption stands, the new Phase-In exception may change little.**

- This PR adds to A.3.2.2.6.2.2: "This does not apply to changes in CRR made by A.3.2.2.1.4 - CRR Phase-In Plan. Breaches of Risk Capital requirements caused by the start of a phase of the CRR Phase-In Plan are subject to the penalties specified in A.3.2.2.7.2".
- A.3.2.2.7.2 includes the Short-Term Exemption (A.3.2.2.7.2.1.1.7), which this PR leaves unchanged: calculated penalties "will not be formally assessed against Prime Agents, and consequently, Prime Agents will not be required to make payment for these penalties".

So a Phase-In breach's financial penalty would be calculated and not paid, as for any other breach (A.3.2.2.7.2.1.1.7). And if "This does not apply" covers the whole of A.3.2.2.6.2.2, Phase-In breaches also lose the sentence that Operational GovOps "must reduce the exposure" when a Prime does not supply capital in good faith (A.3.2.2.6.2.2). If the intent is for Phase-In breaches to carry a real consequence, it may be worth saying how the exception interacts with the exemption.

**2. The edited Perpetual Positions text keeps an open-ended "near term", and its Pendle rule cannot be applied to Grove's PTs (A.3.2.2.1.1.1.2.1).**

- This PR edits Near-Term Treatment (A.3.2.2.1.1.1.2.1) but keeps "In the near term pending development…". The document has no date or trigger and has stood since 2025-06-07. Its parent still defers the model to "a future iteration of the Atlas" (A.3.2.2.1.1.1.2).
- It rewrites Pendle Ethena Exposures to "define the cases in which Pendle Ethena Exposures require a 100% CRR". The case it keeps depends on maturity: "more than six (6) months to maturity require 100% Instance Total CRR" (A.3.2.2.1.1.1.2.1.1.1.3.1).
- Grove's two PT instances record no maturity and no PT contract. Their "Token Address" fields give the underlying assets, USDe and USDC (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1, A.6.1.1.2.2.6.1.3.1.4.4.2.2.1). So nobody can tell from the atlas whether the 100% case applies to them.

---

## 3. soterlabs/next-gen-atlas-private#154: Chainlink Automation stream

On-chain detail for A.3.7.1.4.1, read at Ethereum block 26,556,505:

- **The stream has ended.** It is `MCD_VEST_DAI` award 32, paying the Chainlink `NetworkPaymentAdapter` `0xfb5e1d841bda584af789bdfabe3c6419140ec065`.
  - It ran 2023-05-24 to 2026-05-23, not from 29 May as the document says.
  - It paid DAI, not USDS.
  - It was drawn in full: 1,644,000.
  - Neither vest contract holds a newer award, and the top-up contract `0xbe1ce564574377acb17c2b7628e4f6dd38067a55` holds 0 LINK, DAI and USDS.
- **The upkeep stopped in August.** It is on registry `0x6593c7de001fc8542bb1703532ee1e5aa0d458fd`, still holds 2,723.9 LINK and is not paused. It last performed at block 25,690,080, around 2026-08-06. That fits the move to the Chainlink Runtime Environment described above. If so, A.3.7.1.4.1 should name the new product and how it is paid.
- **Removing Chainlink would leave one keeper.** `CRON_ORACLE_JOB` was worked five times between 2026-11-24 and 2026-11-28, each time by the same address, `0x39C9fb0257C054609DE6ea4f68391f072B860de3`, probably TechOps' `SKY` lane (A.3.7.1.4.2). If the fix removes the Chainlink document, A.3.7.1.4.2 becomes the only provider listed. It would also be the only one running, if the other eight jobs match (not checked).

---

## 4. soterlabs/next-gen-atlas-private#1091: loss absorption order

Two points on the two documents this PR rewrites.

**1. Step 3 will often be zero.** The new order counts "The Sky Surplus Buffer, to the extent it is positive" (A.3.7.1.6). By design, the Kicker keeps transferring until the buffer reaches about −200 million: khump is −200 million and kbump is 6,000 (A.3.5.2). So in ordinary operation the buffer is often negative, and the haircut on other Genesis Agents follows straight after the failing Prime's own Genesis Capital. It may be worth saying so, so that readers do not count the buffer as a layer.

**2. The rewritten A.3.7.1.6.2 keeps two statements that do not match the deployed system.**

- "the SKY Backstop … is activated. The SKY mint must be sized to cover the remaining loss." (A.3.7.1.6.2) On-chain (Ethereum block 26,556,386), debt auctions are switched off:
  - `MCD_VOW.sump` is 2²⁵⁶−1 and `dump` is 0, so no auction can start;
  - `MCD_FLOP.gem` is MKR, not SKY;
  - `SKY.wards(MCD_FLOP)` is 0, so the auction cannot mint SKY (contrast A.3.6, "will automatically generate and sell SKY").

  Activating the SKY Backstop would need an Executive Vote first.
- "Sky will then distribute 24 billion SKY". The figure has no stated basis. It matches the original supply: legacy MKR times the 24,000 conversion ratio (A.4.1.2.2.1). It is not tied to today's supply, which has been burned down since (A.4.1.2.2.3).

Since this PR is rewriting that document, it could say that activation needs a vote, and either derive the airdrop figure or drop it.

---

## 5. soterlabs/next-gen-atlas-private#341: obsolete A.3.4 subsections

**Before removing A.3.4.1 and A.3.4.2, check whether any legacy structure is still an Arranged Structure.**

- Andromeda is "not currently operational" with a zero debt ceiling, yet the atlas says it is "currently being transitioned to Grove" (A.3.3.2.7.2.1).
- Other legacy RWA "must stay for as long as necessary" (A.3.3.2.7.2.2).

If any of these is still an Arranged Structure, removing A.3.4.1 and A.3.4.2 would leave it without a definition. If none is, the Andromeda sentence could be settled in the same edit.
