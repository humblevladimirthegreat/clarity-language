# Tips from the runner-hardening run

**Status:** IDEA, 2026-12-08. Written by the retro after a queue run of `runner-hardening.md` (lone story; planned 01:55 to 02:09 UTC on 2026-12-08, trimmed 02:09 to 02:11, stopped for the window until 03:00, then P1, 03:00 to 03:15, and P2, 03:15 to 03:30).
**Related:** [queues.md](../../../meta/procedures/queues.md), [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [run-queue-state.ts](../../../../scripts/lib/run-queue-state.ts), [planner.md](../../../../.claude/agents/planner.md), [worker.md](../../../../.claude/agents/worker.md)

## Problem

The run cost about 8.6M weighted tokens: planning 1.8M (the planner 1.0M, its 7 research units 0.8M), the trim 0.3M, P1 3.0M (conductor 0.7M, 7 workers 2.3M) and P2 3.4M (conductor 0.7M, 6 workers and one continuation 2.7M). The phases spent about what their tasks needed, and neither shows a time finding: 14 and 15 minutes, the slowest worker 7.0 and 7.9 minutes, the full verify 90 and 85 seconds, no gap between calls over 3.8 minutes. The avoidable cost is in planning.

1. **The planner was told 5 phases in a window that had room for none, so its plan was trimmed and the run stopped anyway (about 0.35M weighted tokens, 2 planning minutes and 1 point of the window now; about 1M weighted tokens and 10 minutes of replanning later).**
   - The planner started at 01:55 UTC with the 7-day window at 95%. `plannerBudget` (`scripts/lib/run-queue-state.ts`) takes only the reading, so the prompt said *at most 5 phases*. Two other slots were planning `simplify-numbers-trait-lines` and `scope-traits-reading-changes` at that moment, and the three planners together would spend a point themselves.
   - The planner wrote 5 phases and 20 units (63k characters, 198k weighted for the one Write, call 26). The plan budget check then counted what the budget had not: 96% plus 1.0 point left in each other slot's plan, so 2 phases of room. The trim (session `bbbbe2a1`, 24 API calls, 0.3M weighted, 2 minutes) cut P3 to P5: 7 units, 88 lines, about 16k characters, which is about 50k of the planner's Write.
   - The trim's own spend moved the window to 97%. The same check then failed on the trimmed plan (97 + 2 + 2 is over 100), and the runner stopped at 02:11 with no phase run. The trim bought nothing.
   - The run resumed at 03:00 in a fresh window (0%, ceiling 20%), where all 5 phases fit. Only the trimmed 2 ran. P3 to P5 went back as the carryover story `runner-hardening-core.md`, which names no commit, so its planner will research and write those 7 units again. This plan's own planning (1.8M weighted, 14 minutes for 20 units) puts that at about 1M weighted tokens and 10 minutes.
   - It should have cost nothing: with the other slots and the planning point counted, the budget is 0 phases, the prompt says *plan for a fresh window*, the runner stops with the plan whole, and the resume runs all 5 phases. No stop was avoidable (P1's phase budget check, 2.4 points beside the other slots' 3.8, would have failed at 96% in any case), so the 49 minutes are not counted.

2. **Ten Edits were refused on files the workers had read only through Bash (about 62k weighted tokens; should be 0).** Five of 14 workers each had one response refused with *has not been read yet*, then read the file with Read and made the same Edits again: O1 (calls 15 and 16, `backlog.test.ts`), K1 (call 9, `run-queue-settings.test.ts`), Q2 (call 11, `backlog.ts`), C2 (calls 23 to 25, `run-story-launch.test.ts`, 22k for the one response) and Q2's continuation (calls 13 to 15, `backlog.md` and `conducting.md`). `.claude/agents/worker.md` already tells workers to read the ranges they will Edit with Read, not `sed -n` (OPT-019, kept after five measured runs with no refusal), so this is one relapse of a rule that is in place.

## Sketch

1. **The planner's budget counts what the plan budget check counts, and a trim that cannot run is not made.** Three parts, the first two in `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-state.ts`:
   - `plan()` passes `plannerBudget` the reading plus the other slots' remaining forecasts, as the plan budget check's `lefts` does, with one phase for each other slot whose story is still being planned and one point for the planning itself. On this run: 95 + 2 + 1 leaves 2 phases at best, and 0 once the third planner's point lands.
   - Before the runner starts a trim, it sets aside the trim's own point and runs the first phase's budget check on the plan as it stands. When the trimmed plan would still stop for the window, it stops with the plan whole (the stop it already makes when `g.room < 1`) and makes no trim. `queues.md`'s *The ceiling* item then says so.
   - `.claude/agents/planner.md`, *Trim*: the carryover's `part` ends with the commit that holds the cut phases (`git show <hash>:docs/plans/ready/<id>.md`), and a planner whose story names such a commit starts from those units and checks them against the code, instead of researching them again. For this run the commit is `cd128f61e`; a line in `runner-hardening-core.md` naming it would save most of that story's planning now.

   Confidence: high that the budget and the check should count the same things; medium for the rule on when not to trim.
   **Tier:** needs-user: the runner's machinery and its budget checks (`scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-state.ts`), and the `planner` agent file

2. **A nudge at a worker's first Bash read of a file.** A new nudge-only hook, `scripts/hooks/nudge-read-before-edit.mjs`, registered under `PreToolUse` for Bash in `.claude/settings.json`: on a subagent's first `sed -n`, `cat` or `head` of one file under `scripts/`, `src/` or `docs/`, it adds one line of context, *Edit and Write refuse a file read only through Bash: read the ranges you will change with Read*. It fires once per agent and never denies. Confidence: medium; the sentence in `worker.md` held in five runs and slipped in this one, so one more run should show whether it is a pattern.
   **Tier:** deferred: a later retro finds Edits refused with *has not been read yet* in 3 or more workers of one run

## Open questions

1. **What should the runner do with a whole plan that does not fit a nearly full window?**
   - (a) Trim as today, but to the room left after the trim's own point.
   - (b) Check the first phase's budget before trimming, and stop with the plan whole when it would fail.
   - (c) Never trim; always stop with the plan whole and run it in the next window.

   (a) alone would have trimmed this plan to 1 phase and still stopped at P1's phase budget check. (c) loses the cases where a trimmed plan does run at once. **Recommendation:** (b), together with the budget fix, **medium** confidence: it keeps the trim for the runs it helps and costs one more check.

## Ledger watch

- OPT-003: not exercised, no rows unit among the 13 units
- OPT-011: not exercised, no conductor Bash call ran to its timeout, and no background task was open at either conductor's end (exits 1 s and 0 s after the last call)
- OPT-016: not exercised, no unit ran `engine-diff`; the one continuation (Q2) was docs and a test
- OPT-017: not exercised, no wrong move target or anchor in the phase reports or in the 6 workers read call by call
- OPT-018: not exercised, the planner edited only the plan (39 calls), and no conductor or worker call went on a planner's count
- OPT-020: not exercised, no grammar page edited and no `grammar rows` failure
- OPT-021: helped, between starting its 7 research units (calls 14 to 20) and their answers the planner made 3 calls (21 to 23), none on a file a unit's prompt named: a `git log` and two slices of an earlier plan for its shape (about 4.4k result tokens), then it waited
- OPT-022: helped, 14 of 14 workers ran all 83 `npm test -- FILE` calls under `timeout` (90, 120 or 200 s); no exit 124, so no hung run and no passing file cut off
- OPT-023: helped, at planner call 32 `brief --phase P1` printed *no units to brief* and named the phase line's wording; one Edit of that line (call 33) and the rerun (call 37) briefed all 7 units
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` failure
- OPT-026: not exercised, a queue run with no runner session
- OPT-027: not exercised, both conductors exited 0
