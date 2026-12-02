# Atlas Stability Scope log

A running log of things noticed while reading the Stability Scope (`A.3`). Each entry records what the atlas says, what the chain shows, and why it matters. Atlas references are `doc_no` plus `/atlas?id=<uuid>` links; on-chain readings cite the transaction or the block they were read at, never an atlas document.

Newest entry first.

---

## 2026-12-02 · "Near term" in Perpetual Positions, and whether the Ethena positions exist

Atlas commit `9c21ea8`. Chain read at Ethereum block 26,543,296 (public RPC) and via Blockscout transfer history.

### 1. "Near term" is undefined and has no end

The flagged document, [A.3.2.2.1.1.1.2.1 Near-Term Treatment](/atlas?id=92727d50-1ca0-48a9-93a0-0e504e845654):

> Near-Term Treatment · A.3.2.2.1.1.1.2.1 :
>
> In the near term pending development of the implementation of the model for perpetual positions, the Instance Financial CRRs specified in the documents herein will apply.

- "Near term" is not defined anywhere and has no date, owner or trigger attached (A.3.2.2.1.1.1.2.1). Every reader takes it to mean "about now, but not forever"; in practice it lasts until someone writes the replacement, so it reads as standing permission for a future editor to change the section, not as a commitment.
- The document was added on 2025-06-07 (history of A.3.2.2.1.1.1.2.1). Its parent, [A.3.2.2.1.1.1.2 Perpetual Positions](/atlas?id=69fac7fa-6168-4b74-99cc-28b557826556), has said the model "will be specified in a future iteration of the Atlas" since 2025-08-22. As of 2026-12-02 "near term" has lasted about 18 months.
- The same pattern appears next door in [A.3.2.2.1.2.4.3 Ethena](/atlas?id=4d4f4c60-4941-41c8-8164-c1f35c4574c8): "In the short term" Direct Ethena Exposures get zero Smart Contract and Administrative CRR, and "In the long term … adapted frameworks … must be developed" — a requirement with no owner and no deadline (A.3.2.2.1.2.4.3).
- Grove's two Pendle PT instances carry "RRC Framework Full Implementation Coverage: **Pending**" (A.6.1.1.2.2.6.1.3.1.4.3.1, A.6.1.1.2.2.6.1.3.1.4.4.1).

The CRRs the near-term treatment applies, for reference: 3% for Direct Ethena Exposures (A.3.2.2.1.1.1.2.1.1.1.1); 3% for Ethena assets lent against Ethena collateral (A.3.2.2.1.1.1.2.1.1.1.2.1); 4% for non-Ethena assets lent against Ethena collateral (A.3.2.2.1.1.1.2.1.1.1.2.2); 100% Instance Total CRR for Pendle Ethena Exposures more than six months from maturity (A.3.2.2.1.1.1.2.1.1.1.3.1) and for Pendle Ethena investments above 20% of a Prime's Allocation System Investments (A.3.2.2.1.1.1.2.1.1.1.3.3).

### 2. Do the Ethena positions exist on-chain?

