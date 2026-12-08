# Draft issues

Points from the [Atlas Stability Scope review](atlas-stability-log.md) that relate to an open PR or issue but are not about anything it edits. Each is drafted as its own issue, for `soterlabs/next-gen-atlas-private`. Atlas text is as of public commit `3258eea`. Nothing here has been filed.

---

## A. Risk Capital penalties: a gap at exactly 103%, an unclear calculating actor, and two vote routes for conservatorship

Three points in the Risk Capital penalty documents (A.3.2.2.7). Private PR #883 builds on these documents but does not edit them.

**1. An Encumbrance Ratio of exactly 103% is in neither breach band.**

- Low Severity Breach Definition (A.3.2.2.7.2.1.1.2.1): "greater than or equal to 100% but **less than 103%**"
- High Severity Breach Definition (A.3.2.2.7.2.1.1.2.2): "**greater than 103%**"

At exactly 103% neither applies, so no penalty schedule covers it. Flag 6 of #883 notes the agreed text was "at or above 103%"; that wording would close the gap.

**2. Who calculates penalties is unclear.**

- Collection Of Penalties (A.3.2.2.7.2.1.1.6): "Penalties are calculated by the **Core Executor Agents** as part of the Monthly Settlement Cycle."
- Short-Term Exemption (A.3.2.2.7.2.1.1.7): "penalties … will be calculated by **Core GovOps** once the infrastructure is in place to do so"
- Monitoring As Part Of Settlement Cycle (A.3.2.2.7.1): if Core GovOps "detects that Risk Capital requirements were violated, it applies the penalty mechanisms"

These may be consistent: Core GovOps during the exemption, the Core Executor Agents afterwards, and Core GovOps applying rather than calculating. But the atlas does not say so. When the exemption ends (A.3.2.2.7.2.1.1.7), it should be clear who produces the number (A.3.2.2.7.2.1.1.6).

**3. Conservatorship goes to an Executive Vote in two documents and to a Governance Poll in a third.**

- Conservatorship (A.3.2.2.7.2.1.4): "requires an expedited **Executive Vote**"
- Triggers For Escalation (A.3.2.2.7.2.3.1): conservatorship and Executor Accord termination "must always be escalated to a Sky Governance **Executive Vote**"
- Sky Governance Process (A.3.2.2.7.2.3.2): "Once a matter has been escalated to Sky Governance … Sky Governance then acts through a **Governance Poll** to determine its resolution of the matter."

**Possible edit:** make the High Severity band "at or above 103%" (A.3.2.2.7.2.1.1.2.2). Name the calculating actor once, in A.3.2.2.7.2.1.1.6, and say whether A.3.2.2.7.2.1.1.7 is a temporary exception to it. Say in A.3.2.2.7.2.3.2 that the two extraordinary remedies are decided by Executive Vote, not by Governance Poll.

---

## B. Risk Capital formula defects that public PR #403 leaves in place

