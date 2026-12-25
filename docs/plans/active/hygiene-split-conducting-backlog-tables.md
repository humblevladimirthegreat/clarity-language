# Split the conducting, backlog and grammar tables pages

**Status:** IN PROGRESS, 2026-12-25, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`hygiene -- --check meta-size` lists none of the three pages and none of the new ones): C1, C2, C3; open.
- D2 (`npm run lint:meta-docs` passes): C1, C2, C3; open.
- D3 (`npm test` passes): C1, C2, C3; open.
- D4 (`own-phase` prints fewer tokens than 8861, the report lists each paragraph a task no longer loads): C1; open. The loads before the split are saved under `tmp/scratch/before/`.
- D5 (`npm run verify -- --changed` passes, run once, last): C3; open.

- C1 (D1, D2, D3, D4): landable. The story's steps 1 to 3 and their links: `conducting.md` to `decisions.md` and `final-phase.md`, *Landable cluster ends* and *Ending the phase* under headings of their own.
- C2 (D1, D2, D3): landable. Steps 4 and 5 and their links: `backlog.md` to `backlog-store.md` and `refinement.md`, *Frontmatter fields* trimmed.
- C3 (D1, D2, D3, D5): landable. Steps 7 to 9: `grammar-tables.md` to `form-tables.md`, `shape-rows.md` and `forms-drill.md`, the sections over the cap divided, the size records.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1: `docs/meta/procedures/conducting.md`, `docs/meta/procedures/decisions.md`, `docs/meta/procedures/final-phase.md`, `AGENTS.md`, `.claude/agents/phase-owner.md`, `.claude/agents/auditor.md`, `scripts/conduct.ts`, `scripts/lib/backlog-decisions.test.ts`, and the links to the moved ids. Settles D4.
2. C2: `docs/meta/procedures/backlog.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/procedures/refinement.md`, `AGENTS.md`, `scripts/lib/meta-docs-content.ts`, `scripts/lib/meta-docs-retired.ts`, and the links to the moved ids.
3. C3: `docs/meta/grammar-tables.md`, `docs/meta/form-tables.md`, `docs/meta/shape-rows.md`, `docs/meta/forms-drill.md`, `AGENTS.md`, `scripts/lib/story-areas.ts`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, and the links to the moved ids, comments under `src/` included. Settles D1, D2, D3 and D5.

## Open files

none

## Facts

- Forecast: two phases at most, as the story's size says; C1, C2 and C3 may fit in phase 1.
- Moved ids keep their names; only the page changes. New ids: `conducting.md#landable-ends`, `conducting.md#phase-end`.

## Decisions settled

- Autonomous (code shape): a page with a `when:` tag needs a task table, so `backlog-store.md` declares tasks of its own, since the sections that move there carry only `edits` and `runs` tags.
- Autonomous (code shape): the pointer line sits under the task table of the page a section left, in the core, so that every task's reader meets it.
- Autonomous (writing): the task `refine` moves to `refinement.md`, and a task name is declared on one page only, so the sections of `backlog.md` that `refine` also loaded are named there by the task that loads each, at the step that needs it.