| Prime / instance | Atlas | On-chain now | History |
|---|---|---|---|
| Spark · USDe, sUSDe | A.6.1.1.1.2.6.1.4.1.4.1, A.6.1.1.1.2.6.1.4.1.4.2 | ALM proxy `0x1601…347E` holds 0 USDe, 80.9 sUSDe (dust), no sUSDe cooldown pending. Every rate limit is 0 since [tx 0x27b6…7cdd](https://etherscan.io/tx/0x27b63834490d97f77f6ccf34fe9e49953fb0413a73afd758572da3be92577cdd) (2026-09-14); the atlas states 0 too | Active 2025-01 to 2025-10. sUSDe peaked near 401M (month-end 2025-07); about 3.34B USDe passed through in and out. Flat since 2025-10 |
| Spark · Aave USDe | A.6.1.1.1.2.6.1.4.1.2.1 | 0 aEthUSDe; limits 0 (same tx) | Never held |
| Grove · USDe, sUSDe | A.6.1.1.2.2.6.1.3.1.4.1, A.6.1.1.2.2.6.1.3.1.4.2 | ALM proxy `0x491E…A44E` holds 0. Limits **live**: sUSDe deposit 250M max / 100M per day, USDe mint 250M USDC, burn 500M, cooldown unlimited — all from [tx 0x3937…27ed](https://etherscan.io/tx/0x39372da80325b306a02f93de009ecaffdd6e106b7cbd7f305ab7a39adbc527ed) (2025-08-11) | Never held USDe or sUSDe. Capacity, no position |
| Grove · PT-USDe, PT-sUSDe | A.6.1.1.2.2.6.1.3.1.4.3, A.6.1.1.2.2.6.1.3.1.4.4 (broker: FalconX) | 0 PT tokens. A 50M USDC transfer limit to the broker address `0xD94F…8036` (A.6.1.1.2.2.6.1.3.1.4.3.2.2.3), set in [tx 0xf559…8745](https://etherscan.io/tx/0xf5590375e7fd63002cc0f3b5613f42d2d7f35c24312b713c80b519afff998745) | Grove sent 25,000,000 USDC ([tx 0xa675…3fae](https://etherscan.io/tx/0xa6753b1623a6dad4c6df7d0bdefdcbcc99a8b3e52529fa608aeba1b720b23fae), 2025-11-24) and 24,999,000 USDC ([tx 0x45f8…11fa](https://etherscan.io/tx/0x45f8a63c48adb2bcbc867130753f801bc19c63b033a9a6d75e33cbcdf2a311fa), 2025-12-16) to the broker, plus two 1,000 USDC test sends; the broker forwarded each to `0x1157A207…`. No PT token has ever been transferred to Grove's ALM proxy (full transfer history scanned) |

Not checked: Spark's Arkis margin collateral entry for USDe/sUSDe, $500M exposure limit (A.6.1.1.1.3.7.2.2.2.12) — that exposure sits inside Arkis, not in Spark's proxy.

**Reading.** The only Ethena exposure that may still exist is Grove's roughly 50M of Pendle PTs, held by the broker if at all, and not visible from any address the atlas lists. Two atlas gaps make it unverifiable:

- The PT instances' "Token Address" fields give the underlying assets, not a PT contract: USDe for PT-USDe (A.6.1.1.2.2.6.1.3.1.4.3.2.2.1) and USDC for PT-sUSDe (A.6.1.1.2.2.6.1.3.1.4.4.2.2.1).
- No maturity is given, yet the CRR depends on it: the six-month rule (A.3.2.2.1.1.1.2.1.1.1.3.1) and the linear decay to the Direct Ethena CRR at maturity (A.3.2.2.1.1.1.2.1.1.1.3.2.4.1.1).

### 3. Are they controlled by Sky Core?

Indirectly only.

- The positions sit in each Prime's ALM proxy. `DEFAULT_ADMIN_ROLE` on Spark's proxy, controller and rate limits is held by `SPARK_SUBPROXY` `0x3300…f8c4` ([grant tx](https://etherscan.io/tx/0x242fc5c65e1f16331d4c8d93c1e0e55b5a8e04593c0c20e43d7d53b913f6eea1)); on Grove's by `GROVE_SUBPROXY` `0x1369…91ba` ([grant tx](https://etherscan.io/tx/0x1248f1afe95150e9b6dbe41aeb9219ae436d8109a53e2d2221b5f647dd4da1f9)). Grove's newer diamond AccessControls and RateLimits also grant it to `PAS_CONFIGURATOR` `0xb7e6…b929` ([grant tx](https://etherscan.io/tx/0x14e1678e7a9b28bb99373e5590e649c23cd9cf26bebb988e211521288e7fa2cf)).
- Sky Core's hold is the Root Control clause, Root Control · A.1.14.1.6 : "Sky Core retains, at all times, ultimate 'root-level' authority over Agents via Executive Vote". Not yet verified on-chain: that the Sky pause proxy is the controlling ward of both SubProxies.
- USDe, sUSDe, the minter and the cooldown are Ethena Labs contracts; Sky does not control them.
- For the PT route, once USDC reaches the broker neither Grove's admin nor Sky Core has on-chain control of the asset; that rests on the broker arrangement.

### Open follow-ups

- [ ] Find where Grove's PTs are custodied and their maturities.
- [ ] Verify the wards of `SPARK_SUBPROXY` and `GROVE_SUBPROXY`.
- [ ] Check Spark's Arkis USDe/sUSDe margin exposure.
