# Tools and monitors the Atlas requires, and what covers them

Every tool, monitor, dashboard, automation or standing assessment the Atlas calls for (each row cites its document), with the published tool that covers it, if any. Atlas text is as of commit `3258eea`. The forum and BA Labs' dashboards were checked on 9 December 2026.

**Status:**
- **Found:** a working, public tool covers the row's Atlas document.
- **Private:** it is said to exist, but nothing is public.
- **Partial:** a public tool covers part of the row's Atlas document.
- **Missing:** nothing found.

Missing from the forum and dashboards does not prove a tool doesn't exist: private or Discord-only tooling is possible.

## Count

| Status | Count |
|---|---:|
| Found | 6 |
| Private | 3 |
| Partial | 3 |
| Missing | 13 |
| **Total** | **25** |

## Stability Scope

| Tool | Atlas | Owner named | Status | Covered by | Evidence |
|---|---|---|---|---|---|
| Peg Defense Event alert tool: real-time USDS price on LayerZero-connected DEXes, notifying Sky and Primes | A.3.3.2.4.1.1 | Core Council Risk Advisor, with Core GovOps | **Missing** | none | The July 2026 edit made monitoring each Prime's own duty ([t/28028/1](https://forum.skyeco.com/t/28028/1)). No Peg Defense Event has ever been declared. BA Labs' [PSM page](https://financial.skyeco.com/capital/psm) and Soter's live PSM-balance monitor (psm.soterlabs.com) watch the PSM, not the LayerZero DEX price |
| ASC failure detection, each violation reported within 24 hours | A.3.3.2.2.2.1 | Core Council Risk Advisor | **Missing** | none | BA Labs' old Star Monitoring page, which measured ecosystem-wide ASC ([t/26631/15](https://forum.skyeco.com/t/26631/15)), now redirects to its RRC page, which shows no ASC. Neither info.skyeco.com nor financial.skyeco.com has an ASC page. An "ASC monitor based on new Atlas language" was listed as work in progress from October 2025 to June 2026, then dropped ([t/27388/1](https://forum.skyeco.com/t/27388/1), [t/27738/1](https://forum.skyeco.com/t/27738/1)). No violation report has ever been posted |
| Shadow penalty calculation for Risk Capital breaches | A.3.2.2.7.2.1.1.7 | Core GovOps | **Missing** | none | Its inputs are public on [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital), but no penalty figure has ever been published |
| Temporary CRR dashboard | A.3.2.2.1.4 | Core Council Risk Advisor | **Private** | none public | In use, but a delegate reviewer could not read it ([t/28389/2](https://forum.skyeco.com/t/28389/2)). The CRR Phase-In Plan would replace it ([t/28578/1](https://forum.skyeco.com/t/28578/1)) |
| Keeper continuity and funding | A.3.7.1.4 | None | **Private** | none public | Soter Labs is building it: its ["Gas and Sky keepers monitoring"](https://app.notion.com/p/430d79b5de38807b9d8ae5e323d3589c) task is in progress, in development only, after a keeper ran out of gas on 2026-12-04 ([postmortem](https://app.notion.com/p/42fd79b5de3880009360d2ee1bfec122)). Before that, the only keeper monitor found was TechOps' 2023 Grafana latency board ([t/20203](https://forum.skyeco.com/t/20203)) |
| Genesis Capital Backstop automated transfers, without the GSM delay | A.3.7.1.6.1 | None | **Missing** | none | Transfers still go through governance or an emergency path ([t/27345/1](https://forum.skyeco.com/t/27345/1)). BA Labs' [Loss Waterfall](https://financial.skyeco.com/risk/loss-waterfall) only simulates it |
| SKY Backstop emission rate and maximum, "continuously assessed" | A.3.6.1, A.3.6.2 | None | **Missing** | none | Debt auctions were disabled in May 2025 ([t/20451/173](https://forum.skyeco.com/t/20451/173)). The [Loss Waterfall](https://financial.skyeco.com/risk/loss-waterfall) treats the backstop as a working layer anyway |
| SKY Backstop halt mechanism | A.3.6.4 | None | **Missing** | none | Nothing found |
| Automated tools to monitor external interest rates for the Base Rate | A.3.1.1.1.1.2.1 | Core Executor Agents | **Missing** | none | The stUSDS keeper sets stUSDS rates; it does not monitor external rates ([t/28282/1](https://forum.skyeco.com/t/28282/1)) |
| Real-time Risk Capital inputs, and the Risk Advisor's real-time lending-market data | A.3.2.2.5.1.1, A.3.2.2.5.1.1.1.1 | Primes; Core Council Risk Advisor | **Partial** | [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital): daily, not real-time | No real-time lending-market feed was found |
| Monetary penalty system for late Risk Capital data | A.3.2.2.5.2.3 | None | **Missing** | none | Nothing found |
| Prime Agent Credit Rating System | A.3.1.2.5.5 | None | **Missing** | none | Nothing found |
| Circulating USDS supply, published with each balance | A.3.5.3.2.1.1 | Core Council Risk Advisor | **Found** | [USDS supply](https://financial.skyeco.com/usds/supply) | Named in the Atlas |

## Support Scope

| Tool | Atlas | Owner named | Status | Covered by | Evidence |
|---|---|---|---|---|---|
| On-chain risk-capital (OVRC) monitoring system, the "interim penalty ledger" | A.2.2.10.1.1.3.2.1.3.1 | None; Core GovOps finalizes penalties from it (A.2.2.10.1.1.3.2.1.3.3) | **Partial** | [Required Risk Capital](https://financial.skyeco.com/primes/required-risk-capital) and [Risk Capital Coverage](https://financial.skyeco.com/risk/capital-coverage): tracking only | Each Prime's Total Risk Capital, RRC and Encumbrance Ratio are tracked daily against a 90% line. No penalty accrual, ledger or alert |
| Sky Core RRC dashboard | A.2.2.10.1.1.3.2.1.1 | Sky Core | **Found** | [RRC dashboard](https://info.skyeco.com/required-risk-capital) | Named in the Atlas. Shows each Prime's exposure, RRC, Total Risk Capital and Encumbrance Ratio, with per-asset Financial RRC on each Prime's page |
| Prime TRC management systems, with near real-time comparison against RRC | A.2.2.10.1.1.3.2.1.2.2 | Each Prime | **Missing** | none public | Only the Sky-side RRC figures are public ([t/27750/1](https://forum.skyeco.com/t/27750/1)) |
| Instance operational conformance monitoring | A.2.2.10.1.1.3.2.1.5 | Primes or their Operational Executor | **Missing** | none | The on-chain side is public on [Rate Limits](https://financial.skyeco.com/primes/rate-limits), but nothing compares it against each Prime's Atlas configuration. A "Sentinel" verify dashboard was announced in November 2025, with no follow-up ([t/27473/1](https://forum.skyeco.com/t/27473/1)) |
| Morpho vault Sentinel: if automated, it must revoke pending actions itself | A.2.2.10.1.1.1.3.1 | Operational Executor | **Found** | Human multisigs, for example Soter Labs' 2-of-3 for Osero ([t/28253/1](https://forum.skyeco.com/t/28253/1)) | The automation clause applies only to an automated Sentinel, and none is in use |
| Settlement Stage 1 automated P&L | A.2.4.1.2.2.1.3.2 | Core Council | **Found** | Superseded by the Stage 2 tooling | MSC #1 was a spreadsheet ([t/27173/1](https://forum.skyeco.com/t/27173/1)) |
| Settlement Stage 2 automated tooling | A.2.4.1.2.2.2.3.1 | Core Council | **Found** | [settle.soterlabs.com](https://settle.soterlabs.com/prime-agent-revenues) and the [settlement-cycle repo](https://github.com/soterlabs/settlement-cycle) | Soter Labs, with BA Labs and Stablewatch ([t/28037/1](https://forum.skyeco.com/t/28037/1)). The site publishes per-Prime settlement revenue for January to October 2026 and daily revenue per allocation. Two demand-side primitives are not yet included |
| Settlement Stage 3 tooling update for on-chain Base Rate accrual | A.2.4.1.2.2.3.3.2 | Core Council | **Missing** | none | Settlement posts still use the full-PnL method ([t/28038/1](https://forum.skyeco.com/t/28038/1)) |

## Governance and Agent Scopes

| Tool | Atlas | Owner named | Status | Covered by | Evidence |
|---|---|---|---|---|---|
| Public dashboard for an Interim Deployment | A.1.10.2.3.2.2.2.1.6 | The Prime, waived if the Risk Advisor's dashboard covers it | **Missing** | none | Four Instances are Interim Deployments: Spark's Uniswap v4 OUSD/USDS pool and two USDC/OUSD bridge Instances (A.6.1.1.1.2.6.1.3.1.6.5, A.6.1.1.1.2.6.1.3.1.10.1, A.6.1.1.1.2.6.1.3.1.10.2), and Grove's Tokenized Treasury BUIDL Instance (A.6.1.1.2.2.6.1.3.1.14.2). The [RRC dashboard](https://info.skyeco.com/required-risk-capital) shows none of them, so the waiver does not apply, and no Prime-run dashboard was found ([t/27404/2](https://forum.skyeco.com/t/27404/2)) |
| Obex dashboard of allocations, projects, utilization, default rates and yields | A.6.1.1.5.3.2.5 | Obex | **Partial** | [Primes](https://financial.skyeco.com/primes): debt, collateral and capital only | No Obex-run dashboard was found |
| Spark Savings Diamond PAU monitoring | A.6.1.1.1.3.5.4.1.1.6.5 | Phoenix Labs | **Private** | none public | Live in Phoenix Labs' internal systems ([t/28283/1](https://forum.skyeco.com/t/28283/1)) |
| stUSDS dashboard | A.4.4.1.3.8.5.2.1 | None named | **Found** | [stusds.herddefi.com](https://stusds.herddefi.com) | Named in the Atlas |

## Implied, not counted

| Gap | Atlas | Status | Note |
|---|---|---|---|
| Demand Absorption Buffer monitor | A.3.3.2.3 | **Missing** | A requirement with no monitor assigned. No dashboard shows it |

## Coverage

- **The Atlas sweep** ran 26 searches across A.0 to A.6. The Agent Artifacts (A.6) got a lighter pass and may hold more Prime-level monitors.
- **The forum search** ran over 200 queries across four batches. The raw notes are in the session scratchpad and are not committed.
- **Dashboards:** BA Labs' financial.skyeco.com and info.skyeco.com (formerly info.sky.money), and Soter's settle.soterlabs.com, were rendered page by page. Every info.skyeco.com page in its menu rendered; none shows ASC or the Interim Deployments. The settlement-cycle GitHub repo could not be opened from this session; its link is from the forum.
