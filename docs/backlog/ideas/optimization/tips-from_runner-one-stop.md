# Tips from the runner-one-stop run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `runner-one-stop.md` (planning 14:49 to 14:58 UTC, phase 1 14:58 to 15:13, phase 2 15:13 to 15:21, phase 3 15:21 to 15:38, 2026-12-08).
**Related:** [brief.ts](../../../../scripts/brief.ts), [conductor.md](../../../../.claude/agents/conductor.md), [planner.md](../../../../.claude/agents/planner.md), [planning.md, units](../../../meta/procedures/planning.md#what-a-plan-holds), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate)

## Problem

The run cost about 5.4M weighted tokens and 48 minutes: the planner 0.8M and its eight research units 0.57M (8.4 minutes), phase 1 1.8M (15.2 minutes), phase 2 0.95M (8.1 minutes) and phase 3 1.25M (16.3 minutes). Planning needed no revision and no trim, and ran `plan-check` before its commit.

**Tokens**

1. **The planner did not act on `brief`'s size warnings (about 250k weighted tokens where about 30k would do, and about 1 critical-path minute).** Its first `brief --phase` run (planner call 26) printed `[split] [large]` on R1 and `[split]` on D1, C1 and T1.
   - *R1 stayed whole.* R1 named 26 files on **May edit**: the settings rename, its callers and every test of them. The planner spent no call on the `[large]` tag. In phase 1 the first R1 worker stopped at 102k of context after 53 calls with the source edited and the tests not compiling, and a continuation did the tests in 57 calls (563k and 503k weighted tokens). The continuation spent its first 12 calls learning what the first had done: the 125-line brief again (three calls, since `cat` returned it as a saved output twice), then `git diff` of the settings, lock and args files (about 130k with carry). The conductor spent three calls on the handover note (51k). A plan with the tests as a unit of their own would have given that worker a brief of half the size that states the new names.
   - *D1 and T1 lost the tag by a merge.* The planner answered the `[split]` tags with a grep, a read and three edits (calls 27 to 31) that merged item (3) into item (2) on D1 and on T1, then ran `brief` again (call 32): four API calls at 150k of context, about 77k weighted tokens and 22 s. The work of both units stayed the same; T1 then took 49 calls and was phase 3's slowest unit. This is the cause of OPT-032, for the third time.
2. **Phase 1's consolidation deleted the unit paragraphs of phases 2 and 3, and no check read the plan before its commit (about 95k weighted tokens and 1.3 critical-path minutes, where one `plan-check` call of 1 s would do).** The phase 1 conductor consolidated with a scratch script (call 37) whose pattern for the finished units ran from `**R1 Rename` to the next heading, `### After each merge`, so it took C1, U1, T1 and T2 with it: the plan went from 155 lines to 104. The conductor then checked the commit with `npm run verify -- --since HEAD` (call 39, 58 s, 145 test files), which reads no plan. The phase 2 conductor found the paragraphs missing and restored them from the planner's commit (calls 8 to 13, about 83k weighted tokens with carry). `npm run -s plan-check` on the consolidated plan prints *phase 2: no unit paragraph for C1 under ### Units* and the same for T1 (checked on a copy of commit `50f0370e9`).

**Time**

No cause cost 5 critical-path minutes. The phases' critical paths were their slowest workers (R1 and its continuation 10.2 minutes of phase 1; T1 9.9 minutes of phase 3) plus setup, one full verify each and the consolidation.

## Sketch

1. **`brief` says what a `large` tag asks for.** In `scripts/brief.ts`, when a unit gets `large`, print one more line after the summary lines, on stderr: the unit, its count of files, and the answer wanted, such as *R1: 26 files on May edit. Units this wide have needed a second worker. Split it into units that share no file, or move its tests to a unit of the next wave, or say on its line why one worker finishes it.* About 10 lines and a test. Check first that nothing parses the summary output (`plan-check` reads the `cite` warning). The tag has now been right once (R1) and wrong twice (a unit of generated pages, a unit of 16 files), so the line offers the reason clause as an answer. This replaces OPT-029, whose bare tag changed no plan in three runs. Confidence: **medium**.
   **Tier:** unattended
2. **The conductor runs `plan-check` on the consolidated plan before its commit.** In `.claude/agents/conductor.md`, beside the line on deleting finished phases' bullets: after consolidating, run `npm run -s plan-check -- <plan>` before the commit; a script that deletes the finished units up to the next heading takes the later phases' units with it (runner-one-stop, phase 1), and `verify` does not read the plan. Two sentences. Confidence: **high**.
   **Tier:** unattended

## Open questions

1. **Should the planner have a rule for the size warnings?** The sketch above only changes what `brief` prints, and the planner ignored the bare `[large]` tag. Options: (a) the `brief` line alone; (b) also a rule in `.claude/agents/planner.md`: a `large` or `split` unit is split, or its line gets one clause saying why it stays whole, and items are never merged to clear a tag (the change OPT-032 holds deferred, extended to `large`); (c) also an issue in `scripts/lib/plan-check.ts` for a `large` unit with no such clause. (b) and (c) are outside the unattended kinds. **Recommendation:** (b), with **medium** confidence: three planners have now merged items after a `split` tag, at 46k to 77k each, and the one unit that overran here carried both tags. Leave (c) until a planner ignores the rule.
2. **Should consolidation be a script?** Each conductor writes its own scratch script or edits to delete the finished phase's bullet and unit paragraphs (phase 1 here: 4.1k characters, 23k weighted tokens for the call). Options: (a) the `plan-check` sentence alone; (b) a tool that deletes a finished phase's bullet and its units' paragraphs by name, leaving the Status line and the notes for later items to the conductor. **Recommendation:** (a) now, and (b) if a later retro finds another consolidation that removed too much or too little; **medium** confidence.

## Not yet

T1's hung test runs (phase 3's *Inefficient* line) fall under both thresholds: three runs ended at their `timeout` with nothing printed (98 s, 98 s and 66 s, calls 23, 24 and 27), of which about 3.8 minutes and 36k weighted tokens were avoidable, since a loop of `timeout 25 npm test -- FILE --test-name-pattern=NAME` then found the hung test in 33 s (call 30). Should a later retro find it again: `--test-timeout` is no fix. A scratch test that loops forever, run with `--test-timeout=3000`, still ran to the outer `timeout` and printed nothing, since the shard's output is held until the shard ends.

