# Tools and monitors the Atlas requires but we could not find

Every tool, monitor, dashboard, automation or standing assessment the Atlas calls for (each row cites its document), where neither the Atlas nor the Sky forum shows a working version. Atlas text is as of commit `3258eea`. The forum was searched on 9 December 2026.

**Verdicts:** **Nothing** means no forum post shows the tool exists. **Hint** means something adjacent exists, or the tool is said to exist but is private or partial. Not finding a tool on the forum does not prove it doesn't exist: private or Discord-only tooling is possible.

## Stability Scope

| Tool | Atlas | Owner named | Forum | Evidence |
|---|---|---|---|---|
| Peg Defense Event alert tool: real-time USDS price on LayerZero-connected DEXes, notifying Sky and Primes | A.3.3.2.4.1.1 | Core Council Risk Advisor, with Core GovOps | **Nothing** | The July 2026 edit made monitoring each Prime's own duty ([t/28028/1](https://forum.skyeco.com/t/28028/1)). No Peg Defense Event has ever been declared |
| ASC failure detection, each violation reported within 24 hours | A.3.3.2.2.2.1 | Core Council Risk Advisor | **Hint** | Ecosystem-wide ASC is measured on BA Labs' Star Monitoring page ([t/26631/15](https://forum.skyeco.com/t/26631/15)). An "ASC monitor based on new Atlas language" was listed as work in progress from October 2025 to June 2026 ([t/27388/1](https://forum.skyeco.com/t/27388/1), [t/27738/1](https://forum.skyeco.com/t/27738/1)), then dropped from the monthly reviews. No violation report has ever been posted |
| Shadow penalty calculation for Risk Capital breaches | A.3.2.2.7.2.1.1.7 | Core GovOps | **Nothing** | The inputs are public: BA Labs' Encumbrance Ratios on [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital) and in its monthly posts ([t/28557/1](https://forum.skyeco.com/t/28557/1)), but no penalty figure or ledger has ever been published |
| Temporary CRR dashboard | A.3.2.2.1.4 | Core Council Risk Advisor | **Hint** | It is in use but private: a delegate reviewer could not read it ([t/28389/2](https://forum.skyeco.com/t/28389/2)). The CRR Phase-In Plan, at poll until 10 December, would replace it ([t/28578/1](https://forum.skyeco.com/t/28578/1)) |
| Keeper continuity and funding | A.3.7.1.4 | None | **Nothing** current | The only keeper monitor found is a 2023 TechOps Grafana latency board ([t/20203](https://forum.skyeco.com/t/20203)). Chainlink's stream ended on 2026-05-23, and its upkeep has been idle since about 6 August (on-chain) |
| Genesis Capital Backstop automated transfers, without the GSM delay | A.3.7.1.6.1 | None | **Nothing** | A capital-backstop data page exists ([t/26631/22](https://forum.skyeco.com/t/26631/22)), but transfers still go through governance or an emergency path ([t/27345/1](https://forum.skyeco.com/t/27345/1)) |
| SKY Backstop emission rate and maximum, "continuously assessed" | A.3.6.1, A.3.6.2 | None | **Nothing** | Debt auctions were disabled in May 2025 ([t/20451/173](https://forum.skyeco.com/t/20451/173)) |
| SKY Backstop halt mechanism | A.3.6.4 | None | **Nothing** | Nothing found |
| Automated tools to monitor external interest rates for the Base Rate | A.3.1.1.1.1.2.1 | Core Executor Agents | **Nothing** | The stUSDS keeper sets stUSDS rates and does not monitor external rates ([t/28282/1](https://forum.skyeco.com/t/28282/1)) |
| Real-time Risk Capital inputs, and the Risk Advisor's real-time lending-market data | A.3.2.2.5.1.1, A.3.2.2.5.1.1.1.1 | Primes; Core Council Risk Advisor | **Hint** | RRC and capital-coverage dashboards exist ([t/26631/29](https://forum.skyeco.com/t/26631/29)). No real-time lending-market feed was found |
| Monetary penalty system for late Risk Capital data | A.3.2.2.5.2.3 | None | **Nothing** | Nothing found |
| Prime Agent Credit Rating System | A.3.1.2.5.5 | None | **Nothing** | Nothing found |

## Support Scope

| Tool | Atlas | Owner named | Forum | Evidence |
|---|---|---|---|---|
| On-chain risk-capital (OVRC) monitoring system, the "interim penalty ledger" | A.2.2.10.1.1.3.2.1.3.1 | None; Core GovOps finalizes penalties from it (A.2.2.10.1.1.3.2.1.3.3) | **Hint**: tracking exists, ledger does not | BA Labs publishes each Prime's Total Risk Capital, RRC and Encumbrance Ratio daily, with a 90% threshold line ([Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital)). No penalty accrual, ledger or alert is published |
| Prime TRC management systems with near real-time comparison against RRC | A.2.2.10.1.1.3.2.1.2.2 | Each Prime | **Hint** | Only the official RRC dashboard exists ([t/27750/1](https://forum.skyeco.com/t/27750/1)). No Prime-side system was found |
| Instance operational conformance monitoring | A.2.2.10.1.1.3.2.1.5 | Primes or their Operational Executor | **Nothing** | A "Sentinel" verify dashboard was announced as upcoming in November 2025, with no follow-up ([t/27473/1](https://forum.skyeco.com/t/27473/1)) |
| Morpho vault Sentinel: if automated, it must revoke pending actions itself | A.2.2.10.1.1.1.3.1 | Operational Executor | **Nothing** automated | Sentinels are human multisigs, for example Soter Labs' 2-of-3 for Osero ([t/28253/1](https://forum.skyeco.com/t/28253/1)). The Atlas requires automation only where a Sentinel is automated |
| Settlement Stage 1 automated P&L | A.2.4.1.2.2.1.3.2 | Core Council | **Hint** | Superseded by the Stage 2 tooling below. MSC #1 was a spreadsheet ([t/27173/1](https://forum.skyeco.com/t/27173/1)) |
| Settlement Stage 3 tooling update for on-chain Base Rate accrual | A.2.4.1.2.2.3.3.2 | Core Council | **Nothing** | Settlement posts still describe the full-PnL method ([t/28038/1](https://forum.skyeco.com/t/28038/1)) |

## Governance and Agent Scopes

| Tool | Atlas | Owner named | Forum | Evidence |
|---|---|---|---|---|
| Public dashboard for an Interim Deployment | A.1.10.2.3.2.2.2.1.6 | The Prime, waived if the Risk Advisor's dashboard covers it | **Hint** | The waiver route is BA Labs' info.skyeco.com ([t/27404/2](https://forum.skyeco.com/t/27404/2)). No Prime-run dashboard was found |
| Obex dashboard of allocations, projects, utilization, default rates and yields | A.6.1.1.5.3.2.5 | Obex | **Hint** | BA Labs shows Obex's debt and collateral ([t/26631/22](https://forum.skyeco.com/t/26631/22)). No Obex dashboard was found |
| Spark Savings Diamond PAU monitoring | A.6.1.1.1.3.5.4.1.1.6.5 | Phoenix Labs | **Hint** | Phoenix Labs says it is live in its internal systems, with nothing public ([t/28283/1](https://forum.skyeco.com/t/28283/1)) |

## Implied, but not required as a tool

| Gap | Atlas | Note |
|---|---|---|
| Demand Absorption Buffer monitor | A.3.3.2.3 | A requirement with no monitor assigned. Nothing on the forum. BA Labs' ASC page does not cover it |

## Found, so not listed above

- **Settlement Stage 2 automated tooling** (A.2.4.1.2.2.2.3.1): Soter Labs' open-source settlement-cycle repo and settle.soterlabs.com ([t/28037/1](https://forum.skyeco.com/t/28037/1)). Two demand-side primitives are not yet included.
- **Live and named in the Atlas:** the RRC dashboard (A.2.2.10.1.1.3.2.1.1), the stUSDS dashboard (A.4.4.1.3.8.5.2.1) and the circulating supply dashboard (A.3.5.3.2.1.1.1).

## What BA Labs' dashboard already covers

BA Labs' [financial.skyeco.com](https://financial.skyeco.com), read on 9 December 2026, covers parts of the rows above. It is an independent publication with a public, keyless API, not an Atlas tool.

| Page | Shows | Rows it bears on |
|---|---|---|
| [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital) | Each Prime's exposure, Total Risk Capital, RRC, average CRR and Encumbrance Ratio, daily, against a 90% line: Spark 39.6%, Grove 70.0%, Obex 26.6%, Osero 12.4% | OVRC monitoring (A.2.2.10.1.1.3.2.1.3.1); shadow penalty inputs (A.3.2.2.7.2.1.1.7) |
| [Risk Capital Coverage](https://financial.skyeco.com/risk/capital-coverage) | Where RRC lands: each Prime's first-loss capital, the overflow to Sky, and Sky Reserves' coverage. Flags exposure caps exceeded: JTRSY and JAAA on Avalanche at 106.0% of $250M, Arkis at 103.3% of $20M | OVRC monitoring (A.2.2.10.1.1.3.2.1.3.1) |
| [Rate Limits](https://financial.skyeco.com/primes/rate-limits) | Every current rate limit of every Prime on every network, with headroom | Instance conformance (A.2.2.10.1.1.3.2.1.5): the on-chain side only, with no comparison against the Atlas configuration |
| [Capital Management](https://financial.skyeco.com/capital/management) | Sky Reserves at $94.0M (62.6% of the 150M floor), a projection reaching the 125M phase-out threshold in about 5 months, and Genesis Capital per agent ($141.00M remaining, none phased out) | Genesis phase-out (A.3.7.1.6.6.2) |
| [Loss Waterfall](https://financial.skyeco.com/risk/loss-waterfall) | A loss simulator across first-loss capital, capital buffers, Sky Capital, the SKY Backstop and a USDS haircut | Genesis Capital Backstop and SKY Backstop (A.3.7.1.6, A.3.6). It models the SKY Backstop as a working layer, but debt auctions are disabled on-chain |
| [PSM](https://financial.skyeco.com/capital/psm) | USDC in the Lite PSM against its 30% target (A.3.1.1.1.1.1). It fell to about 17% of supply around 19 November | Peg Defense: context only, with no Peg Defense Event alert |
| [Legacy RWA](https://financial.skyeco.com/ecosystem/legacy-rwa) | Four legacy RWA vaults still carry 73.1M DAI: HVB 49.6M, New Silver 19.3M, FortunaFi 2.8M, Harbor Trade Credit 1.5M | Arranged Structures without an Arranger (A.3.4.3, A.3.4.3.2.1) |

Not covered by any page: keeper liveness and funding, a Peg Defense Event alert, per-Prime ASC violations, the Demand Absorption Buffer, penalty figures, and the temporary CRR values per Instance.

## Coverage

- **The Atlas sweep** ran 26 searches across A.0 to A.6. The Agent Artifacts (A.6) got a lighter pass and may hold more Prime-level monitors.
- **The forum search** ran over 200 queries across four batches. The raw notes, with every link, are in the session scratchpad and are not committed.
- **Dashboards:** BA Labs' financial.skyeco.com was rendered page by page on 9 December 2026 (see below). The older info.sky.money pages did not render. Soter's and GitHub's sites were blocked from here.
