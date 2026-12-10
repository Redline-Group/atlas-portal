# Risk capital paths written as live but not in use: srUSDS, Senior Risk Capital and TEJRC

**Smallest edit:** add a one-sentence "not yet in use" status to srUSDS (A.3.2.2.4.2.1), Senior Risk Capital (A.3.2.1.2.2.2) and TEJRC (A.3.2.1.2.2.1.1.3); remove nothing.

## The problem

- **srUSDS:** "Users can deposit USDS into the srUSDS contract" (A.3.2.2.4.2.1), and its queues are step 3 of every Monthly Settlement Cycle (A.2.4.1.1). No address is given; the Ethereum Sky chainlog and a Blockscout search show no srUSDS token, and a search of the `sky-ecosystem/srusds` repository found no deployed address (L2 chainlogs were not checked).
- **Senior Risk Capital** "can be originated from Sky Core on a monthly basis" or rented between Primes (A.3.2.1.2.2.2). The auction leaves its details to "a future iteration of the Atlas" (A.3.2.2.4.3.1, A.3.2.2.4.3.3, A.3.2.2.4.3.4), the Rental Primitive is `Inactive` for every Prime (e.g. A.6.1.1.1.2.6.2.1.1), and the October 2026 settlement has no OSRC charge.
- **TEJRC** has no contract recorded in the atlas, and none was found on Ethereum, yet feeds the 0.50 SPJ value (A.3.2.2.2.2.2) and the TRC Report and validation steps (A.2.2.10.1.1.3.2.1.2.3.2, A.2.2.10.1.1.3.2.1.3.2.1).

  Tokenized External Junior Risk Capital (TEJRC) · A.3.2.1.2.2.1.1.3:

  > Tokenized External Junior Risk Capital is capital provided by external capital providers depositing sUSDS into the Tokenized External Junior Risk Capital smart contract, from which Primes can encumber funds. The details of this contract will be specified in a future iteration of the Atlas.

## Why it matters

On this evidence every Prime's capital stack is junior only, and the atlas cannot tell a reader so, because none of these documents says whether it is deployed or in use (A.3.2.2.4.2.1, A.3.2.1.2.2.2, A.3.2.1.2.2.1.1.3).

## Smallest edit

- **A.3.2.2.4.2.1:** Add "No srUSDS contract is yet recorded in the Atlas. Until one is, External Senior Risk Capital is zero."
- **A.3.2.1.2.2.2:** Add "Neither route is yet in use: no Senior Risk Capital has yet been originated under A.3.2.2.4.3, and no Prime Agent has activated the Risk Capital Rental Primitive."
- **A.3.2.1.2.2.1.1.3:** Add "No Tokenized External Junior Risk Capital smart contract is yet recorded in the Atlas."
- **A.2.4.1.1:** Mark steps 2 and 3 (Senior Risk Capital settlement and srUSDS queues) as applying once those systems are live, so the cycle does not list steps that cannot run.

## Fuller edit

- Fill the auction's deferred details (A.3.2.2.4.3.1, A.3.2.2.4.3.3, A.3.2.2.4.3.4) and specify the TEJRC contract (A.3.2.1.2.2.1.1.3).
- Record the srUSDS and TEJRC addresses as Active Data once deployed.

## Likely objection

"The atlas specifies capabilities before they are used." Agreed; the edit keeps every specification and adds only a deployment status beside the "details to come" notes some of them already carry (A.3.2.2.4.3.1, A.3.2.1.2.2.1.1.3).

## Related work

- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) flags srUSDS and OSRC bidding as absent and suggests a "not yet implemented" status (A.3.2.2.4.3). No PR.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
