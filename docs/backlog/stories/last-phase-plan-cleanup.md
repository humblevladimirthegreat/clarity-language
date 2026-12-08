---
{
  "status": "planned",
  "epic": null,
  "priority": 0,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "reload": true
}
---
# A plan's last phase deletes the plan, and the runner goes on when it does not

**Design authority:** `docs/meta/procedures/conducting.md` (*Consolidate*: when a plan lands, its last phase deletes the plan and its run-state folder with `git rm` in one commit) and `docs/meta/procedures/queues.md` (*The loop*, step 5; *Stops*).

## The problem

The runner has stopped three times with `phase <P> was the last, but the plan was not consolidated away`:

- `optimization-refill-2026-12-08`, 2026-12-08, after P1. The conductor's commit `878a59399` (`consolidate after P1`) cut the plan to a stub, with Status `DONE` and `### Phases` reading `No phases left.`, but left the file in `docs/plans/ready/`.
- `who-knows-what`, 2026-12-07, after P2 (consolidation commit `ebd7080cc`, one line changed).
- `grammar-tables-first-leftovers`, 2026-12-04, after P4 (consolidation commit `fb850e963`).

Each time the phase's work was done and checked. Only the plan file was left behind, so a person had to `git rm` it by hand and resume.

There are two bugs.

1. **The conductor never deletes the plan after the last phase.** `.claude/agents/conductor.md` lists the sections of `conducting.md` the conductor reads: *Open decisions*, *Stop and alert*, *Phases*, *Commits* and some steps of *Running with workers*. *Consolidate* is not among them, and that is the section with the rule (*When a plan lands*, line 330 at this writing). The agent file's own consolidation bullet (line 53) says only to drop finished phases' bullets and record them on the Status line. So the last phase consolidates the plan like any other phase and leaves a stub.
2. **The runner stops instead of going on.** In `runPhases` (`scripts/lib/run-queue-phases.ts`, the `return tr.stop(...)` at about line 119), a plan that still exists with no phase left to run is a stop. Nothing is wrong at that point: the phase reported `DONE` and its checks passed. The runner can safely finish the cleanup itself and go on to the audit, the retro and the merge.

## The change

1. **Conductor.** Teach the conductor the last-phase rule. Either add *Consolidate* (or just its *When a plan lands* paragraph) to the agent file's read list, or add a bullet beside the consolidation bullet. The bullet would say that when this phase is the plan's last (no phase bullet is left after the finished ones are dropped), consolidating means landing: `git rm` the plan and `docs/plans/run-state/<plan>/` in one commit, and move any *Decided by agent* entries the user has not reviewed to the epic's Status line first, as *Consolidate* says. If it helps, `npm run conduct` or the conductor's prompt can tell the conductor that its phase is the plan's last.
2. **Runner, after a phase.** When a `DONE` phase leaves the plan in the tree with no runnable phase left (the case that now stops), the runner removes the plan itself instead of stopping. In the run worktree it runs `git rm` on the plan file and on `docs/plans/run-state/<id>/` (if that folder exists) in one commit. The commit message names the story and says the runner removed a plan that its last phase left behind. The runner logs one line saying so (for example `run-queue: <id> phase <P> was the last, but the plan was left in the tree; the runner removed it`), then sets the story to `merging` and returns, as the loop already does when the plan is gone (`planText(...) === null`). If the plan's Status line holds *Decided by agent* entries the user has not reviewed, the runner does not discard them: it either moves them to the epic's Status line as *Consolidate* says, or stops (the only case where a stop remains), with a reason that names them.
3. **Runner, at the top of the loop.** Make the resume path handle the same state too. Today the loop looks up `phases.find((p) => p.name === running().life.phase)!` (about line 45) for a plan that may list only finished or folded phases, and that `!` hides a missing match. A resumed story whose plan lists no runnable phase should take the same cleanup path as step 2, not crash or rerun a finished phase.
4. **Docs, in the same change.** In `docs/meta/procedures/queues.md`, *The loop* step 5 should say what the runner does with a plan left after its last phase. *Stops* should drop or narrow the case. If the last-phase rule or the read list changes in `.claude/agents/conductor.md`, keep `conducting.md` *Consolidate* consistent with it.

## Files

`scripts/lib/run-queue-phases.ts` and its tests (`scripts/run-queue.test.ts` drives the phase loop), `.claude/agents/conductor.md`, `docs/meta/procedures/queues.md`, and `docs/meta/procedures/conducting.md` if needed. These are runner files on the always-review list (`backlog.md#kinds`). This story is the user's request, so it is not a standing epic's `auto` story.

**Definition of Done:** `npm test` passes, with new tests covering: (a) a `DONE` last phase whose plan is left in the tree, where the runner removes the plan and the run-state folder, sets `merging` and records no stop; (b) the same state reached on resume; (c) a leftover plan whose Status line holds unreviewed *Decided by agent* entries, handled as step 2 says. `npm run verify -- --changed` passes, and the runner reloads after the merge (`reload` is set on this story).