## Ledger watch

- OPT-003: not exercised, no rows unit among the 6 units
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest was a 96 s full verify), and each of the 3 conductor processes ended within 1 s of its transcript's last entry
- OPT-016: not exercised, the one continuation (R1) ran no `engine-diff`; 0 `engine-diff` commands in the 3 conductors and 8 workers
- OPT-017: not exercised, no unit corrected a move target or an anchor
- OPT-018: not exercised, the planner changed 1 file, the plan, and applied no trial in the worktree
- OPT-020: not exercised, no unit edited a judged grammar page and no `grammar rows` job failed
- OPT-023: not exercised, no `brief --phase` printed *no units to brief*; the phase 2 conductor found its phase's unit paragraphs missing by grep (call 8) before it ran `brief`
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` failure
- OPT-026: not exercised, a queue run with no runner session
- OPT-027: not exercised, the 3 conductors exited 0
- OPT-029: no effect, `[large]` was on R1 (26 files on **May edit**) in the planner's 2 `brief --phase` runs; the planner spent 0 calls on it and neither split nor resequenced, and R1 needed a continuation (53 and 57 calls, 1,066k weighted tokens). The first run in which the tagged unit did overrun
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole: the largest read results in the 8 workers were a brief (9k tokens) and `queues.md` (8k), and `scripts/run-queue.ts` (1,462 lines) was read by ranges
- OPT-031: not exercised, no phase ran an `engine-diff` save; phase 1's baseline build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once, as `follow-ups.md` already lists
- OPT-032: promote, after `[split]` on R1, D1, C1 and T1 (planner call 26) the planner merged item (3) into (2) on D1 and T1 with a grep, a read and 3 edits (calls 27 to 31) and ran `brief` again (call 32): 4 API calls, about 77k weighted tokens and 22 s; R1 and C1 kept the tag with no reason on their lines
- OPT-034: not exercised, the planner met no kept plan (a new plan of 155 lines)
