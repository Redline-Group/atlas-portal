# Draft comments for related PRs and issues

Short notes to post on work that already covers part of a finding in the [Atlas Stability Scope review](atlas-stability-log.md). Each adds only what that PR or issue does not already say. Atlas text is as of public commit `3258eea`. Nothing here has been posted.

---

## 1. soterlabs/next-gen-atlas-private#883 (also applies to #893): Encumbrance Ratio breach consequences

From a read of the Stability Scope, four points sit in the same penalty documents. None of them blocks this PR.

- **Exactly 103% is in no band.** Low Severity is "greater than or equal to 100% but less than 103%" (A.3.2.2.7.2.1.1.2.1) and High Severity is "greater than 103%" (A.3.2.2.7.2.1.1.2.2). Flag 6 notes the agreed text said "at or above 103%"; adopting it would close the gap.
- **Two actors calculate the same penalty.** The Core Executor Agents (A.3.2.2.7.2.1.1.6) and Core GovOps (A.3.2.2.7.2.1.1.7, and A.3.2.2.7.1 for applying it). A.3.2.2.7.2.1.1.9 adds the Fortification Foundation as a third decision-maker in the same chain.
- **Step-in rights overlap with conservatorship, which has its own vote rule.** Conservatorship and accord termination are escalated to an Executive Vote (A.3.2.2.7.2.3.1), and the next document resolves escalated matters by a Governance Poll (A.3.2.2.7.2.3.2). It would help to say which route the Foundation's step-in rights follow.
- **Public PR #403 adds a conflicting sentence.** [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) makes CRR Phase-In breaches "subject to the penalties specified in A.3.2.2.7.2" inside A.3.2.2.6.2.2, while the Short-Term Exemption (A.3.2.2.7.2.1.1.7) still waives payment. Since this PR already amends the exemption, it may be the place to say which one wins.

---

## 2. sky-ecosystem/next-gen-atlas#403: CRR Phase-In Plan and CORE

Three points from a Stability Scope read that this proposal touches but leaves open.

- **A.3.2.2.6.2.2 now contradicts its own title.** The title still reads "No Penalties For Changes In Methodology Or Governance Parameters In Near Term", and the new body says Phase-In breaches "are subject to the penalties specified in A.3.2.2.7.2". The Short-Term Exemption (A.3.2.2.7.2.1.1.7), unchanged here, still says no calculated penalty is assessed. Which governs?
- **The remaining formula defects are unchanged.** These matter once Phase 7 makes the A.3.2.2.1 CRRs bind again:
  - both risk ratings are capped at 30 (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1), so the High (above 50) and Extreme (above 75) branches of the reference code never run, including the 100% Extreme result (A.3.2.2.1.2.3.4);
  - a root backdoor, rated 100 (A.3.2.2.1.3.1.2.3), lands in Medium after the cap;
  - Effective Age is used as a 0–1 weight for Legal Recourse Assets (A.3.2.2.1.2.4.2.2, renumbered here to A.3.2.2.1.2.4.1.2.2), but it is imported from a value measured in months (A.3.2.2.1.2.2.4.3.1), with no stated conversion;
  - the medium branch of the reference code fixes the rating at 25 and 50 instead of passing the actual rating (A.3.2.2.1.2.3.4).
- **"Near term" stays open-ended.** Removing the Ethena short-term/long-term document (A.3.2.2.1.2.4.3) is welcome, but "In the near term pending development…" (A.3.2.2.1.1.1.2.1) keeps no date or trigger, and its parent still defers the model to "a future iteration". The Pendle 100% CRR still depends on time to maturity (now A.3.2.2.1.1.1.2.1.1.1.3.1), yet Grove's PT instances record neither a PT contract nor a maturity (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1, A.6.1.1.2.2.6.1.3.1.4.4.2.2.1).

---

## 3. soterlabs/next-gen-atlas-private#154: Chainlink Automation stream

On-chain detail for this issue, read at Ethereum block 26,556,505:

