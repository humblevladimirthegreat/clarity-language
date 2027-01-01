# Tips from the run of `rulings-replies-and-stand-ins.md`

**Status:** IDEA, 2027-01-01 (retro of `rulings-replies-and-stand-ins.md`).

Two phases, three owner sessions, four small `Explore` subagents: 7.6M weighted tokens, $22.23, 138 minutes of phases. P1 is `ac0d5f9b`. P2 is P2a (`aef64f69`, parked on the user's decisions) and P2b (`a6af3ac4`). Savings are estimates.

## Problem

Token findings:

1. **Owners searched for who settles the blocking decisions** (high confidence on the cause, medium on the amount).
   - The story's **Audit:** line says that decisions 4 and 6 are "the user's at any confidence in this epic", and `agent-ideas.md#settled-decisions` says the same. The runner's `decisions.md#high-confidence-blocking` says that an owner accepts a blocking decision at high confidence, and names no such exception.
   - P1, calls 6 to 10, 12 and 13 (about 185k of carry): the decision procedure, the store's log, two sibling stories and an old handoff. It then accepted both decisions, and raised 6 from medium to high. P2a, calls 9 to 15 (about 105k), read much of the same again, took that back, and parked.
   - About 290k, where the procedure, the epic's section and the story's own lines would have cost about 90k: 200k avoidable. Nothing was built on the wrong acceptance.

Not findings:

- **The 35 minutes between P2a and P2b:** the story waited for the user's answers.
- **The start baselines' waits for the heavy slot** (4.6 and 4.7 minutes): they ran beside the owners' mapping.
- **P2b going to 366k of context:** it passed the threshold inside C4, which it had to finish.

## Sketch

1. **For finding 1:** add one bullet to *Accepted at high confidence* (`#high-confidence-blocking`) in the runner's `docs/decisions.md`: a decision that the epic or the story keeps for the user, as in *the user's at any confidence*, waits for the user, whatever its recommendation. The owner then builds the other clusters, and parks on it. Confidence: high on the cause, medium on the saving.
   - **Tier:** needs-user: it changes a decision class, in an installed package
   - **Probe:** `phase-owner: bash /procedure -- decisions settle-decision/`

## Open questions

1. **Where should sketch 1's rule stand?**
   - (a) In the runner's `decisions.md`, where the owner reads that it may accept.
   - (b) In the launch prompt, which would name the open decisions that wait for the user.
   - **Recommendation:** (a) (medium confidence). P1 had looked up the epic's section and read the story, and still accepted under the procedure; (b) needs a change to the runner's machinery.
