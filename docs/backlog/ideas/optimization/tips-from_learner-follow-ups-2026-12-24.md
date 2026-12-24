# Tips from learner-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `learner-follow-ups-2026-12-24.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#harness-diff), `scripts/hooks/procedure-at-edit.mjs`, the optimization ledger (OPT-135, OPT-149)

One phase, one owner, no subagents: 1.3M weighted tokens, $4.11, 39 min. The effort (`high`) fitted: each item was settled, and the owner chose only how to build it.

## Problem

Time:

1. **An `engine-diff` after the first cluster, repeated at the phase's end** (P1, calls 42 and 66): **about 5.3 critical-path minutes avoidable** (medium confidence).
   - The owner sent C1's scoped verify (call 41) and `engine-diff -- --diff` (call 42) in one message, both in the foreground. The verify passed at 18:02:10. The diff waited 267 s for the heavy slot behind the baseline of `solver-word-test`, ran 53 s, and returned at 18:07:36. The owner did nothing meanwhile, though C2 and C3 were left and share no files with C1.
   - C2 then changed a grammar page, so call 66 ran the diff again on the finished story (84 s, no wait). That run covers C1 too, since the diff compares with the fork from `main`. Both runs gave 0 differences.
   - One run at the phase's end was enough. `conducting.md#harness-diff` already puts the diff before the phase's full verify, but the hook's `engine-diff` warning says to run it after `verify -- --changed`, in the foreground, and does not say that this means once a phase.

No token finding. The widest reads and searches while mapping (calls 7, 10, 16 and 32) carried roughly 73k more than they needed, but split between the causes `owner-reads-code-whole-while-mapping` and `wide-greps-while-mapping` and one wide script listing, each under 50k.

## Sketch

1. **For finding 1:** in the `engine-diff` warning of `scripts/hooks/procedure-at-edit.mjs`, after "For the check, run … in the foreground in its own call", add that a phase owner runs it once, after its last cluster and before the full `verify`, since it compares the whole story with the fork; it runs one earlier only when the next cluster builds on the engine change being right. Add a case to `scripts/hooks/procedure-at-edit.test.ts` (medium confidence: a difference found at the end can take longer to trace to its cluster).
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /engine-diff -- --diff/`

## Open questions

1. When the owner does want the diff early, should it run in the background while the owner works on? The diff reads the working tree once it gets the slot, so an edit to a page example or an engine file during the wait would enter it. Options: keep it in the foreground, or allow the background with reading and scratch drafts only. **Recommendation:** keep it in the foreground and make the early run rare, as sketch 1 does (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the owner's heredoc calls hung
OPT-060: not exercised, not a follow-ups refill; the probe matched the owner reading `follow-ups.md` to add an item
OPT-101: not exercised, the preflight did not park; `handoff-check` failed once on Done ids missing under *Clusters left*, not on an id range
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one long wait (267 s behind `solver-word-test`)
OPT-154: no effect, the owner never ran `--changed --lints`, though C2 and C3 edited pages; of its four scoped checks (99, 108, 170 and 121 s) one failed, on a test and not a lint
OPT-161: not exercised, three recording steps (calls 41, 50, 62) named no failing test, and the full `verify` passed first time (274 s)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-191: not exercised, probe matched nothing
