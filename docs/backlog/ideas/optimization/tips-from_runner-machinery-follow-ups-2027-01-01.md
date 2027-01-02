# Tips from the run of `runner-machinery-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

Three phases, no subagents, 93 minutes in the owners and 7.3 between them, 6.4M weighted tokens, $19.93. P1 is `a7c5674a`, P2 `ac2726e0`, P3 `ad6c7601`.

## Problem

Token findings:

1. **No context line came after a commit in the runner's worktree, and two owners read on** (P2 calls 48 to 52, P3 calls 52 to 68): about 400k weighted tokens avoidable (high confidence on the missing line, medium on the amount).
   - P2 made its four cluster commits in the runner's worktree and got no *Context after this commit* line at any. After C6's commit its context was at about 281k of 300k. It then read C3's files (calls 49 to 52 cost 169k, and the results of calls 48 to 52 another 61k in carry), got the warning at 301k, and handed C3 off unstarted. P3 read the same files again. An `outline --cluster` of C3 and a handoff would have cost about 30k.
   - P3 committed the first of C3's three parts there at about 259k, again with no line. It read for the next parts up to 317k, where the warning came, edited at 340k, and was compacted at 371k (75 s). Calls 52 to 68 cost about 640k, and calls 70 to 83 read parts of the same files again. A handoff after the first part would have saved about 200k, a new owner's start taken off.
   - Both P1 and P3 did get the line at commits in their own checkout.
2. **Lookups went one a turn past 180k of context** (P1 calls 41 to 44, and 74 to 76): about 213k weighted tokens, of which about 120k avoidable (medium confidence).
   - Calls 41 to 44 looked for the commit of one ledger entry, OPT-039. It is a deferred entry, so its commit is the one that added its tips file, as the owner saw at call 47.
   - Calls 74 to 76 looked for the lock's path and the rehearsal's tests. The `lookup-chain` nudge came after call 74, its second fire, and two more single lookups followed.

## Sketch

1. **For finding 1:** no new fix. `hooks-and-procedure-follow-ups-2027-01-01.md` already holds it, from `tips-from_runner-changes-anywhere.md` sketch 1: `committed` in `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` also takes a `git commit` in the checkout that the command's `cd` or `git -C` names. This is a further run with the same cause, in two of its phases. High confidence.
   **Tier:** `needs-user: the fix waits as an item of the story hooks-and-procedure-follow-ups-2027-01-01, so a second one is not to be applied from here`
2. **For finding 2:** no new fix. RUN-065 and RUN-071 target it and are `regressed`, so they wait for the user; their run lines in the runner's ledger hold this run's evidence. Medium confidence.
   **Tier:** `needs-user: RUN-065 and RUN-071, the nudges for this cause, are regressed and wait for the user's ruling`
