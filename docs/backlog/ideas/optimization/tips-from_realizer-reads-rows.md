# Tips from the realizer-reads-rows run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `realizer-reads-rows.md` (planning and phases P1 to P4, 2026-12-07 17:00 to 19:22 UTC).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [conductor.md](../../../../.claude/agents/conductor.md), [guard-wait-loop.mjs](../../../../scripts/hooks/guard-wait-loop.mjs), [grammar-rows.ts](../../../../scripts/grammar-rows.ts), [optimizations.md](../../../meta/procedures/optimizations.md)

## Problem

The run cost about 17.4M weighted tokens: planning 2.6M (its seven research units 1.5M), P1 2.2M, P2 7.7M, P3 3.5M, P4 1.5M. It took 142 minutes: planning 13.3, P1 35.8, a wait of 23.4, P2 26.7, P3 26.2, P4 16.3. The plan check passed in round 1, with no revision and no trim.

The wait is no finding. The runner stopped at 17:49 because `heavy-build-machine-cap.md` in the other slot had stopped at its merge (*main moved past the branch after the rebase*), and it was started again by hand at 18:12. Commit `090880e1a` has since made the runner rebase again instead of stopping.

Token findings:

1. **The plan kept the research map's line numbers and dropped its rows and code sites** (P2; about 1.6M weighted tokens and up to 11 critical-path minutes, both estimates). Two of the planner's research units (860k) returned one line for each of the 131 canonical choices: its kind, its family, the `file:function:line` that makes the choice, and the id of the row that cites its anchor. The plan gave each row unit only its `realizer.md` line numbers, and its row step told the worker to find the row and the code site again.
   - **Lookups.** Each of the 8 row units looked both up before writing. R2 made its first row edit at call 34 of 48, R1 at 33, R4 at 35, R6 at 38, R7 at 29, and R3 by script at call 42. Apart from the lister of finding 2, R2 spent about 140k on it (calls 4 to 6 and 16 to 24) and R3 about 300k (calls 16 to 37). I estimate 1.6M across the 8 units, about half of it avoidable.
   - **Continuations.** R2, R4, R5 and R7 hit the cap and needed a second worker (1.44M, and 4.7 minutes after the last first worker ended). Each spent about 100k finding its place again. The conductor's report says so: *one unit per 18 lines is too large*.
   - **The NR unit.** The plan split the lines by the family of each choice's first anchor, not by the file of its row. About 50 lines sat on rows in another unit's files or on no row, went under **No row**, and were checked and stated a second time by a thirteenth worker (615k, 6.9 critical-path minutes, first edit at call 38 of 60). The map's row ids would have let the planner give each line to the unit that holds its row.
   - With the map in the units' hands, P2's 13 workers would have cost about 4.9M instead of 6.5M.

2. **Fourteen workers each wrote a scratch lister of rows** (P2 and P3; about 600k weighted tokens, about 450k avoidable). `npm run -s grammar-rows -- --page PAGE.md` prints only counts, so R1 to R7 and NR each wrote a `tmp/scratch/*-rows.ts` that prints rows with id, cites, class keys and `prefer`, after reading `src/grammar/index.ts` and `types.ts` to learn the shapes: R2 calls 7 to 15 (about 75k), R3 calls 6 to 15 (about 95k). E1 to E6 each wrote one that prints `prefer` for a list of row ids (about 15k each), and the P4 conductor a third kind. A flag would cost one call, about 10k per worker.

Time findings:

3. **The P1 conductor waited 10.4 minutes on its own shell** (P1, conductor call 73, 17:38:57 to 17:49:18). The background `engine-diff -- --diff --save` had ended at 17:38:52 with 0 differences. Five seconds later the conductor ran `pid=$(pgrep -f 'tsx scripts/engine-diff.ts --diff --save' | head -1); [ -n "$pid" ] && timeout 590 tail --pid=$pid -f /dev/null`. The pattern is in that command's own command line, so `pgrep -f` returned the shell that ran it, and `tail --pid` ran to the 590 s timeout. It should have cost nothing. `guard-wait-loop` let it through: it knows `pgrep -f` only inside `while`, `until` or a `-c` shell.