- **The stream has ended.** It is `MCD_VEST_DAI` award 32, paying the Chainlink `NetworkPaymentAdapter` `0xfb5e1d841bda584af789bdfabe3c6419140ec065`.
  - It ran 2023-05-24 to 2026-05-23, not from 29 May (A.3.7.1.4.1).
  - It paid DAI, not USDS.
  - It was drawn in full: 1,644,000.
  - Neither vest contract holds a newer award, and the top-up contract `0xbe1ce564574377acb17c2b7628e4f6dd38067a55` holds 0 LINK, DAI and USDS.
- **The upkeep stopped in August.** It is on registry `0x6593c7de001fc8542bb1703532ee1e5aa0d458fd`, still holds 2,723.9 LINK and is not paused. It last performed at block 25,690,080, around 2026-08-06. That fits the move to the Chainlink Runtime Environment Vamsi describes above. If so, A.3.7.1.4.1 should name the new product and how it is paid.
- **In practice, one keeper.** `CRON_ORACLE_JOB` was worked five times between 2026-11-24 and 2026-11-28, each time by `0x39C9fb0257C054609DE6ea4f68391f072B860de3`, probably TechOps' `SKY` lane (A.3.7.1.4.2). The other eight jobs were not checked.
- **The other two 2023 awards.** Awards 30 and 31, from the same batch, stopped with about 1.10M DAI unclaimed, and their adapters have no treasury set. They are probably Gelato and Keep3r, which PR #25 removed; this was not verified on-chain.

**Suggestion for the edit:** record the dss-cron Sequencer `0x238b4E35dAed6100C6162fAE4510261f88996EC9`, its nine jobs, each network's keeper or upkeep address and each payment stream as Active Data. Then keeper funding and liveness (A.3.7.1.4) can be checked from the atlas.

---

## 4. soterlabs/next-gen-atlas-private#1091 (with #1079): loss absorption order

Notes on the Surplus Buffer sign, which this PR and #1079 address between them:

- **In ordinary operation, step 3 is often zero.** "Surplus Buffer, to the extent it is positive" fixes the sign problem. But the Kicker keeps transferring until the buffer reaches about −200 million: khump is −200 million and kbump is 6,000 (A.3.5.2). It may be worth saying so, so readers do not count the buffer as a loss layer when it is negative.
- **The trigger has the same wording issue.** The Genesis Capital Backstop still triggers on losses that "cannot be absorbed by the Sky Surplus Buffer" (A.3.7.1.6). The same "to the extent it is positive" reading could apply there.
- **#1079 removes the other half.** It deletes "Allocated Genesis Capital is the negative of the Surplus Buffer" (A.3.5.3.1.3). After that, the backstop's size no longer depends on the buffer's sign. If both merge, the contradiction is gone; if only one does, it stays.
- **One month of phase-out can go below the threshold.** If all nine agents were eligible, one month's base plus additional amounts would be 9 million plus nine tenths of the excess over 125 million (A.3.7.1.6.6.2.2). Below about 90 million of excess, that would take the measure under 125 million, where phase-out pauses (A.3.7.1.6.6.2.1.1). This assumes each agent's Genesis Capital falls by the full amount. #1079 renames the measure but leaves the arithmetic unchanged.

---

## 5. soterlabs/next-gen-atlas-private#341: obsolete A.3.4 subsections

Agree with removal. Three related points:

- **Removing A.3.4.3 also removes the Makerburn/Daistats reporting rule** (A.3.4.3.3.2), which names dashboards that no longer apply.
- **Check for remaining Arranged Structures first.** Andromeda is "not currently operational" with a zero debt ceiling, yet still "currently being transitioned to Grove" (A.3.3.2.7.2.1). Other legacy RWA "must stay for as long as necessary" (A.3.3.2.7.2.2). It is worth confirming that none of these is still an Arranged Structure before A.3.4.1 and A.3.4.2 are reviewed. The Andromeda wording could be settled in the same edit.
- **A nearby stale name.** The srUSDS yield formula still says "Total Interest Paid by Stars on ESRC Portion" (A.3.2.2.4.2.3.2). It could be fixed in the same cleanup.
