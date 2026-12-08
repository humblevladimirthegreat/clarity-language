# Tips from the find-mass-edit run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `find-mass-edit.md` (planning 13:49 to 13:55 and 14:14 to 14:17 UTC, phase 1 14:17 to 14:30, phase 2 14:30 to 14:42, 2026-12-08).
**Related:** [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [planner.md](../../../../.claude/agents/planner.md), [queues.md, the loop](../../../meta/procedures/queues.md#the-loop)

## Problem

The run cost about 4.8M weighted tokens:

- the first planner 0.5M and its five research units 0.35M
- a second planner 0.4M and its five research units 0.43M
- the two conductors about 1.0M
- the six workers 2.1M (phase 1 1.4M, phase 2 0.76M)

It took 33.7 minutes on the critical path: planning 5.8 and then 2.7, phase 1 12.8, phase 2 12.4. No revision, trim or continuation was needed.

One cause passed the bar, on tokens. No time cause reached 5 minutes:

- The 18.8 minutes between the two planners were the user's stop, not a wait.
- Phase 1 ran `npm test` (66 s) before the full verify (97 s), because the plan's phase-end steps asked for it. The stale line of `planning.md` behind that is already in `follow-ups.md`.
- Phase 2's 5.2 minute gap was the conductor waiting for W1, the phase's one long unit.

1. **A stop between the planner and the plan check made the resume plan the story again, research included (about 830k weighted tokens and 2.7 minutes, 17% of the run).** This is the cause `tips-from_md-balance-headless-editor.md` found one story earlier at 75k, where it warned that a planner with research units would cost several times as much.
   - The first planner (`7e627d66`) ended at 13:55:47 with exit 0. It had run `plan-check` and `brief`, committed the plan and written its result file with `"outcome": "planned"`.
   - `stop` was set while it ran, so the runner stopped at `checkStop(id, "the plan check")` (`scripts/lib/run-queue-planning.ts` line 378) with the story still `todo`: *stopped on request, before the plan check*.
   - On the next launch (14:14:38), `plan()` started a new planner (`fe1fc517`) with the same prompt as the first, which says nothing of a plan in the worktree.
   - The second planner read `planning.md` whole again (call 4, 9k tokens) and started five research units (calls 9 to 15) whose questions match the first planner's four code questions: the rewrite pipeline, `FindParser`, the CLI and pass flow, the hit model, and the walker's skips. The units cost 427k and ran 14:15:35 to 14:16:43.
   - It looked for a plan only while they ran (call 17), found the committed one (call 18), ran `plan-check` (call 19) and read the plan whole (call 21). `git diff --stat` since the plan's commit showed no change under `src/find/`, `docs/meta/` or `AGENTS.md` (call 23).
   - It then made five edits (calls 24 to 28, 8 lines added and 3 removed: a sixth decision on positional edits and two usage errors) and committed the plan a second time. The run did not ask for this second pass, and no other story gets one: a plan that passes the plan check is the bar.
   - It should have cost nothing in tokens and 2 s: the plan check is a script. Had the planner looked for the plan before its research, it would have cost about 75k, as the earlier run's second planner did.

## Sketch

1. **Do not stop between the planner and the first plan check** (the runner's side, for finding 1). This is sketch 1 of `tips-from_md-balance-headless-editor.md`, unchanged: in `queueRunChecked` (`scripts/lib/run-queue-planning.ts`), call `checkStop` only before a revision's launch. A plan check that passes then commits the story as `planned`, and the stop falls at `checkPlanBudget`, so the next launch goes on with no planner. About 5 lines and one test. Two runs in a row have now shown the cause, and the second cost eleven times the first. Confidence: **medium** (read from the code and both logs; the change was not tried).
   **Tier:** opportunity: stop-before-plan-check-replans, about 830k weighted tokens and 2.7 critical-path minutes

2. **The planner looks for a kept plan before its research** (the planner's side, for finding 1, until the runner's fix lands). Add to *Research* in `.claude/agents/planner.md`, before step 1, about three lines:
   - When `docs/plans/ready/<id>.md` is already committed on the branch and the result file your prompt names says `planned`, a stopped run left a finished plan. Start no research units.
   - Run `npm run -s plan-check` and `brief --phase` on it, and `git diff --stat <the plan's commit> HEAD` over its **May edit** files. Fix only what these name, and write the result again.
   - When the diff shows a change under those files, research only the units it touches.

   The earlier run's second planner did this unasked, for 75k. The change is wording about how the planner reads and searches, in the file `OPT-017`, `OPT-018` and `OPT-032` changed. Confidence: **medium**.
   **Tier:** unattended

## Open questions

1. **Does sketch 2 stay once sketch 1 lands?**
   - (a) Keep it. It also covers a runner killed between the planner's end and the status commit, which sketch 1 does not.
   - (b) Remove it then, since no launch in `plan` mode should meet a finished plan any more.
   - **Recommendation:** (a), since three lines cost nothing when they never apply. Confidence: **medium**.

## Ledger watch

- OPT-003: not exercised, no rows unit in either phase
- OPT-011: not exercised, no conductor call reached its timeout, and both conductors exited 4 s and 6 s after their reports with no background task left
- OPT-016: not exercised, no `engine-diff` in the plan and no continuation
- OPT-017: not exercised, no unit moved a declaration; the phase 2 conductor fixed W1's test importers in one edit (call 15)
- OPT-018: not exercised, neither planner applied the story's change in the worktree
- OPT-020: not exercised, no unit edited a judged grammar page (0 files under `docs/grammar/`)
- OPT-023: not exercised, `brief --phase` printed no *no units to brief* in 4 transcripts
- OPT-024: not exercised, 0 files changed under `data/`
- OPT-025: not exercised, no `grammar rows` failure in any worker's verify
- OPT-026: not exercised, `run-queue` ran the plan, with no runner session
- OPT-027: not exercised, both conductors exited 0
- OPT-029: no effect, no `[large]` on the planners' 6 brief lines; W1 got `[split] [large]` in the phase 2 conductor's brief only after the conductor added 2 test files (16 on **May edit**), and one worker finished it in 49 calls with no continuation and no split
- OPT-030: not exercised, the longest file read whole was `src/find/pass.ts` at 583 to 621 lines (F1 call 4, W1 call 4), under 1,000
- OPT-031: not exercised, no start-of-phase `engine-diff` save in either phase
- OPT-032: not exercised, `[split]` on F1, K1 and W1 in both planners' brief lines, and neither planner merged or renumbered a unit's items after it (0 calls)
- OPT-033: helped, the phase 2 conductor read *When a plan lands* at setup (call 15) and its last commit `e5d88f906` removed the plan (122 lines; no run-state folder existed); the runner did not stop on *the plan was not consolidated away*
