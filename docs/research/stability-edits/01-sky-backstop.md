# The SKY Backstop is written as automatic, but it is switched off

**Smallest edit:** keep the design intent in A.3.6 and add beside it that no SKY-minting recapitalization mechanism is deployed and that activating the SKY Backstop takes an Executive Vote; restate A.3.6.1.1 to match.

## The problem

SKY Backstop · A.3.6:

> […] If the USDS Stablecoin becomes undercollateralized, the Sky Protocol will automatically generate and sell SKY to recapitalize the system. […]

Limitless · A.3.6.1.1:

> The SKY Backstop is temporarily limitless.

- **The deployed system does not match A.3.6.** At Ethereum block 26,556,386, `MCD_VOW.sump` is 2²⁵⁶−1, so no debt auction can start, and `MCD_FLOP` mints MKR, not SKY. The May 15, 2025 MKR-to-SKY Upgrade Phase One Executive Vote disabled debt auctions, and no later vote re-enables them.
- **"Limitless" holds only because nothing runs** (A.3.6.1.1): any recapitalization is sized by an Executive Vote at the time.

## Why it matters

It is the last protocol layer after Genesis Capital before USDS holders take a haircut (A.3.6.5, A.3.7.1.6.2), and one of the two exceptions to the no-new-SKY rule (A.4.1.2.2.2). A.3.6 reads as automatic; today recapitalization runs at governance speed.

## Smallest edit

- **A.3.6:** Replace "If the USDS Stablecoin becomes undercollateralized, the Sky Protocol will automatically generate and sell SKY to recapitalize the system." with "The SKY Backstop is designed so that, if the USDS Stablecoin becomes undercollateralized, the Sky Protocol automatically generates and sells SKY to recapitalize the system. No SKY-minting recapitalization mechanism is currently deployed, and activating the SKY Backstop requires an Executive Vote."
- **A.3.6.1.1:** Replace "The SKY Backstop is temporarily limitless." with "No emission limit is currently defined, because no SKY Backstop mechanism is deployed (see A.3.6)."

## Fuller edit

- If an automatic backstop is wanted, name its contract, token (SKY, not MKR) and parameters (A.3.6).
- Assign the "continuously assessed" duty to a named role, with a cadence and a published result (A.3.6.1, A.3.6.2).
- Replace the A.3.6.1.1 status with a maximum, or a dated decision that none applies (A.3.6.1.1).
- Fill or delete the placeholder Sections A.3.6.3 to A.3.6.5.
- Derive the 24 billion SKY airdrop from the supply rule (A.4.1.2.2.1), or delete it (A.3.7.1.6.2).

## Likely objection

"Redesigning the backstop is a governance policy decision, not drafting." The smallest edit keeps the stated design ("automatically generates and sells SKY") and adds only the deployed state beside it (A.3.6); design stays with the fuller edit.

## Related work

- **Atlas Health Check** ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags A.3.6.1.1; no PR.
- **[private #1091](https://github.com/soterlabs/next-gen-atlas-private/pull/1091)** (draft) rewrites A.3.7.1.6.2 and keeps the airdrop; the last fuller-edit bullet coordinates with it.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
