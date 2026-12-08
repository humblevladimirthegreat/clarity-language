# Tips from the scope-traits-badges run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `scope-traits-badges.md` (planning 07:54 to 08:02 UTC, phase 1 08:02 to 08:18 UTC, 2026-12-08). The run cost about 2.8M weighted tokens over 24 minutes (planning 8.4, phase 1 15.9) and has no finding: no cause reached 50k weighted tokens or 5 critical-path minutes. This file holds only the watch lines.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [brief.ts](../../../../scripts/brief.ts)

## Ledger watch

- OPT-003: not exercised, no rows unit and no `probe` warning on the planner's or the conductor's brief lines (3 units and a style tail)
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest, the full verify, took 72 s), the one background task (the 89 s baseline) had ended, and the process exited 4 s after the report
- OPT-016: not exercised, no continuation and no unit that runs `engine-diff`
- OPT-017: not exercised, no unit corrected a move target or an anchor (G1 spent 3 calls, 7 to 9, finding the epic's folder, under the trigger of 5)
- OPT-018: not exercised, the planner (36 calls) applied nothing in the worktree; its count of mixed headings (4, against the 11 G1 rendered) came from a research unit, and no conductor or worker check went on it
- OPT-020: helped, the worker D1 ran `grammar-rows --prose clause.md` (call 17) before its scoped verify, saw *only gives* with no verdict, reworded once (call 18), and its one scoped verify passed. The style tail S1, a `style-editor`, whose agent file does not carry the rule, then made the same *only gives* edit with no `--prose` run: its scoped verify failed the `grammar rows` job (81 s, calls 23 to 28, about 31k weighted tokens and 1.6 critical-path minutes avoidable), as the style tail of `scope-traits-row-fields.md` did
- OPT-023: not exercised, `brief --phase 1` listed four briefs in each of its 3 runs and never printed *no units to brief*
- OPT-024: not exercised, no unit edited a file under `data/`
- OPT-025: not exercised, S1's failed `grammar rows` job listed 129 new keys, and S1 found the cause in 1 call (27), under the trigger of 3
- OPT-026: not exercised, the queue ran the plan with no runner session
- OPT-027: not exercised, the planner and the conductor both exited 0
- OPT-029: no effect, `[large]` was on G1 in the planner's 2 `brief --phase` runs and the conductor's 1 (38 files on **May edit**, 35 of them pages that `grammar-rows --render --write` writes); the planner spent 0 calls on it and neither split nor resequenced, and one worker finished G1 in 48 calls and 5.2 minutes with no continuation
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole (the longest, `src/grammar/types.ts` at 936 lines, was read in two slices)
- OPT-031: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified, and `unit-worktree add` refused once (1 call, 4 s), as `follow-ups.md` already lists
- OPT-032: not exercised, the planner's brief lines had `[large]` and `[survey]` and no `split` warning