Public PR [sky-ecosystem/next-gen-atlas#403](https://github.com/sky-ecosystem/next-gen-atlas/pull/403) replaces the lending-market financial model. It leaves the smart-contract and administrative methodology untouched, and only renumbers the Legal Recourse Asset documents. Those CRRs bind again once the Phase-In Plan ends.

**1. The rating cap makes the High and Extreme bands unreachable.**

- Smart Contract Risk Rating (A.3.2.2.1.2.2): `SCRR = min(CAP, (SR + CCR) × LAF × AF)`, with CAP at 30 (A.3.2.2.1.2.2.1). The Administrative Risk Rating uses the same cap (A.3.2.2.1.3.1.1).
- The reference implementation (A.3.2.2.1.2.3.4) defines Low (at or below 25), Medium (to 50), High (to 75) and Extreme (above 75, which forces a 100% capital ratio).

A rating can never exceed 30, so the High and Extreme branches, including the 100% result, never run. A root backdoor, with a starting administrative rating of 100 (A.3.2.2.1.3.1.2.3), lands in Medium.

**2. Effective Age is used as a 0–1 weight but defined in months.**

- Legal Recourse Assets (A.3.2.2.1.2.4.2.2): `Exposure = Equivalent Loss * Effective Age + Raw Exposure * (1 - Effective Age)`. This only works if Effective Age is between 0 and 1.
- It is imported from A.3.2.2.1.2.2.4.3, where contract age "is the average age, in months" (A.3.2.2.1.2.2.4.3.1). The Legal Recourse Asset document caps it at "one (1) year" (A.3.2.2.1.2.4.2.2.2), with no stated conversion.

Left in months, a 3-month-old contract at the TVL threshold gives 3 × ln 2 ≈ 2.08, and the raw-exposure term goes negative.

**3. The reference code fixes the rating the prose varies.** In the prose, thresholds depend on the actual rating: `x_start(r) = i × (r_i − r)` (A.3.2.2.1.2.3.3.1.5.1). In the medium branch, the code calls `f1_thresholds_low_risk(25)` and `f2_thresholds_high_risk(50)` (A.3.2.2.1.2.3.4). At a rating of 30, the prose F1 start is 0.20 and the code uses 0.25.

**Possible edit:** raise the cap or remove the unreachable branches (A.3.2.2.1.2.2.1, A.3.2.2.1.3.1.1). State Effective Age for Legal Recourse Assets as a 0–1 fraction, with the conversion from months. Pass the actual rating in the reference code's medium branch (A.3.2.2.1.2.3.4).

---

## C. Keepers: record keeper addresses and payment streams as Active Data

Private issue #154 covers the Chainlink stream document (A.3.7.1.4.1). This is the wider gap in the Keepers Article.

Keepers (A.3.7.1.4) says keepers must "operate continuously and reliably" and "maintain sufficient funding". The atlas names no contract or address for any of it, and assigns no one to check either. The addresses below are from the Sky chainlog, read at Ethereum block 26,556,505:

| What | Address |
|---|---|
| dss-cron Sequencer (`CRON_SEQUENCER`) | `0x238b4E35dAed6100C6162fAE4510261f88996EC9` |
| Networks registered | `SKY`, `CHAINLINK` |
| Jobs (9) | `CRON_AUTOLINE_JOB`, `CRON_LERP_JOB`, `CRON_REWARDS_DIST_JOB`, `CRON_CLIPPER_MOM_JOB`, `CRON_ORACLE_JOB`, `CRON_D3M_JOB`, `CRON_LITE_PSM_JOB`, `CRON_FLAP_JOB`, `CRON_STARGUARD_JOB` |
| Chainlink upkeep registry | `0x6593c7de001fc8542bb1703532ee1e5aa0d458fd` |

`CRON_ORACLE_JOB` was worked five times between 2026-11-24 and 2026-11-28, every time by `0x39C9fb0257C054609DE6ea4f68391f072B860de3`. That address is probably TechOps' `SKY` lane (A.3.7.1.4.2), and nothing in the atlas confirms it. TechOps has no payment stream listed.

**Possible edit:** list the sequencer, each job, each network's keeper or upkeep address and each payment stream as Active Data under A.3.7.1.4. Record TechOps' funding source, or that it has none. Assign someone to monitor keeper liveness and funding.

---

## D. Genesis Capital phase-out: one month can take the backstop below 125 million

The monthly phase-out, per eligible Genesis Agent (A.3.7.1.6.6.2.2):

- base: 1 million USDS (A.3.7.1.6.6.2.2.1);
- additional: (Aggregate Backstop Capital − 125 million) / 10 (A.3.7.1.6.6.2.2.2).

If all nine Genesis Agents were eligible, one month would be 9 million plus nine tenths of the excess over 125 million. With an excess under about 90 million, that takes Aggregate Backstop Capital below 125 million. Phase-out then pauses (A.3.7.1.6.6.2.1.1), but only after the threshold has been crossed. This assumes each agent's Genesis Capital falls by the full amount.

Private issue #94 explains that the 25 million gap between 125 million and 150 million "ensures the buffer is never depleted by phase-out activity". The size of a single month's step can undercut that.

Private PR #1079 renames Aggregate Backstop Capital to Sky Reserves and leaves this arithmetic unchanged.

**Possible edit:** cap each month's phase-out at the excess over 125 million (A.3.7.1.6.6.2.2), so a single step cannot cross the threshold.

---

## E. "Stars" in the srUSDS yield formula

Monthly srUSDS Yield (A.3.2.2.4.2.3.2) still uses "Total Interest Paid by **Stars** on ESRC Portion". The rest of the Stability Scope says Prime Agents. Public PR #280 edited this document and left the term in place.

**Possible edit:** replace "Stars" with "Prime Agents" in A.3.2.2.4.2.3.2.
