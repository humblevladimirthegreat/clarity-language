# Tips from the runner-dependency-sync run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `runner-dependency-sync.md` (planner, phases P1 and P2, 2026-12-08 05:47 to 06:07 UTC). The run cost about 2.5M weighted tokens over 20 minutes (planning 5.7 with 1.0M, P1 7.5, P2 6.8) and has no finding: no cause reached 50k weighted tokens or 5 critical-path minutes. The largest avoidable cost measured was about 44k weighted tokens in the planner, over two causes (a `grep … | head` on `queues.md` with no `cut -c`, 28k characters in 51 lines; and 8k tokens of an earlier plan read for its shape). This file holds only the watch lines.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [nudge-read-before-edit.mjs](../../../../scripts/hooks/nudge-read-before-edit.mjs)

## Ledger watch

- OPT-003: not exercised, no rows unit (5 units, all on scripts, tests and procedure pages)
- OPT-011: not exercised, no conductor Bash call ran to its timeout, and both conductor processes exited within 1 s of their last transcript line (P1 06:00:21, P2 06:07:14)
- OPT-016: not exercised, no continuation and no unit that runs `engine-diff`
- OPT-017: not exercised, none of the 5 units corrected a move target or an anchor
- OPT-018: not exercised, the planner (29 calls) made no trial in the worktree, and no check went on a count from one
- OPT-020: not exercised, no unit edited a judged grammar page, and no scoped verify failed the `grammar rows` job (H1's one failed scoped verify was `tsc`)
- OPT-023: not exercised, the planner ran `brief --phase` for P1 and P2 and the P1 conductor for P1, and no transcript of the run has *no units to brief*
- OPT-024: not exercised, no unit edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` failure in any verify
- OPT-026: not exercised, no runner session: `npm run run-queue` ran the run
- OPT-027: not exercised, the planner and both conductors exited 0
- OPT-028: helped, the nudge fired once in each of the 5 workers and none had an Edit refused (0 *has not been read yet* in the run). After it, S1, W1, D2 and R2 made Reads (4, 3, 2 and 6, all ranged but R2's one of the 63-line `scripts/lib/run-queue-deps.ts`) of the files they then edited; H1 had already Read its files, and did not Read `scripts/build.mjs`, the file it only inspected when the nudge fired. No worker Read whole a file it only inspected. The nudge also fired once in each of 5 of the planner's 6 read-only research units, which never edit; none changed its reads after it
- OPT-029: not exercised, the planner's `brief --phase` lines for P1 and P2 had `split` warnings and no `[large]`; the widest unit (R2) changed 7 files, and no unit needed a continuation
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole: R2 read one 46-line range of `scripts/run-queue.ts` (1,411 lines)
