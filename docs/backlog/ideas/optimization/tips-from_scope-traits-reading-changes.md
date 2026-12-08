# Tips from the scope-traits-reading-changes run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `scope-traits-reading-changes.md` (planning 01:55 to 02:03 UTC, phase 1 02:03 to 02:30 UTC, 2026-12-08). No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md)

The run cost 2.9M weighted tokens and 34 minutes: planning 1.2M and 7.3 minutes (the planner and 4 research units), phase 1 1.7M and 26.9 minutes (C1, F1 and W1 at once, then the style tail S9).

The phase's critical path, for the next retro to compare:

| Step | Minutes |
|------|---------|
| Procedure and plan reads | 0.5 |
| Baseline (183 s), then the `engine-diff` save (97 s) queued behind it on the worktree's heavy lock | 4.9 |
| File-list check, probes, notes and briefs | 1.8 |
| Units, F1 the slowest (C1 6.8, W1 2.4) | 10.3 |
| Unit commits, merge, generators and the harness diff | 2.1 |
| Style tail S9 | 4.4 |
| Full verify | 1.6 |
| Follow-ups and report | 0.9 |

The largest avoidable parts were each under the bar: the 1.8 minutes of brief preparation ran after the two heavy runs instead of beside them, and the planner spent 42k weighted tokens (calls 34 to 37) on a false `[split]` warning, now in `follow-ups.md`.

## Ledger watch

- OPT-003: not exercised, no rows unit spent its cap reading engine code; the conductor's `brief --phase 1` (call 25) printed no `probe` warning, and its notes carried probe output (calls 14 to 21)
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest, the `engine-diff` save, took 294 s of 600 s, 197 s of it behind the conductor's own baseline), the background baseline had ended before the units launched, and the process exited within 5 s of its last entry
- OPT-016: not exercised, no continuation ran; C1 and F1, first workers in fresh worktrees, ran `--save --reuse` and it reused the record in 3 to 4 s
- OPT-017: not exercised, no unit corrected a move target or an anchor; F1's 6 calls (25 to 30) went on finding `grammar-tables.md`, a procedure file its brief named without a path
- OPT-018: not exercised, the planner applied nothing in the worktree (`git status` clean at call 19), and no count from a trial came up
- OPT-020: not exercised, no sentence lacked a verdict: C1, F1, W1 and S9 each ran `grammar-rows --prose` on their pages before the scoped verify (0 with no verdict each time), and 0 of 6 scoped verifies failed the `grammar rows` job
- OPT-021: helped, between starting its 4 research units (calls 11 to 14) and their answers 2.1 minutes later, the planner made 4 calls (15 to 18) on `grammar-tables.md` and `conducting.md`, about 3k tokens, and none on a file a unit's prompt names (the entry's cause: 9 calls, about 160k); after the answers it read 7 slices (calls 20 to 26, about 5k tokens)
- OPT-022: not exercised, no test run hung: all 4 worker test-file calls (C1 calls 28 and 53, F1 calls 44 and 52) ran under `timeout 90`, each ended in under 8 s, and none was cut off
- OPT-023: not exercised, the planner's 2 `brief --phase 1 --write` calls (33, 37) and the conductor's one (25) printed brief lines, never *no units to brief*
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` job failed; C1 and F1 each spent 1 call on the verify log, for a stale read-by block
