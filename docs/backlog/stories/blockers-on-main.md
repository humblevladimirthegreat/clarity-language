---
{
  "status": "planned",
  "epic": null,
  "priority": 0,
  "after": [],
  "related": [
    "runner-settings-file"
  ],
  "size": 2,
  "defer_until": null
}
---
**Design authority:** *none*. Code and tooling only: the runner, the conductor's instructions and the queue procedures. No grammar, data or published output changes. User's word, 2026-12-06: the user never edits anything in a run worktree to settle a blocker; write this as a lone story, first in the queue. The choices below are the agent's recommendation, which the user asked to have written up.

## Problem

When a phase's conductor returns `BLOCKED`, everything about the block lives only on the run branch `run/<id>` (`docs/meta/procedures/queues.md#a-parked-story`):

- the conductor writes the open decisions into the epic and moves the epic to `docs/backlog/epics/refining/` there (for a lone story, into the story's body there);
- the runner commits the phase reports to `docs/plans/run-state/<id>/` there (the commit `run state of <id>.md, stopped by the runner`);
- the user settles the decision in the run worktree (`docs/meta/procedures/runs.md#resuming-a-stopped-run`, steps 1 to 4);
- `--resume` reads the run worktree to see whether the decision is still open (`decisionSettled` in `scripts/lib/backlog.ts`, called from `QueueRun.settled` in `scripts/run-queue.ts`).

The stop line (`read its report in docs/plans/run-state/<id>/ on run/<id>`) points at a folder that does not exist in the user's checkout. The user has to find the worktree and edit files in it.

A planner's `blocked` already works the way the user wants: the runner writes the decision on `main`, and the run branch carries none of it (`docs/meta/procedures/queues.md#a-parked-story`, the second paragraph). This story makes a conductor's `BLOCKED` work the same way.

## Change

1. **The conductor writes the blocker into its phase report, not into the epic.** On `BLOCKED` it no longer moves the epic to `refining/` and no longer edits the epic's or the lone story's Open decisions on the run branch. Its phase report carries the whole write-up under an **Open decisions** heading: each decision numbered, its options lettered, and a **Recommendation** line, in the shape an epic's Open decisions take today. Update `.claude/agents/conductor.md` and the `BLOCKED` steps of `docs/meta/procedures/conducting.md` to match.
2. **The runner writes the blocker on `main`.** When a phase returns `BLOCKED`, the runner makes one commit on `main` that holds:
   - the run's phase reports in `docs/plans/run-state/<id>/`: the run-state commit, cherry-picked from the run branch onto `main`, so that when the run branch later rebases onto `main`, git drops the run branch's copy as already applied;
   - the open decisions copied from the phase report into the story's own body (`docs/backlog/stories/<id>.md`), under **Open decisions**, for a story in an epic as for a lone story. The epic stays in `ready/`, so the epic's other stories go on, as they do today.

   The commit holds those paths only, like the runner's story commits.
3. **The stop line names `main`'s path**: `read its report in docs/plans/run-state/<id>/`, with no `on run/<id>`, and the Open decisions in `docs/backlog/stories/<id>.md`.
4. **The user settles on `main`.** They add the **User decision (date):** line under each decision in the story's body in their own checkout. Nothing in the run worktree needs editing.
5. **`--resume` reads `main`.** `QueueRun.settled` checks the story's body on `main` for an open decision for a story a phase's `BLOCKED` parked, the same check a lone story gets today (`hasOpenDecision`). `decisionSettled` no longer needs a worktree root for that case.
6. **On resume, the runner carries the decision into the run.** Before it launches the phase with `--rest`, it rebases `run/<id>` onto `main` (the run merger takes a conflict, as between phases), so the story body with the user's decision is on the run branch. It then does what `docs/meta/procedures/runs.md#resuming-a-stopped-run` step 3 asks of the runner session: changes the restart note on the plan's Status line to say the decision is settled and where the phase restarts, and commits the plan alone. The conductor's brief for the `--rest` phase names the story's body as where the decision is recorded, beside the epic.
7. **Docs.** Rewrite the conductor `BLOCKED` paragraph of `docs/meta/procedures/queues.md#a-parked-story` and steps 1 to 4 of `docs/meta/procedures/runs.md#resuming-a-stopped-run` to say the decision is recorded in the story's body on `main`, and that the user never edits a run worktree. Keep the runs-mode path (a runner session the user talks to) consistent: there too the decision goes into the story's body on `main`.

## Not changed

- A planner's `blocked` keeps moving the epic to `refining/` on `main`, which holds back every story of the epic, since a planner's decision is about the part before any of it is built.
- A decision that affects the epic's other stories is not detected. If one turns up, the user moves the epic to `refining/` on `main` by hand during settling.

## Checks

- Tests in `scripts/run-queue.test.ts` for a phase `BLOCKED`: the commit on `main` holds the phase reports and the story's Open decisions, the epic does not move, and the stop line names the `main` path; for `--resume`: a story whose body on `main` still has an open decision stays parked, a settled one is rebased onto `main` and its phase reruns with `--rest`, and the rebase drops the cherry-picked run-state commit without a conflict.
- `npm run verify` passes with no new errors.
