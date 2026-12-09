# Monitoring tools: who has the strongest claim to build and run them

Three briefs, one for each team with the strongest claim to a tool the Atlas calls for and that we could not find (each brief quotes its documents) (see [atlas-monitoring-gaps.md](atlas-monitoring-gaps.md)). Atlas text is as of commit `3258eea`. On-chain figures are from Ethereum mainnet, read 2–9 December 2026.

| | Team | Tool | Why them |
|---|---|---|---|
| A | Redline | Keeper liveness and funding monitor | No one is assigned. It can be built from public data, and Redline runs no keeper, so its check is independent |
| B | Soter Labs | Interim penalty ledger and breach alerts, on top of BA Labs' public risk-capital tracking | The Atlas already makes Core GovOps, which is Soter, the one who calculates and finalizes the penalties |
| C | Ozone | Instance conformance monitor and automated Sentinel for Ozone's Primes | The Atlas gives this job to the Prime or its Operational Executor, and Ozone carries the Operational Collateral |

---

## A. Redline: keeper liveness and funding monitor

**1. The requirement.** Keepers · A.3.7.1.4:
> Due to their importance, it is essential that keepers operate continuously and reliably. They must also maintain sufficient funding to cover gas costs required for their execution.

The Atlas assigns no one to check this (A.3.7.1.4) and lists no keeper, job or upkeep address.

**2. What is at stake.** The dss-cron Sequencer runs nine jobs. Among them:
- **Autoline** keeps vault debt ceilings current, including the Prime allocator vaults: 4.15B USDS drawn at block 26,591,703.
- **Oracle** pokes the price feeds for the Sky Core Vaults, which hold about 368M of debt.
- **Lite PSM** keeps the PSM's swap buffer full: 2.65B USDC and 0.78B of pre-minted DAI.
- **Clipper Mom** and **Starguard** cover the emergency breakers and Prime spell execution.

**Worst case:** the oracle job stops during a price crash. Liquidations run on stale prices, and the bad debt lands on the Surplus Buffer. A stalled Lite PSM job stops USDC-to-DAI swaps once the buffer is drained.

**Today:**
- One address, `0x39C9…0de3`, made all of the last 50 calls to the oracle job (17 October to 4 December).
- Chainlink's upkeep has been idle since about 6 August, and its payment stream ended on 23 May.
- If that one operator stops, nothing named in the Atlas would notice.

**3. Infrastructure needed:**
- Ethereum RPC access (read-only calls and event logs)
- an always-on scheduled worker
- a small database for each job's run history
- alerting channels (Discord or Telegram, optionally a paging service)
- a public status page

