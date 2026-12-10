# Tips from the backlog-store-cloud run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `backlog-store-cloud.md`: one planner (eight research units at once, plan check passed in round 1, no revision or trim), then phases 1 to 4. Phases 1 to 3 had fable conductors and phase 4 an opus one. The retro pack failed (see the follow-up of this date), so this retro measured with the session ids and the main checkout's `token-report`.
**Related:** [planning.md](../../../meta/procedures/planning.md), [conduct.ts](../../../../scripts/conduct.ts), [run-queue-procs.ts](../../../../scripts/lib/run-queue-procs.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $69.24 and 12.8M weighted tokens: planning 17 minutes ($11.50), P1 23, P2 21, P3 19, then a 15.7-minute stop with no session running, then P4 10. Planning qualified for nothing: its research ran in one round, and the plan check passed first time. The ceiling-wide `context beyond 80k` is 6.4% of spend. Phase 3's three large units (L1, W1, W2, each about 150k peak) needed no continuation, so their size is not a finding here.

### Tokens

2. **W2's brief carried a false claim about today's code from the epic, and W2 spent calls proving it false** (about 115k weighted). The epic section the brief quoted (`backlog-store.md#part-2-cloud-runs`, *The landing*) says the run-state folder "is deleted before the merge, as run state is now". It isn't. W2 (`a3a8ea2c`, calls 15 to 19) traced `runStateDir`, `landLeftoverPlan`, `fold-run-state.ts`, `stop-cleared` and the `cloud-runs` procedure (13k + 16k + 18k + 37k + 31k) before it built the removal itself and put it to the user as a decision (*W2's run-state removal in the landing*, medium). The planner's research covered the landing (*read-only: cloud watcher and landing*) but did not check that sentence. This is the first time a retro has seen this cause.

### Time

3. **The phase 3 conductor hit the Fable model limit mid-phase. The runner saw only a missing report and stopped** (15 minutes on the critical path). At 09:32 ET, `2d86be42`'s last turn was the CLI's *You've hit your Fable limit · resets Dec 14*. L1's and W2's hand-backs had just arrived, and W1 was committed but nothing was merged. `conduct` printed `FAIL report missing tmp/state/full-runs/backlog-store-cloud-phase-3.md`, and the runner STOPPED. Phase 3's merges, test records and consolidation were then done outside any of the run's transcripts (commits 09:39 to 09:46). `--resume` started at 09:47, and phase 4 ran on opus with `fableOverride` off. The runner's ceiling check read `7d 81% (ceiling 95%)` at phase 3's start: it watches the shared week, not the Fable limit. Resuming the same conductor session on opus at once would have cost about a minute.

## Sketch

2. **Research checks an epic's claims about today's code.** In `planning.md`, at the research round (*The plan section*), add: "An epic sentence about what the code does today ('as … is now', 'unchanged') that a unit builds on is a research question. When the code says otherwise, the unit's item says what the code does and that the unit changes it." Confidence medium.
   **Tier:** deferred: a later retro finds another unit that spent 5 or more calls tracing a claim about today's code that its brief's epic or linked sections stated and the code contradicts **Probe:** `report /premise/i`
3. **Recognize a model limit, and resume the conductor on the fallback model.** In `scripts/conduct.ts`, when the session's last assistant text matches `You've hit your (\w+) limit`, print `conduct: FAIL model limit <model>, resets <when> … session <uuid>` in place of `report missing`. In `scripts/lib/run-queue-procs.ts`/`scripts/run-queue.ts`, on that line for a phase that ran on `fable` through `fableOverride`, set `fableOverride` off for the run and resume the same session (`claude --resume <session> --model opus`) with a prompt to finish its phase from its last step. For any other model, stop with that cause in the status line, not *report missing*. Confidence medium: the resume behavior in `claude -p` with a changed model needs a test.
   **Tier:** needs-user: the runner's machinery (`scripts/conduct.ts`, `scripts/lib/run-queue-procs.ts`) and spending (models)

## Open questions

- **Sketch 3: resume the session, or start a fresh conductor with `--rest`?** Resuming keeps the hand-backs of the workers that finished while the limit hit (L1, W2 here). A fresh conductor would have to rebuild them from the worktrees. **Recommendation:** resume, medium.
