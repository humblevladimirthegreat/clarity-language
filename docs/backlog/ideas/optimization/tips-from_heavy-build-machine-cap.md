# Tips from the heavy-build-machine-cap run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `heavy-build-machine-cap.md` (planning and phases P1 and P2, 2026-12-07 16:33 to 17:12 UTC), in the second slot beside `agent-summaries.md`.
**Related:** [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts), [run-queue-slots.ts](../../../../scripts/lib/run-queue-slots.ts), [.gitattributes](../../../../.gitattributes), [queues.md, drift](../../../meta/procedures/queues.md#drift)

## Problem

The run cost about 4.3M weighted tokens: the planner and the two conductors 1.5M, the planner's five research units 0.5M, the four workers of P1 0.7M and the seven of P2 1.6M. It took 38.2 minutes: planning 8.6, P1 10.9, a wait of 6.6 and P2 11.7.

No token finding. The plan check passed in round 1 with no revision or trim, the research units ran at once (2.1 minutes), each phase's workers started in one message, and no worker had an Edit refused. The largest transcripts were G1 (449k, 77 tool calls on the runner loop) and A (342k), and neither holds a rerun or a large read. The costs in the phase reports' *Inefficient* lines are small: one extra scoped verify each for C and D, and four calls in G1 (72 to 75, about 30k) on tests that needed H's parser, which the plan had said no P2 unit needed.

1. **The drift check held the story for 6.6 minutes over two files that merged cleanly (6.6 critical-path minutes, should be 0).** After P1 the runner logged `drift: heavy-build-machine-cap and agent-summaries both change AGENTS.md, docs/backlog/follow-ups.md; heavy-build-machine-cap waits for agent-summaries` (16:53:37 UTC). The story then sat idle until `agent-summaries.md` merged at 17:00:09, and P2 started at 17:00:20. Nothing ran for this story in that time, and the other slot ran only its retro (7.5 minutes) and its merge: its last phase had ended at 16:51:10, before the check. The rebase that followed took 7 seconds and needed no run merger, so neither file conflicted:
   - `docs/backlog/follow-ups.md` cannot conflict: `.gitattributes` gives it `merge=union`. Every conductor that notes a follow-up appends to it when it consolidates the plan (P1 added two items), and so does every retro. So nearly any two stories that run side by side will overlap on it, and the later one will wait for the other's remaining phases, retro and merge.
   - `AGENTS.md` got one line from each story, in different sections. Neither plan's footprint held it, because the conductor makes that edit and no unit's **May edit** list names it.

   This is the first drift hold in the runner's log; slots are a day old. With `parallel` now up to 4, a later story compares against up to three others.

No other time finding. Planning was two long turns (2.3 minutes of design, 2.0 writing the plan). The slowest worker took 5.9 minutes in P1 (A) and 4.3 in P2 (G1), and the tail T 2.3. The start baseline held each conductor about 1.7 minutes, and each full verify took about 1.5. The longest gap in any transcript was 4.0 minutes, a conductor waiting on its workers.

## Sketch

1. **Hold a story only for files that can conflict.** In `driftCheck` of `scripts/lib/run-queue-phases.ts`, drop from both changed-file lists each path that `git check-attr merge` reports as `union` before `overlapPaths` compares them (about 10 lines and a test in `scripts/lib/run-queue-slots.test.ts` or `scripts/run-queue-parallel.test.ts`). `docs/meta/procedures/queues.md` (*Drift*) gets a sentence. That removes the hold that would recur most, but not this run's, which `AGENTS.md` would still have caused: the open question below covers that file. Confidence: **high** for the union files, **medium** for the rest.
   **Tier:** needs-user: it changes the runner's machinery (`scripts/lib/run-queue-phases.ts`) and loosens the drift check

## Open questions

- **How far should the drift check be loosened?** The options are:
  - (a) leave out the `merge=union` files only, as in the sketch. It is certain to be safe, and it would have saved nothing in this run.
  - (b) for an overlap that is only on editor pages (`AGENTS.md`, `docs/meta/`, `docs/backlog/`, `.claude/agents/`), hold only when `git merge-tree --write-tree run/<a> run/<b>` reports a conflict (git here is 2.55). Two lines added to different sections of a page then hold nobody, and this run's 6.6 minutes are saved. A prose overlap that conflicts later is caught at the next drift check or settled by the run merger.
  - (c) the same merge trial for every overlap, code included. A clean textual merge of two code changes to one file can still break the build, and the later story's phases would build on the stale file until the rebase.
  - (d) leave the check as it is and let the held story's wait stand.

  **Recommendation:** (a) and (b) together, **medium** confidence. The hold exists to keep a story from building on a file another story is rewriting, and a line added to another section of a rules page is not that. (c) gives up what the check is for.
- **Should a conductor's own planned edits be in the plan's footprint?** The `AGENTS.md` line was in both plans, done by the conductor, so the footprint check at planning could not see the overlap. Listing such edits (a **May edit** line on the phase, say) would move the hold to before P1, where it costs more, unless (b) above also applies there. No recommendation: one run is no basis.

## Ledger watch

- OPT-003: not exercised, no rows unit: the 11 units and the tail edited runner scripts, their tests and procedure pages
- OPT-011: not exercised, no Bash call of the 2 conductors ran to its timeout (the longest were the 100 s wait for the baseline and the full verifies, 94 s and 88 s), and each process ended within 1 s of its transcript's last entry
- OPT-016: not exercised, no continuation, and 0 `engine-diff` calls in the 11 worker transcripts
- OPT-017: not exercised, no unit corrected a move target or an anchor; G1's 4 calls on a failing check came from a dependency on H that the plan missed
- OPT-018: not exercised, the planner wrote only the plan, a scratch sed script for it and its state file in 29 calls, and the plan gave no count from a trial
- OPT-019: helped, 0 refused Edits in 11 workers, against 11 in 5 of 13 in the run that found it, though 7 of the 11 ran `sed -i` or a scratch-script edit; G1 read 3 lines of `run-queue-parallel.test.ts` after its `sed -i` on it and before its next Edit (calls 66 to 68)