**4. Also relevant:**
- **What already exists.** This repo already reads chain state (`src/server/onchain/`) and runs scheduled worker steps.
- **What the forum shows.** The only keeper monitor on the forum is TechOps' 2023 Grafana latency board. TechOps Services' own future is an open question (private issue #1131).
- **Chainlink's move.** Chainlink is moving to its Runtime Environment, so the addresses to watch may change.
- **The Atlas edit.** Pair the tool with an edit that lists the keepers, jobs and upkeep as Active Data and names Redline as the monitor.

**5. Sources:**
- Atlas: [A.3.7.1.4](/atlas?id=f2bba617-0bc5-4983-8885-4ab686ae4fc7), A.3.7.1.4.1, A.3.7.1.4.2.
- Chain:
  - [CRON_SEQUENCER](https://etherscan.io/address/0x238b4E35dAed6100C6162fAE4510261f88996EC9#readContract);
  - [oracle job transactions](https://eth.blockscout.com/address/0xe717Ec34b2707fc8c226b34be5eae8482d06ED03?tab=txs);
  - [Chainlink registry](https://etherscan.io/address/0x6593c7de001fc8542bb1703532ee1e5aa0d458fd#readContract), where the upkeep last performed at block 25,690,080;
  - [MCD_VEST_DAI](https://etherscan.io/address/0xa4c22f0e25C6630B2017979AcF1f865e94695C4b#readContract) `awards(32)`.
- Forum:
  - [keeper network adjustments](https://forum.skyeco.com/t/technical-scope-of-keeper-network-adjustments/27947);
  - [2023 Grafana board](https://forum.skyeco.com/t/20203);
  - [our #154 comment](https://github.com/soterlabs/next-gen-atlas-private/issues/154#issuecomment-7522393419).
- Detail: the Keepers entry in [atlas-stability-log.md](atlas-stability-log.md).

---

## B. Soter Labs: interim penalty ledger and breach alerts

**1. The requirement** (A.2.2.10.1.1.3.2.1.3.1, A.2.2.10.1.1.3.2.1.3.3, A.3.2.2.7.2.1.1.7):
- Continuous Monitoring Of On-chain Verifiable Risk Capital · A.2.2.10.1.1.3.2.1.3.1:
  > An autonomous monitoring system must be designed and implemented to enable continuous tracking of Prime Agents' on-chain verifiable risk-capital components in near real-time. […] this on-chain monitoring system serves as an interim penalty ledger.
- Finalized Determination Of TRC Position And Penalties · A.2.2.10.1.1.3.2.1.3.3:
  > penalties are finalized by Core GovOps. This involves reconciling the interim penalty ledger (derived from the OVRC system) with the definitive TRC history
- Short-Term Exemption · A.3.2.2.7.2.1.1.7:
  > penalties for any Prime Agent breaches of Required Risk Capital will be calculated by Core GovOps once the infrastructure is in place to do so.

Soter Labs is Core GovOps (A.6.1.2.3.2), and Primes submit their TRC Reports to Core GovOps (A.2.2.10.1.1.3.2.1.3.2).

**2. What is at stake:**
- **Size.** Primes have drawn 4.15B USDS from their allocator vaults: Spark 2.55B, Grove 1.35B, Obex 227M and Osero 25M, at block 26,591,703.
- **Prime capital is the first-loss layer.** Losses beyond it fall through the waterfall: the Surplus Buffer, then Genesis Capital, then the SKY Backstop (switched off on-chain), then a USDS haircut (A.3.7.1.6, A.3.7.1.6.2).
- **Penalties are waived for now** (A.3.2.2.7.2.1.1.7). BA Labs publishes each Prime's Encumbrance Ratio daily ([Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital): Grove 70.0%, Spark 39.6%), but nobody accrues the shortfall or alerts anyone. A breach would show on a chart and nowhere else.
- **#883 would add automatic triggers.** If private PR #883 merges, Operating Restrictions apply automatically above a 90% Encumbrance Ratio (proposed A.3.2.2.7.2.1.1.8). Something has to see that crossing.

**3. Infrastructure needed:**
- read access to BA Labs' public, keyless API (`sky.data.blockanalitica.com`) for daily Total Risk Capital, RRC and Encumbrance Ratio, with RPC access on each chain for an independent check
- an always-on worker
- a database for the shortfall ledger, kept as an append-only history
- intake for the Primes' off-chain TRC Reports
- a public ledger page or API
- alerting channels

**4. Also relevant:**
- **Soter has a head start.** Its open-source settlement-cycle code already reads Prime positions every month.
- **What already exists.** The tracking half is live. BA Labs' [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital) page shows each Prime's Total Risk Capital, RRC and Encumbrance Ratio daily, against a 90% line. Its [Risk Capital Coverage](https://financial.skyeco.com/risk/capital-coverage) page flags exposure caps exceeded. The RRC dashboard is named in the Atlas (A.2.2.10.1.1.3.2.1.1).
- **What's missing.** The ledger half: per-second shortfall accrual, alerts at 90% and 100%, and reconciliation against the TRC Reports, which Core GovOps finalizes (A.2.2.10.1.1.3.2.1.3.3). No penalty figure has ever been posted.
- **A choice to make.** Either build on BA Labs' figures, which is quicker but depends on an outside publisher, or compute capital independently, which is the point of an on-chain verifiable figure (A.2.2.10.1.1.3.2.1.3.1).
- **A possible overlap.** A "Sentinel" verify dashboard was announced in November 2025, with no follow-up. Worth asking about first.
- **Limits.** OVRC is not the same as TRC: off-chain capital is reconciled later from the TRC Reports.
- **Independence.** Soter co-curates Prime vaults, so publish the ledger openly.

**5. Sources:**
- Atlas: [A.2.2.10.1.1.3.2.1.3.1](/atlas?id=8048bdf0-84b7-4546-8f1a-98b62d073c84), [A.2.2.10.1.1.3.2.1.3.3](/atlas?id=36f3e675-d372-4d25-a50f-f0ba84a36273), [A.3.2.2.7.2.1.1.7](/atlas?id=829e886b-0d00-488a-bb27-27f12dae9b3b), A.6.1.2.3.2.
- Chain: `MCD_VAT.ilks` for each `ALLOCATOR-*-A`.
- Dashboards (BA Labs; the RRC dashboard is named in A.2.2.10.1.1.3.2.1.1): [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital), [Risk Capital Coverage](https://financial.skyeco.com/risk/capital-coverage), [API docs](https://financial.skyeco.com/docs/api).
- Forum:
  - [Risk Capital Coverage page](https://forum.skyeco.com/t/26631/29);
  - [November review with Encumbrance Ratios](https://forum.skyeco.com/t/28557/1);
  - [settlement repo and dashboard](https://forum.skyeco.com/t/28037/1);
  - [Sentinel plan](https://forum.skyeco.com/t/27473/1).
- PR: [private #883](https://github.com/soterlabs/next-gen-atlas-private/pull/883).
- Detail: the Risk Capital penalties entry in [atlas-stability-log.md](atlas-stability-log.md).

---

## C. Ozone: Instance conformance monitor and automated Sentinel

**1. The requirement** (A.2.2.10.1.1.3.2.1.5, A.2.2.10.1.1.1.3.1):
- Instance Operational Conformance · A.2.2.10.1.1.3.2.1.5:
  > Operational deviation from Artifact specifications can render an Instance's RRC, and thus the Prime's Aggregate RRC, invalid. […] Whether a Prime self-operationalizes its Allocation System or contracts with an Operational Executor Agent, its Agent Artifact must define processes for monitoring for, and addressing deviations of, Instance operational conformance.
- Role Configuration, for Morpho vaults · A.2.2.10.1.1.1.3.1:
  > The Sentinel role must be held by at least one (1) address controlled by the Operational Executor Agent […] Any automated monitoring solution serving as a Sentinel must be capable of automatically revoking pending actions when it detects a threat.

Operational Executors are "tasked with implementing and verifying" Prime strategy. They must also hold Operational Collateral against losses from Facilitator or GovOps negligence (A.0.1.1.45).

**2. What is at stake:**
- **Size.** Ozone has Executor Accords with five Primes: Skybase, Obex, Pattern, Osero and Launch Agent 7. Their allocator vaults hold about 252M USDS of debt (Obex 227M, Osero 25M), against about 377M of ceilings. Public PR #401 would raise Osero's ceiling to 500M.
- **Worst case:** a rate limit, role or allocation drifts from its Instance Configuration Document unseen. The Prime's capital requirement is then wrong (A.2.2.10.1.1.3.2.1.5), and any loss from it can fall on Ozone's Operational Collateral (A.0.1.1.45).
- **Ozone's exposure will grow.** The Atlas plans to make Operational Executors "insurers" of their Primes, whose collateral Core GovOps can seize (A.3.2.2.7.2.2.1).

**3. Infrastructure needed:**
- RPC access on every chain Ozone's Primes use, including event logs
- a parsed copy of each Prime's Atlas configuration (this repo already builds one)
- an always-on worker
- a database for snapshots and drift history
- alerting channels
- for an automated Sentinel: a signing key or Safe module able to revoke pending Morpho actions, kept in secure key management
- a public status page

**4. Also relevant:**
- **This repo has a head start.** It already parses the Atlas into structured data and keeps a PAU registry with live snapshots (`src/server/pau/`).
- **The on-chain side is public.** BA Labs' [Rate Limits](https://financial.skyeco.com/primes/rate-limits) page lists every Prime rate limit on every network, with headroom. The missing piece is comparing it against each Prime's Atlas configuration.
- **Today's Sentinels are human.** Soter runs a 2-of-3 multisig as Osero's Morpho Sentinel. No automated Sentinel or conformance monitor was found.
- **The Atlas text isn't finished.** It says the conformance document "will be developed further in a future iteration of the Atlas" (A.2.2.10.1.1.3.2.1.5), so Ozone could help write it.
- **Ozone already receives the ASC alerts.** ASC failure reports already go to each Prime's Operational Facilitator and Operational GovOps (A.3.3.2.2.2.1): Redline and Soter, for Ozone's Primes.
- **Who does what.** Soter is GovOps and Redline is Facilitator; together they are Ozone. Soter would run it and Redline would interpret the Atlas side.

**5. Sources:**
- Atlas: [A.2.2.10.1.1.3.2.1.5](/atlas?id=1ec5f16f-194d-4163-b1ba-5c196ffa554b), [A.2.2.10.1.1.1.3.1](/atlas?id=686b81a9-450d-4340-a25a-5a069cbe8788), [A.0.1.1.45](/atlas?id=23253343-23e3-440f-90c0-43d3437c2098), [A.3.2.2.7.2.2.1](/atlas?id=134f7d3e-fee1-4d9d-aef8-1e5a9b390d21), A.6.1.2.2, A.6.1.1.4 to A.6.1.1.8 (Ozone Instance Configuration Documents).
- Chain: `MCD_VAT.ilks` for ALLOCATOR-OBEX-A, PATTERN-A, PRYSM-A (Osero) and INTERVAL-A (Launch Agent 7). Skybase has no allocator vault.
- Forum: [Osero Sentinel multisig](https://forum.skyeco.com/t/28253/1).
- PR: [public #401](https://github.com/sky-ecosystem/next-gen-atlas/pull/401).
