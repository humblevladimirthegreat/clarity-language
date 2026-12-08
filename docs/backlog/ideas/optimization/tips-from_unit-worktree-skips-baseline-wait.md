# Tips from the unit-worktree-skips-baseline-wait run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `unit-worktree-skips-baseline-wait.md` (planner, phase P1, 2026-12-08 06:12 to 06:27 UTC). The run cost about 2.2M weighted tokens over 14.5 minutes (planning 4.3, P1 10.2) and has no finding: no cause reached 50k weighted tokens or 5 critical-path minutes. The largest costs below that line were the Peggy drift of `src/generated/word-parser.js`, which made `unit-worktree add` refuse once (3 conductor calls, about 25k weighted tokens and 0.5 minutes; `follow-ups.md` already lists it), and `add`'s 57 s wait for the start baseline, which this plan removes. This file holds only the watch lines.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [worker.md](../../../../.claude/agents/worker.md)

## Ledger watch

- OPT-003: not exercised, no rows unit (4 units: 3 on scripts, 1 on procedure pages)
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest were `unit-worktree add` at 57 s and the full verify at 72 s), and the P1 conductor's process exited under 1 s after it wrote its report
- OPT-016: not exercised, no continuation (4 units, one worker each), and no worker ran `engine-diff --save --reuse`
- OPT-017: not exercised, no unit corrected a move target or an anchor (E1 replaced a lock call its brief gave it, which is neither)
- OPT-018: not exercised, the planner (21 calls) made no trial in the worktree, and no check went on a count from one
- OPT-020: not exercised, no grammar page edited
- OPT-023: not exercised, `brief --phase P1` briefed 4 units for the planner and for the conductor
- OPT-024: not exercised, no file under `data/` edited
- OPT-025: not exercised, no `grammar rows` job failed
- OPT-026: not exercised, `run-queue` ran the plan, so there was no runner session
- OPT-027: not exercised, the P1 conductor exited 0
- OPT-028: helped, the nudge fired once in each of the 4 workers (after call 3, 3, 4 and 13) and 0 of their 46 Edit and Write calls were refused; after it, V1, D1 and E1 made a short Read (1 to 128 lines) of each range before editing it, and no worker read a whole file. It also fired once in each of the planner's 4 read-only research units, which make no Edit; none read a whole file after it
- OPT-029: not exercised, the planner's `brief --phase` summary warned `split` on U1, V1 and E1 and `[large]` on none; each unit named 3 files at most
- OPT-030: not exercised, the longest code file a worker read whole was `scripts/unit-worktree.ts` at 562 lines (U1, one Read, before its 18 edits to that file and its test)