## Sketch

1. `.claude/agents/planner.md`, *Research* step 3, two sentences: when a research unit returns one line per item that a unit's step would look up again (the row, the code site), the plan keeps those lines for the units and gives each item to the unit whose files hold its row; a plan that keeps only the item numbers sends every worker to find them again. Worked example: R2's item would read *lines 59 to 133 of the table below*, each line with `hookJob.span | claim.ts:bodyPieces:213`, and the row step would start at *read the code site named*. Confidence **medium**: the saving is an estimate, and the lines add about 6k tokens to the plan or its run state.
   **Tier:** needs-user: the fix has two shapes (Open question 1), one of which changes the planner's rule to commit the plan alone, and `planner.md` is not among the agent files the unattended kinds name
2. `scripts/grammar-rows.ts`: a `--rows` flag that takes row files, `PAGE.md` or `PAGE.md#anchor`, or row ids, and prints one line per construction row: id, `file:line`, cites, class keys, `prefer`. Add it to the usage line the script prints. It changes no output that other code reads. Confidence **high** that it replaces the listers; **medium** on the saving, since finding 1's fix removes part of the need in a run like this one.
   **Tier:** unattended
3. Two parts, both small:
   - `scripts/hooks/guard-wait-loop.mjs` and its test: also deny a command that holds both `pgrep -f` and `tail --pid`, with the conductor's exact command as the test case. This is not the `for` pattern of OPT-004, which was reverted: a `tail --pid` beside a `pgrep -f` always waits on the pid `pgrep` found.
   - `.claude/agents/conductor.md`, the item on the per-phase harness diff, one sentence: when the diff is still running after the verify, wait on its log's last line under `timeout` (`until grep -q '^exit' <log>; do sleep 5; done`), never on a pid from `pgrep -f`, which returns your own shell.

   Confidence **high** for the sentence, **medium** for the pattern.
   **Tier:** unattended

## Open questions

1. **Where the research lines live.**
   - (a) In the plan's findings, as one table per unit. The planner still commits the plan alone, and `npm run brief` can cite the unit's table. The plan grows by about 6k tokens until the phase's consolidation removes the table.
   - (b) In a file under the plan's run state, committed with the plan, which each unit's item names. The plan stays short, but the planner's rule to commit the plan alone changes, and the plan check must accept the file.

   **Recommendation:** (a), confidence **medium**: it changes no rule, and consolidation already drops what later phases do not need.
2. **Whether the unit split should follow the rows.** Giving each line to the unit that holds its row would have removed most of the NR unit, but a unit's line count then follows the files and can pass 18 lines. The run added a sizing line to `docs/meta/grammar-tables.md` (a row unit 37 to 94 calls with its continuation). **Recommendation:** split by the row's file and cap a row unit at about 12 lines, confidence **low**: one run measured it.

## Ledger watch

- OPT-003: promote, the trigger was met: 6 of P2's 8 rows units made their first row edit at call 29 to 42 of 48 to 53 after reading `src/realize/` for each choice, 4 hit the cap (continuations 1.44M), and none of the 8 brief summary lines carried a `probe` warning
- OPT-011: not exercised, no command had an empty file variable; the one Bash timeout (P3 conductor call 14, about 70 `npm run deps` calls, 120 s) had `</dev/null`, ended in the background and was read at call 23; the 4 conductors exited 0.2 s to 0.4 s after their last event
- OPT-016: not exercised, the 4 continuations (R2, R4, R5, R7 of P2) belong to units that run no `engine-diff`: 0 calls in P2's 13 workers
- OPT-017: not exercised, no unit spent 5 calls correcting a move target or an anchor; R3 spent 4 (calls 21 to 24) confirming an anchor the plan had listed as cited by no row
- OPT-018: not exercised, the planner edited only the plan and its state file in 49 calls, and no report names a count from a planner's trial
- OPT-019: helped, 4 refused edits in 3 of 26 workers (F1 call 41, E2 calls 33 and 34, E4 call 24), all *has not been read yet* and none *modified since read*: 0.15 per worker against 0.85 (11 in 13 workers) in the run that found it
