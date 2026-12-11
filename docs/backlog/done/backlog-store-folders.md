---
{
  "epic": "backlog-store.md",
  "after": [
    "backlog-store-parks"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "reload": true
}
---
Part 4, folders (backlog-store.md#part-4-folders): every epic in `docs/backlog/epics/`, ready by its **Status:** keyword and the store's parks, with `ready/` and `refining/` gone; a run's handoff and run state where they are today, in `docs/plans/active/` and `docs/plans/run-state/`; a done story still moved to `done/`; `plan-paths.ts` on the new epic place, still finding an epic in the old ones until Part 5; the files moved in one commit on `main` by an upgrade step, after the raised version drains and reloads the runner; the procedure docs, `AGENTS.md` and the agent files that name a folder. Its proofs are its Definition of Done.

## Definition of Done

- Every epic is `docs/backlog/epics/<name>.md`, and `docs/backlog/epics/ready/` and `docs/backlog/epics/refining/` are gone.
- In the test world: an epic whose **Status:** is `REFINING` makes its stories not ready, and `next --explain` says *epic refining*; changing the keyword to `READY` makes them ready, with no file moved.
- `next --explain`, the refinement report and the runner UI read an epic's block from its **Status:** keyword through one schema, and none reads a folder for it.
- A done story still moves to `docs/backlog/done/` in its run's merge.
- The files move in one commit on `main`, made by an upgrade step that changes no table, after the raised store version drains and reloads the runner. Today's upgrade steps cannot do this: `StoreUpgrade` (`scripts/lib/backlog-store.ts`) sees only the store's records and SQL, inside the upgrade's transaction, with no checkout and no git. This story adds a kind of step that is given the main checkout, moves files there and commits, and that a second run finds nothing to do.
- The upgrade step on a fixture (epics in both folders) leaves one commit, every file in its new place, and `next --explain` printing what it printed before; a second run of the step adds no commit.
- A scan test: under `scripts/`, only `plan-paths.ts` names an epic folder, old or new. Exempt are test files and fixtures, which build the old layout on purpose (the upgrade step's own fixture among them); the readers of older layouts, `backlog-legacy.ts`, `backlog-legacy-fixture.ts` and `backlog-migrate.ts`; and the upgrade step. Today nine other files outside the tests name one through the `plan-paths.ts` constants, and the comment at the top of `backlog-standing.ts` names `epics/ready/`.
- `ideas.md`'s folder table, `planning.md`, `backlog.md`, `conducting.md`, `standing-epics.md`, `AGENTS.md` and `.claude/agents/auditor.md`, the docs that name an epic folder today, name the new one. `queues.md`, `runs.md`, `cloud-runs.md` and `.claude/agents/phase-owner.md` name only plan folders; they stay as they are (open decision 1).
- `npm run verify -- --changed` passes.

## Open decisions

1. **One folder per run names the planner's plan.** The phase-owner runner writes no plan: a run keeps its handoff at `docs/plans/active/<id>.md` and its run state under `docs/plans/run-state/<id>/`, and no file moves from `ready/` to `active/` any more. Out-of-date passages: this story's *a plan at `docs/plans/<id>/plan.md` beside its reports and notes, never moved, with `ready/`, `active/` and `run-state/` gone* and *still finding an epic or a plan in the old ones*; `backlog-store.md#one-folder-per-run` (a plan written by the planner, its phase reports and unit notes, the plan's **Status:** line on phases and units done); `backlog-store.md#moving-the-files` (*an epic or a plan in the old ones*, *each plan and run-state folder*); and three bullets of the part's former Proof list, kept here and left out of the Definition of Done: *A planner's plan lands at `docs/plans/<id>/plan.md`. A full run leaves no rename of a plan in the branch's log, and no `docs/plans/<id>/` on `main` after the merge.*; *A run branch whose plan is in `docs/plans/active/` runs its next phase and merges on the new code.*; and the fixture's *a plan in `active/` with a run-state folder* and the scan test's *or a plan folder*.
   - (a) Rewrite the half for the handoff: one folder per run, `docs/plans/<id>/`, holds the handoff and the run state and is deleted whole before the merge; `active/` and `run-state/` go. Proofs: a phase owner's handoff lands in `docs/plans/<id>/`, no `docs/plans/<id>/` is on `main` after the merge, a run branch whose handoff is in `docs/plans/active/` runs its next phase and merges on the new code, and the fixture and scan test cover the run folder.
   - (b) Drop the half: `docs/plans/active/` and `docs/plans/run-state/` stay, and the part moves epics only.

   Under either option, the readers of past commits keep the old plan paths: `planAt` (`scripts/lib/old-plans.ts`) tries `PLAN_DIRS` at a commit for `run-stats`, and `token-report-closure.ts` reads `docs/plans/active/<id>.md` at a commit. Under (a) the upgrade step also meets what is on `main` today: five folders under `docs/plans/run-state/` and `docs/plans/active/units.md`.

   **Recommendation:** (b) (medium). The half's reason was the move of a plan from `ready/` to `active/`, which the phase-owner runner no longer makes; (a) still saves splitting one run over two folders, if that is worth an upgrade step.

   **User decision (2026-12-10):** (b). `docs/plans/active/` and `docs/plans/run-state/` stay, and the part moves epics only: the upgrade step, its fixture and the scan test cover epic folders alone, and `backlog-store.md` Part 4 says so. The readers of past commits keep the old plan paths.
