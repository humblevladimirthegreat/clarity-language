# Tips from solver-laws

**Status:** IDEA, 2026-12-25 (retro of `solver-laws.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [the truth check](../../../meta/solver.md#truth-check), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Two phases, no subagents: 3.3M weighted tokens, $10.06, 121 minutes in the phases. The effort (`high`) fitted: the epic had settled the design, and no phase was redone. Savings are estimates.

## Problem

Token findings:

1. **The *differ* breaks were printed pair by pair three times** (high confidence).
   - P1 printed them at preflight, only to size the clusters (call 28, 36k of carry, and part of call 27, 23k). P2 printed all 251 to sort them (call 14, 27k), then those of the open rows again with their answers (call 37, 21k).
   - About 107k. Counts by row at preflight and one print with answers in P2 would have cost about 32k, so about 75k was avoidable.
2. **P2 read the solver's files in long slices before its first edit** (medium confidence).
   - `sed -n` took `match.ts` from line 20 to 1000, except for 640 to 700 (calls 18, 20 and 28, 77k of carry), and 210 lines of `translate.ts` (call 22, 20k). C3 changed `match.ts` in two functions, `pointerFits` and `claimFits`, and `translate.ts` not at all.
   - About 97k, where an outline and the named functions would have cost about 35k, so about 60k was avoidable.

Time findings:

3. **P1 ran the two full solver checks on a solver that the next phase was going to change** (high confidence on the cause).
   - Any change to the solver makes `truth-check` ask all 207,012 questions again, and `solver-laws` about 127,000, since each kept answer's key holds a hash of the solver's code (`solverKey`).
   - In P1 the truth check took 23.3 minutes at 5 jobs. The owner waited on it alone for 8.1 minutes (call 56), then ran every law for 5.7 (call 57). C3, in P2, changed the solver, so P2 ran both again (4 and 17 minutes).
   - About 14 critical-path minutes avoidable. P2's runs were needed.
4. **P1's last cluster took a scoped check and then the full `verify`** (high confidence).
   - The scoped check took 7.6 minutes (call 51), slowed by the truth check beside it, and the full `verify` of the same code came after it (call 59). The context stood at 262k of 300k, so no other cluster would fit.
   - About 7.6 minutes avoidable, but only together with finding 3: alone, the truth check still held the phase up.
5. **The prototype of the laws ran over every case while it still had mistakes** (medium confidence).
   - Calls 24, 26 and 27 took about 2.6, 2.9 and 10.4 minutes, and the owner changed the script after each of the first two. A run on every tenth case would probably have shown what to change.
   - About 5 minutes avoidable. `phase-owner.md` already says to run a one-off script on a few cases first.

Not findings: P2's second scoped check for a spelling lint (2.6 minutes), and the 3.9 minutes P1's full `verify` waited behind another story's build.

## Sketch

1. **For finding 1:** a flag `--by-row` of `scripts/solver-laws.ts` prints one line for each row with *same* or *differ* breaks: the row's id, how many pairs, and the first pair with its answers. The log keeps every pair. After this story only 19 marks are left, so it pays only when a solver change breaks many pairs.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that printed over 100 law breaks pair by pair more than once`
   - **Probe:** `phase-owner: bash /solver-laws -- [^;&|]*--law differ/` or `phase-owner: bash /logs\/solver-laws\.txt/`
2. **For finding 2:** no new fix; it is one more case of the open opportunity.
   - **Confidence:** high on the cause
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 60k weighted tokens`
3. **For finding 3:** in `docs/meta/solver.md` (*The truth check* and *The laws*) and the `interpret-tests` warning of `scripts/hooks/procedure-at-edit.mjs`: while a later cluster or phase will still change the solver, run `truth-check -- --rows ID…` and `solver-laws -- --sentences FILE` on what the change touches, and run both in full once, after the story's last solver change. The handoff says that the full runs are still to come.
   - **Confidence:** medium
   - **Tier:** `needs-user: it moves a full check from each phase to the story's last solver change`
   - **Probe:** `phase-owner: bash /npm run (?:-s )?(?:truth-check|solver-laws)/`
4. **For finding 4:** the rule is in `phase-owner.md` and was missed. The hook's note after a commit gives the room left, but comes after the scoped check. A nudge on `verify -- --changed` when less room is left than a cluster needs would come in time.
   - **Confidence:** medium
   - **Tier:** `opportunity: scoped-verify-before-full-verify, 7.6 critical-path minutes`
5. **For finding 5:** the rule is in `phase-owner.md` and was missed, so another sentence would not help.
   - **Confidence:** low on any fix
   - **Tier:** `opportunity: prototype-run-over-all-cases, 5 critical-path minutes`

## Open questions

1. **How should a solver change stop asking every question again?**
   - (a) Run the full checks once a story, as sketch 3 says.
   - (b) Key each kept answer by the program the solver builds for the question, not by the solver's code, so that a change asks only the questions whose program it changed. The programs must still be built, and nobody has measured how much of the time that takes. A key that misses an input would keep a wrong answer.
   - **Recommendation:** (a) now (medium confidence), and measure the build's share before (b) (low confidence).

## Sizes

The story counts as far over because its first estimate was 1. Earlier retros had raised it to 4 before it started, and it ran 2, so the ratio's doubled sizes do not hold.

- Every open story outside the epic: left alone. By its part line, none runs a new check over the solver or settles what one finds.
- `solver-group-words`, `solver-noun-endings`, `solver-every-order` and `solver-small-readings`: left at none, since their files are not on `main` until this branch merges, and `resize` commits there. They do C3's kind of work, which fixed three faults in under a phase. Suggested sizes: 1 each for the first three, and 2 for `solver-small-readings`, whose five faults sit in different parts of the solver.

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P2 call 42) on `grep … $f`, where `f=$(ls docs/grammar/*/holder.md)` had just named a page that exists, so it would not have blocked; the probe was sent again in call 43; 1 `diagnose-background` fire on the truth check (P2 call 56), after which the owner waited in one call and started no second copy
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the lock wait (234 s behind another story's build)
OPT-154: helped, P1 ran `--changed --lints` first (call 49, 140 s), which failed on dead anchors with no tests run, and the one scoped check after the fix passed (call 51); P2's C3 added no file and edited no docs
OPT-161: not exercised, trigger not met: the recording steps named no failing test, and both full `verify` runs passed
OPT-190: not exercised, trigger not met: the prototype's long runs came from the number of cases, not from slow code that a smaller size had shown
OPT-195: not exercised, trigger not met: the 251 pairs P2 sorted by hand came from a script that had asked the solver about each
OPT-212: no effect, P1's one `sweep -- --diff` (call 53, 4.7 min) ran in the foreground, beside the word test and the truth check, with its output in a file; P2 changed the solver in C3 and ran no sweep diff
OPT-215: not exercised, the 7 `context-threshold` fires were the size note after a commit, none a warning
OPT-216: helped, the owners passed `--jobs` 5 and 9, but the check now asks 207,012 questions: 23.3 min in P1, 8.1 of them waited on alone, and 16.9 min in P2 (finding 3)
OPT-218: not exercised, trigger not met: each phase asked for the summaries of one page, `ranges.md`
OPT-220: not exercised, the Done item names `verify -- --since origin/main`, which took the full `verify`'s result with `--reuse` in 4 s (P2 call 62)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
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
OPT-101: not exercised, probe matched nothing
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
OPT-189: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
