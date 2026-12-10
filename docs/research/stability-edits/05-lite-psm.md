# The Lite PSM "is being transitioned to Grove", and nothing has moved

**Smallest edit:** replace "is being transitioned" with "Sky Core controls the Lite PSM" in A.3.3.2.7.1.1, and remove the same transition wording from A.3.3.2.7.1 and Grove's artifact (A.6.1.1.2.3.4.2, A.6.1.1.2.3.4.2.2.1). The hand-over trigger is left to the fuller edit.

## The problem

- "Control of the Lite PSM is being transitioned to Grove. Until this transition is complete, the Lite PSM continues to be controlled by Sky Core" (A.3.3.2.7.1.1). Grove's artifact: "currently being transitioned" (A.6.1.1.2.3.4.2). Neither gives a status, owner or trigger.
- Only the accord dates it, in titles and timing clauses that are lapsing: the title "Current Control (Until 2026)" (A.2.8.2.2.2.6.1.1), whose body ties control to the ASC system's deployment rather than a date; "Beginning in 2025, Grove shall assume operational and accounting ownership of the PSM" (A.2.8.2.2.2.6.1.2); "Short Term (2025-2026)" (A.2.8.2.2.2.6.3.1). Final control moves at "full ASC implementation", which nothing defines (A.2.8.2.2.2.6.1.2).
- On-chain (Ethereum block 26,556,331), the only admins are the Sky Pause Proxy and `LITE_PSM_MOM`. Grove's ALM proxies are fee-free swappers, like every other Prime's (A.3.3.2.7.1.1.2).

## Why it matters

About 2.65B USDC sits in the Lite PSM under Sky Core, while the atlas describes a hand-over in progress (A.3.3.2.7.1.1) whose dated steps lapse at the end of 2026 (A.2.8.2.2.2.6.3.1).

## Smallest edit

- **A.3.3.2.7.1.1:** Replace "Control of the Lite PSM is being transitioned to Grove. Until this transition is complete, the Lite PSM continues to be controlled by Sky Core," with "Sky Core controls the Lite PSM,".
- **A.3.3.2.7.1:** Delete "Going forward, the PSM will be transitioned to Grove."
- **A.6.1.1.2.3.4.2:** Replace "Control of the Lite PSM is currently being transitioned to Grove." with "Sky Core controls the Lite PSM. See A.3.3.2.7.1.1 - Lite Peg Stability Module."
- **A.6.1.1.2.3.4.2.2.1:** Delete "This process is currently being transitioned over to Grove."

## Fuller edit

- State the hand-over trigger in A.3.3.2.7.1.1, for example "Control passes to Grove when full ASC implementation, as referenced in A.2.8.2.2.2.6.1.2, is confirmed by Executive Vote.", or record that the hand-over is no longer planned.
- Define "full ASC implementation" and update the dated accord clauses (A.2.8.2.2.2.6.1.1, A.2.8.2.2.2.6.1.2, A.2.8.2.2.2.6.3.1); state whether the Base Rate obligation on PSM assets is in force (A.2.8.2.2.2.6.2.1).
- Give Andromeda the same status line (A.3.3.2.7.2.1).

## Likely objection

"The hand-over is a commercial negotiation; the text is fine until it happens." The accord dates it, and those dates lapse at the end of 2026 (A.2.8.2.2.2.6.1.1, A.2.8.2.2.2.6.3.1). The smallest edit settles nothing in the negotiation; it states who controls the PSM today. The hand-over trigger is a decision, so it sits in the fuller edit.

## Related work

- Atlas Health Check ([Notion](https://app.notion.com/p/401d79b5de3881f3a1c0e039cde25ec3)) asks to confirm the transition status and flags the stale accord dates (A.3.3.2.7.1.1, A.2.8.2.2.2.6). No PR.

## Decision

[ ] Yes, smallest edit  [ ] Yes, and the fuller edit  [ ] Not now  [ ] No, this is wrong (why: ...)
