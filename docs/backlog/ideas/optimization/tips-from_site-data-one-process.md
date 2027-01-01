# Tips from the run of `site-data-one-process.md`

**Status:** IDEA, 2027-01-01

One phase, 33 minutes, 828k weighted tokens, $2.69, owner alone. All calls below are the phase 1 owner's.

## Problem

Time finding:

2. **Old and new publish were timed in turn while other stories ran** (call 29): 8.3 critical-path minutes, 08:15:13 to 08:23:28, for figures the owner could not use.
   - The one-minute load was 9.35 and 9.23 at the start of the two rounds. The new publish took 140.0 s of user CPU in one round and 179.9 s in the other, so one pair showed a gain of 46 s and the other a loss of 3 s.
   - Call 33 then ran three pairs, each started together in two checkouts (the old one a `unit-worktree`), in under 4.8 minutes. They gave the figures of the commit. Done first, they make call 29 unneeded.
   - The owner had done what it was told. The `timed-pairs` warning came at call 28. It advises a simultaneous start only when one checkout holds both sides and they write no file in common, and *in turn* otherwise. Both sides of this pair write `dist/`.

The heavy slot's waits come to 3.4 minutes over two runs, under the bar for a finding.

## Sketch

2. **For finding 2:** in the `timed-pairs` warning of `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`, replace the *Otherwise* sentence. When the two sides write a file in common, give the old source a checkout of its own (`npm run -s unit-worktree -- add <id>`, then check out the base there) and start both runs of a pair together. Run them in turn only when memory can't hold both, or when a run must have the machine to itself (high confidence on the cause, medium on the wording).
   **Tier:** `needs-user: the file belongs to the runner's own repository; here it sits in the ignored folder .runner/node_modules, so an edit would not reach main`
   **Probe:** `phase-owner: bash /\bTIMEFORMAT=/`

## Open questions

- **Finding 2: where does the advice go?**
  - (a) In the runner's `timed-pairs` warning (sketch 2).
  - (b) In a warning of this project in `scripts/hooks/edit-advice.mjs`, on a timing batch that names `docs:publish` or `npm run build`. The applier could land it unattended.
  - **Recommendation:** (a), medium confidence: with (b) the owner gets two warnings at one call, and the runner's still says *in turn*.
