# Genesis Capital Backstop automation has no owner

**Smallest edit:** In Implementation (A.3.7.1.6.1), name who develops the automated transfer solution that "must be developed", and optionally by when.

## The problem

Implementation · A.3.7.1.6.1 ([link](https://atlas.redline.support/atlas?id=4381df75-0d4f-4f17-a263-f796cc33be27)) :

> In the near term, transfers are made through Executive Votes and may be made through Emergency Spells (see A.1.10.5 - Emergency Spells) as part of the Emergency Response System (see A.1.9.1 - Emergency Response).
>
> A solution must be developed to allow these transfers to be accomplished on an automated basis without waiting for the GSM Pause Delay (see A.1.10.3 - Governance Security Delay Requirements).

- The duty names no owner, date or deliverable (A.3.7.1.6.1). No other atlas document, deployed contract, chainlog entry or GitHub code mentions an automated Genesis Capital transfer.
- Emergency Spells skip the normal Spell cadence (A.1.10.5.1), not the GSM Pause Delay. Among Spells, only Standby Spells bypass it, by triggering a MOM contract (A.1.10.5.2.1), and none of the listed Standby Spells moves capital (A.1.10.5.2.2).
- So a transfer waits for the vote to pass, then for the GSM Pause Delay of 48 hours (A.1.10.3.1.2; on-chain `MCD_PAUSE.delay()` = 172,800 s).

## Why it matters

The waterfall says what pays a loss, not how fast (A.3.7.1.6). Until the transfer lands, the loss sits as visible protocol debt. On-chain, debt auctions are disabled (see write-up 01), so the SKY Backstop step after it (A.3.7.1.6.2) would also need an Executive Vote.

## Smallest edit

- **Implementation · A.3.7.1.6.1.** Replace "A solution must be developed to allow these transfers" with "The [Responsible Party] must develop a solution, by [date or trigger], to allow these transfers".

## Fuller edit

- **Implementation · A.3.7.1.6.1.** Replace "In the near term, transfers are made through Executive Votes" with "Until the automated solution below is deployed, transfers are made through Executive Votes, subject to the GSM Pause Delay (see A.1.10.3),". This replaces an open-ended "near term" with the condition that ends it.

## Likely objection

"Executive Votes cover the transfer today, so this is low priority." Agreed: it is a missing optimisation, not a missing mechanism (A.3.7.1.6.1). Treat it as housekeeping. The edit only records who owns the item the Atlas says "must be developed" (A.3.7.1.6.1).

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
