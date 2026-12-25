# Tips from forms-tree-trade-trial-2

**Status:** IDEA, 2026-12-25 (retro of `forms-tree-trade-trial-2.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [retie.md](../../../meta/procedures/retie.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.27M weighted tokens, $3.97, 40 minutes, all on the critical path. The effort (`high`) fitted: the steps were settled, and the owner judged the cause of each failure. Call numbers are the token report's. Savings are estimates.

## Problem

Tokens:

1. **Wide prints while tracing the failures: about 60k avoidable** (medium confidence on the cause, low on the amount). Seven calls carried about 126k where about 65k would do:
   - Calls 18 (19k) and 20 (28k) read the build's log. Call 20 took 40 lines after a match in `build-last.log`, and most were the `grammar-rows --prose PAGE (judged)` lines of pages with nothing wrong. It also printed whole agent summaries and rows that matched a grep.
   - Call 22 (20k) added a list of every commit since `forms-trade-oracle` and two folder listings to the oracle's log.
   - Calls 29 (14k), 31 (16k), 32 (14k) and 33 (15k) printed every hit of *holder* in `src/forms/`, the diff of `respell.ts`, and row lines cut only at several hundred characters.

Time:

2. **Two oracle runs in the foreground, with other work left: about 7 critical-path minutes** (high confidence on the cause, medium on the amount).
   - Call 19 ran `engine-diff -- --forms` on the untraded tree after the build, from 22:53:14 to 23:00:42 (7.5 minutes: 4.3 waiting for the heavy slot, 3.0 running). It needed nothing from the trade or the retie. Started in the background before the retie (call 14, 22:42:50), when the slot was free, it would have run beside it. The build would then have waited about 2 minutes longer, so the net saving is about 5 minutes.
   - The owner meant to trace the build's failures "at the same time" and sent calls 20 and 21 in the same message. Their results came back only when call 19 ended, at 23:00:43.
   - Call 43 ran the patched oracle in the foreground from 23:03:55 to 23:14:36 (10.7 minutes: 6.2 waiting, 4.1 running). Of the 3.6 minutes of work that followed before the stories were written (calls 45 to 53), the reading and the drafts of the stories did not need the scratch tree: 1 to 2 minutes.
   - The instructions led there. `conducting.md#running-with-subagents` tells an owner under the driver session to run each long check in the foreground, "only the start baseline" in the background. The `engine-diff` warning, which is about `--diff`, also fired on `--forms` and said "in the foreground".
3. **Waits for the heavy slot behind other stories: about 7.4 critical-path minutes** (high confidence on the cause), besides the 4.3 minutes counted in finding 2. The build (call 17) waited 1.2 minutes behind a build of `solver-laws`, and the patched oracle (call 43) 6.2 minutes behind the start baseline of `event-roots-walking-walks`, which had asked 8 seconds earlier. The pack shows only 4.3 minutes, since it leaves out runs asked from the scratch worktree (a follow-up).

## Sketch

1. **For finding 1:** no new fix; it is one more case of an open opportunity. One part could be fixed alone: `grammar-rows --prose` (`scripts/grammar-rows.ts`) prints a line for each judged page even when every sentence has a verdict, so a failed `grammar rows` job buries its findings among them. The build could show only the pages with a sentence that has no verdict.
   - **Confidence:** medium on the cause, low on the saving
   - **Tier:** opportunity: wide-greps-while-mapping, about 60k weighted tokens
2. **For finding 2:** three wording changes.
   - `docs/meta/procedures/retie.md#closed-forms`: when a trade also wants `engine-diff -- --forms` on the untraded tree, start it with `run_in_background` before the retie, which runs in another worktree, and leave the untraded tree's code alone until it ends.
   - `docs/meta/procedures/conducting.md#running-with-subagents`, the paragraph on an owner under the driver session: the start baseline *and a heavy run on a tree nobody edits meanwhile* go to the background, and the owner waits for the run in the foreground before its turn ends, once no other work is left. Calls sent in one message return together, when the slowest ends, so a long foreground call beside short ones hides their results.
   - `scripts/hooks/procedure-at-edit.mjs`: for `engine-diff -- --forms`, a warning of its own in place of the `--diff` text, saying the same. It must not name `engine-diff -- --wait`: `--forms` takes the heavy lock and not the harness lock, so that wait returns at once. The owner waits on the task's output file with the loop that `scripts/hooks/guard-wait-loop.mjs` gives.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /engine-diff -- --forms/`
3. **For finding 3:** no new fix; it is one more case of an open opportunity.
   - **Confidence:** high on the cause, low on a fix
   - **Tier:** opportunity: heavy-slot-wait, about 7.4 critical-path minutes

## Open questions

- **How does an owner wait for a background oracle?** (a) With the loop on the task's output file, which works today. (b) `engine-diff -- --forms` takes the harness lock too, so that `engine-diff -- --wait` covers it; an oracle would then also hold up another harness run of the same checkout. **Recommendation:** (a), since it changes no lock (medium confidence). Neither affects the learner.

## Ledger watch

OPT-039: not exercised, trigger not met: the scratch worktree was at HEAD, for the trade, and compared no round-trip runs
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the 6 matched heredoc calls ran with no hang
OPT-060: not exercised, no refill: the owner printed one line of `follow-ups.md`
OPT-101: not exercised, no parked handoff
OPT-152: not exercised, no *Machine stops* section, and `heavy-runs.jsonl` accounts for each long wait (1.2, 4.3 and 6.2 minutes) as another story's run
OPT-154: not exercised, the one `verify -- --changed` (call 54) passed at once, with no `--lints` run, so no scoped check failed on a lint job
OPT-195: not exercised, trigger not met: no list of over 100 examples was printed to sort; the oracle grouped its 102 cases
OPT-207: not exercised, call 48 ran `grammar-rows -- --check` and three other checks after `;` on purpose, to see each one's result on the hand-fixed tree
OPT-220: no effect, a Done item names `verify -- --changed`, and the last cluster ran it (call 54) and then `verify -- --since main` (call 55, 72 s); the story changed only docs, so no full `verify` applied
OPT-225: helped, the warning fired on the retie (call 14), and the owner read its last lines and finished the failed `--render` step (call 15) before any whole run; it skipped the one test file, and the build's `test` job then failed in 2 files, not on one error in most tests
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
