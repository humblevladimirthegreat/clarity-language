# Tips from the run of `hooks-and-procedure-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

One phase, no subagents, 66 minutes, 2.1M weighted tokens, $6.26. P1 is `a24d33df`.

## Problem

Time findings:

2. **A rehearsal that had stopped ran on to its 15 minute cap and gave no reason** (P1 calls 66 to 73): about 18 critical-path minutes avoidable (high confidence).
   - `npm run rehearse -- mind-map-node-font` started at 09:57. The gate of its first phase failed on `lint meta docs` after 15 seconds, and the runner recorded the stop after about 4 minutes. With no other story ready, the runner then stayed up, and the cap ended it at 10:12 with exit 124 and no reason.
   - The stop's own text names a missing phase report, since the stand-in agent can't fix anything. So the owner ran it all again with `--keep` (6.6 minutes, then stopped by hand) to read the gate's log in the clone.
   - The fault was one sentence in the runner's `agents/phase-owner.md`. Ending at the failed gate, with its lines, would have cost under 5 minutes before the fix. The third rehearsal (4.1 minutes) was needed.

## Sketch

2. **For finding 2:** the phase owner's item in `docs/backlog/follow-ups.md` already asks that `.runner/node_modules/story-runner/src/lib/rehearsal.ts` end once the rehearsed story is stopped, with the reason and the gate's log. One detail to add to it: end at the first gate that fails, since the stand-in agent can never fix it. High confidence on the cause, medium on the shape.
   **Tier:** `needs-user: it changes how a script of the runner ends, which is no kind on the unattended list, and a follow-up item already holds it`
   **Probe:** `phase-owner: bash /npm run (?:-s )?rehearse -- (?!--)\S/`

## Open questions

- **Finding 2: where does the rehearsal learn that its story stopped?**
  - (a) `rehearse` follows the log or the clone's store while the runner runs, and ends the runner at the failed gate or the stop.
  - (b) The runner gets a flag that makes it exit when a story stops and none is ready.
  - **Recommendation:** (a), medium confidence: it stays inside `rehearsal.ts`, and a real run must stay up after a stop.
