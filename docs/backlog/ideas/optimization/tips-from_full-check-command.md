# Tips from full-check-command

**Status:** IDEA, 2026-12-26 (retro of `full-check-command.md`).
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), `scripts/lib/full-check-records.ts`, `scripts/test-doc-reads.ts`

Two phases, each one phase owner with no subagents: 2.6M weighted tokens, $8.18, 34 and 110 minutes. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. The Definition of Done asked for one finished run of the whole command (103 minutes), so most of phase 2's wait was needed.

## Problem

Tokens:

1. **Code read long while mapping** (P1, calls 10, 11 and 19 to 21): **about 80k weighted tokens avoidable** (medium confidence).
   - The owner printed `test-doc-reads.ts`, `build-job-reads.ts` and `build.mjs` whole, 350 lines of `test.mjs`, the ends of `grammar-check.ts` and `lint-cheat-sheet-print.ts`, and long ranges of the cache modules, all in Bash. The carry was about 148k.
   - It needed what each command prints, its exit codes and a few exported functions. Outlines and those declarations would have carried about 65k. The phase report names four of these files itself.

Time:

2. **A long run stopped at the phase's end and started again by the next phase** (P1 calls 35 and 50, P2 call 7): **about 15 to 20 critical-path minutes avoidable** (high confidence on the cause, medium-low on the total).
   - P1 started the four slow checks at 04:50 over a worktree of the fork from `main`, and stopped them at 05:02, 11 minutes into `truth-check --full`, because the cluster did not fit under its context threshold. P2 started the same check from nothing at 05:11.
   - Left running, the checks would have been about 20 minutes in when P2 started, less what P1's full `verify` beside them would have cost. P2 had little to do but wait for them.
3. **`read-records` records 3 tests at once** (P2, call 7): **about 12 critical-path minutes avoidable** (medium confidence).
   - It took 52 of the run's 103 minutes: about 49 for 853 test files and 3 for 30 build jobs. `record` in `scripts/lib/full-check-records.ts` passes no `--jobs`, so both recorders use their default of 3. The solver's checks run 4.
   - The machine has 12 cores. While the check ran, the mean load was about 5 to 10 and the least free memory 7.3 GB, with another story under way.
   - At 4 jobs the check should take about 40 minutes. It was the last to run, so every minute was on the critical path. Each refill of `full-check.md` will pay the same.

## Sketch

1. **For finding 1:** the fix the ledger holds under this key. No new one.
   - **Confidence:** low
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, 80k weighted tokens
2. **For finding 2:** let an owner leave a long run going past its phase, when the run works on a fixed commit in its own worktree and no later edit changes what it does. The handoff would name its log, its process id and how to tell that it finished, and the next owner would take it over. The place is the hand-off steps of `docs/meta/procedures/conducting.md`. Whether the process outlives its owner, in a driver session and under `claude -p`, was not tried.
   - **Confidence:** low
   - **Tier:** opportunity: long-run-stopped-at-phase-end, 15 critical-path minutes
3. **For finding 3:** in `scripts/lib/full-check-records.ts`, have `record` pass `--jobs 4` to both recorders, as `solverLaws` does. The recorders' own default stays at 3 for their other callers.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `bash /npm run (?:-s )?full-check(?! -- --(?:blame|save-passes|help))/`

## Open questions

- **How many tests should `read-records` record at once?** (a) 4, as the solver's checks do. (b) 6, which could save about 25 minutes, but its peak memory beside another story was not measured. (c) Leave it at 3, since `cache-records-fresh.md` may take the check out of the command. **Recommendation (medium):** (a). It is one flag, and that story has no priority yet.

## Ledger watch

OPT-045: not exercised, the matched calls only wrote code and a test that name the `--json` flag
OPT-051: helped, 0 `deny-stdin-read` fires and no heredoc hung; the 1 `diagnose-background` fire (P2 call 33, a wait chained after other work outlived its 600 s) was followed by no poll of the moved call's output
OPT-060: not exercised, no follow-ups refill: the owner only read the file
OPT-098: not exercised, no leaf ran; the matched report line is about the owner's own context
OPT-132: not exercised, no leaf ran; the matched report line is about the owner's own context
OPT-152: not exercised, no *Machine stops* section, and the lock waits came to 5.2 min in all
OPT-154: helped, P1 call 42 ran `--changed --lints` first and met the findings of two lint jobs with no test run; after the fix `--lints` passed in 49 s and the scoped check passed the first time in 64 s (calls 44 and 45)
OPT-161: not exercised, trigger not met: no recording step named a failing test before a full `verify`
OPT-174: helped, P1 tried the three quick checks first (call 33), and both phases ran the long checks in the background beside other work: P2 wrote up the laws' failure meanwhile, with about 4 turns of waiting only at the end (calls 34 to 38, 75k)
OPT-195: not exercised, trigger not met: P2 sorted the 1709 gaps with a script (call 42), not by hand
OPT-203: not exercised, no recorded job failed
OPT-218: not exercised, trigger not met: no owner printed the summaries of three or more pages whole
OPT-226: not exercised, trigger not met: the laws had 1 break
OPT-230: not exercised, no edit of `src/solver-laws/lists.ts`; the matched calls only read or name it
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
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
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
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
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
