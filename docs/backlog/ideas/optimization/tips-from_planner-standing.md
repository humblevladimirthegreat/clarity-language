# Tips from planner-standing

**Status:** IDEA, 2026-12-27 (retro of `planner-standing.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [the gate](../../../meta/procedures/queues.md#the-gate)

Four phases, no subagents: 7.5M weighted tokens, $23.26, 169 minutes in the phases. The effort (`xhigh`) fitted: P3 and P4 each found, by judgment, a fault in code an earlier phase had finished. The story ran 4 phases against a first estimate of 2 and a map forecast of 5. That was not case after case of one recipe: each phase built another part, and no root-cause idea was written. Savings are estimates.

## Problem

Token findings:

1. **P1 read code whole while it mapped, and built nothing** (high confidence on the cause, medium on the saving). About 140k was avoidable.
   - Calls 11, 17, 23, 24, 32 to 35, 39 to 42 and 46 printed `planner.ts`, `tree.ts`, `goal.ts`, `check.ts`, `sayings.ts`, `look-ahead.ts`, `search.ts`, `methods.ts` and others, whole or in long slices, for about 215k of carry. Outlines and the declarations the map names would have cost about 75k.
   - The context warning came at 301k, before C1 started. P2 and P3 read most of these files again to change or call them.
2. **P3 and P4 each took two extra calls to stop their own timed-out trial** (high confidence). About 119k was avoidable.
   - Each Bash call hit its timeout and moved to the background. The owner then ran `pkill -f` (P3 call 47, P4 call 45), which a hook refused, listed the pids (P3 call 48, P4 call 46), and killed them by pid in the next call. At 210k to 280k of context, the refused call and the listing cost 64k in P3 and 55k in P4.
   - `TaskStop` with the task's id, sent beside the next call, would have cost almost nothing. The timeout message and the `diagnose-background` hook both gave the id, but the hook names `TaskStop` only for a process stuck on stdin.

Time findings:

3. **Planner trials ran to their time limits and showed little** (high confidence on the cause, medium on the saving). About 15 critical-path minutes were avoidable.
   - P3 call 46: five cases in one process with no limit for each, 5.0 minutes, nothing shown. About 4 avoidable.
   - P3 call 56: four cases one after another, 4.0 minutes. The first held seven instructions at once and ran out of time, so call 58 (2.1 minutes) ran them apart. About 3 avoidable.
   - P4 call 19: four cases one after another, 4.2 minutes; two hit their 100 s limit. About 2 avoidable.
   - P4 call 44: eight cases in one process with no limit for each, 6.7 minutes. The second case hung, so only the first was shown. Call 47 ran the other cases in 13 seconds. About 6 avoidable.
   - The owners wrote three scripts for this (`c4-try.ts`, `c6-time.ts`, `c6-planner.ts`), each with the same setup of the wizard's world. `plan -- make` takes one goal, wants its policy in a file, and has no time limit.
4. **P2's full `verify` failed on one stale generated file, and the gate then checked everything again** (high confidence on the cause, medium on the saving). About 11 critical-path minutes and 80k weighted tokens were avoidable.
   - C1 added two rows to `src/closed-roots.ts` (call 36). `grammar-sets` writes `src/grammar/sets.generated.ts` from them, and the owner did not run it. The scoped check (call 48) passed over it: `scripts/grammar-sets.ts` loads `closed-roots` by a dynamic `import()`, and the record of what its test reads does not list the file.
   - The full `verify` (call 58) failed. Finding the cause, writing the file and checking it again took calls 60 to 62 and 2.7 minutes.
   - With no passing full `verify` to reuse, the gate ran its own `verify` and the full `npm test`: 9.2 minutes between P2 and P3, against about half a minute after P1 and P3.

Not findings:

- The lock waits of the start baselines (6.9 minutes in P1, 6.4 in P4): the owners worked on beside them.
- P2's scoped check that failed on two lint errors (call 48, 5.5 minutes): its tests passed and were not run again.
- P4's timing runs between code changes (calls 20 to 24 and 40 to 43): they brought three cases from over 100 s to between 2 and 5 s.
- The 20k tokens of reads of closed files: later clusters changed or called those files.
- The one procedure miss (`conducting.md#phase-end`, P1 call 57): the section is already tagged for `hand-off`; the owner's own `head -40` cut it.

## Sketch

1. **For finding 1:** the fix the ledger already describes, a read hook that answers a long read of a code file before the preflight commit with its outline.
   - **Confidence:** low on the fix
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 140k weighted tokens`
2. **For finding 2:** in `scripts/hooks/diagnose-background.mjs`, end every diagnosis with one line: *To stop it: TaskStop <id>, in the same message as your next call; `pkill -f` is refused here.* The line for a process stuck on stdin stays as it is. Its test takes P4 call 44, a script behind a `grep` that moved to the background.
   - **Confidence:** medium-high
   - **Tier:** `unattended`
   - **Probe:** `hook diagnose-background`
3. **For finding 3:** in `scripts/plan.ts`, a flag `--cases FILE` on `make`. Each line of the file is a goal and the rules in force for it. Each case runs in a process of its own, a few at once, with a limit of `--seconds N` (30 by default), and prints its time, its states and its answer, or *cut at N s*. One hung case then hides no other. The output without the flag stays as it is. `planner-files` needs such trials next, on a second application.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/[\s\S]*makePlan\(/` or `phase-owner: bash /plan -- make[^;&|]*--cases/`
4. **For finding 4:** in `scripts/hooks/procedure-at-edit.mjs`, a `grammar-sets` warning on an edit of `src/closed-roots.ts`: run `npm run grammar-sets -- --write` and `npm test -- scripts/grammar-sets.test.ts` before the scoped check, which does not select that test. The hook's `bashEdits` does find `src/closed-roots.ts` in P2 call 36, so the warning would have fired there. The other modules that `parserInventories` in `scripts/grammar-sets.ts` loads could take the same warning.
   - **Confidence:** medium-high
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/closed-roots.ts` or `phase-owner: bash /src\/closed-roots\.ts/`

## Open questions

- **Finding 3: a tool or a sentence?** (a) The `--cases` flag. (b) More words in the bullet on one-off scripts in `.claude/agents/phase-owner.md`, asking for a limit on each case. That bullet already asks for the smallest size first and a stop at the first slow case, and both owners had it and still ran several cases with no limit for each. **Recommendation:** (a) (medium confidence).
- **Finding 4: a warning, or a scoped check that selects the test?** (a) The warning. (b) `scripts/lib/changed-scope.ts` also counts a dynamic `import()` as an import, which covers every such module but may select more tests; how many is not measured. **Recommendation:** (a) now, and (b) if a later retro finds another test missed this way (medium confidence).

## Ledger watch

OPT-051: no effect, 2 `diagnose-background` fires (P3 call 46, P4 call 44); after each the owner still ran a refused `pkill -f` and listed pids (119k, finding 2); 0 `deny-stdin-read` fires, and no heredoc hung on stdin
OPT-101: not exercised, no phase parked; P1 looked up the last story's handoff (calls 10 and 48) for an ordinary one
OPT-152: not exercised, no *Machine stops* section, and the lock's log accounts for both long waits
OPT-154: no effect, P2's C1 added files and edited a page, and its full scoped check (call 48, 5.5 min) failed only on lint errors with no `--lints` run before it; P3 ran `--lints` first on C3 (call 32, 57 s) and it caught nothing
OPT-161: not exercised, trigger not met: P2's full `verify` failed on `grammar-sets.test.ts`, which no recording step had run
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-196: not exercised, P2, P3 and P4 each started the full `verify` after the commit had returned, and no commit beside one failed
OPT-207: no effect, P3 call 32 still followed a piped `npm test` with `;` and a `--lints` check; the test had passed, so nothing was lost
OPT-218: promote, P1 call 28 printed the summaries of four pages whole (6k tokens, 21k of carry) to find the few sections on occasions, and call 31 then read one section of them
OPT-240: not exercised, trigger not met: the profiles were of the slow search itself, not of one process of a build
OPT-245: not exercised, the owners recorded their changed tests before the scoped checks, and the gate refused no phase for a missing record
OPT-247: promote, P4 calls 34 to 37 ran four probes in a row to learn why a plan under an instruction came back as *none* (119k); one probe that printed both worlds, the open fact and the search's reason would have cost about 45k (medium confidence)
OPT-259: not exercised, the probe matched commit messages that name the command; no owner recorded every test
OPT-263: no effect, P1's `inforce.ts` gave its log a window of 0 and ran again (calls 37 and 38), and P4's `c6-probe.ts` first failed on an import that was not exported (calls 32 and 33); neither script checked its setup
OPT-267: helped, the warning fired on P1 call 15, and the owner's later section reads (calls 25 and 31) used `outline -- --prose`
OPT-268: not exercised, trigger not met: each timing run followed a code change or asked new cases
OPT-273: no effect, P3 call 46 and P4 call 44 each ran several cases with no limit for each and hit the Bash timeout (5.0 and 6.7 min, finding 3)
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing

## Sizes

- `planner-files`: left at 4, under the ratio's 8. The last retro had already raised it from 2 on the evidence of `planner-unknowns`. This story ran 4 phases on the same search, writer and tests, one of them a map that built nothing, and `planner-files` adds goals over a set and a second application, about as much again.
- Stories outside the epic: left alone. None of their part lines names the planner or a search threaded through it.
