# full-check-drill

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a merge that changes a boundary file runs no drill, and a test shows its other checks as before, in the same order): C2, open.
- D2 (`npm run full-check -- --check forms-drill` runs the full drill, and a test shows that a moved set is a failure that names the set): C1, open.
- D3 (`npm run -s deps -- --uses` finds no declaration left that only the gate used): C2, open.
- D4 (`forms-drill.md` holds the rule of item 3, and no page or agent definition says that a merge runs the drill): C2, open.
- D5 (a pass for `forms-drill`): C1, open.
- D6 (`npm test` passes): C2, open.
- D7 (`npm run verify -- --since origin/main` passes): C2, open.

- C1 (D2, D5): landable. The check joins the command, with its pass and its row in `docs/meta/full-check.md`; the merge still runs the drill too.
- C2 (D1, D3, D4, D6, D7): landable. The merge's compare, its fix prompt and what only they used go, with the pages that name them; then the landing.

Forecast: one phase, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D2, D5): `scripts/full-check.ts`, `scripts/lib/full-check-output.ts`, `scripts/lib/full-check-output.test.ts`, `scripts/lib/full-check-passes.json`, `scripts/lib/test-doc-reads.json`, `docs/meta/full-check.md`.
- C2 (D1, D3, D4, D6, D7): `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `docs/meta/forms-drill.md`, `docs/meta/form-tables.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`.

## Open files

None.

## Facts

- The branch forks from `main` at `4bf58a7b0`. The drill reads `src/`, `data/` and `docs/grammar/` alone (`DrillInputs`, `scripts/lib/forms-drill-last.ts`), and the story changes nothing there.
- `runs.md`, `session-builds.md` and the agent definitions do not name the merge's drill, so they need no edit.

## Decisions settled

- **The first pass** (autonomous). `--save-passes` refuses a branch that has changed code. The check runs on this branch while `src/`, `data/`, `docs/grammar/` and the drill's own scripts are `main`'s, so its pass is one of the fork commit, and is recorded by hand as that, as `full-check-tests` and `full-check-variants` did.
- **What a failure's `case` is** (autonomous, code shape): the set's name alone, since the counts of a moved set differ from commit to commit and `--blame` would take one fault for two.

## Decisions for the user

None.
