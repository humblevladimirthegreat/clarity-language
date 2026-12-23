# Handoff: forms-drill-at-boundary

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (the merge runs the drill's compare only for a boundary path): C1, open.
- D2 (the paths come from the list the boundary's build check reads): C1, open.
- D3 (the merge test holds an interior branch that skips the compare and a boundary branch that runs it): C1, open.
- D4 (`queues.md#the-merge` says when the merge runs the compare): C2, open.
- D5 (`grammar-tables.md#forms-drill`, *The baseline*, says when the full drill runs and that the boundary test stands in otherwise): C2, open.

Clusters:

- C1 (D1, D2, D3): not landable (the two pages would still name the old folders).
- C2 (D4, D5): landable

Forecast: one phase, as sized (`outline --cluster` puts both clusters at about 29k together).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `scripts/lib/run-queue-phases.ts` (`verifyAfterRebase`, `DRILL_PATHS`), `scripts/lib/run-queue-merge.test.ts` (*merge: the forms drill's compare after the rebase*).
- C2 (D4, D5): `docs/meta/procedures/queues.md` (`#the-merge`), `docs/meta/grammar-tables.md` (`#forms-drill`; `#by-id`, which names the drill as the check of a short literal), `scripts/lint-form-literals.ts` (comments that say the same).

## Open files

None.

## Facts

- `BOUNDARY_PATHS` and `isBoundaryPath(path)` (`src/forms/boundary.ts`, which imports nothing) are the list. `lint inventory sides` reads it through `scripts/lib/spelling-boundary.ts`.
- The list holds every kind of path the story names: `src/forms/` (the boundary, `word.peggy` with its generated blocks, `respell.ts`, `code-table.ts`), `src/grammar/forms/` and `src/grammar/data-forms.generated.ts` (the form tables and the data sets), and the generated word parser `src/generated/word-parser.js` and `.d.ts`, both tracked.
- `git diff --name-only` lists a rename by its new path alone, so a module moved from the boundary into an interior folder shows no boundary path without `--no-renames` (checked in a scratch repo).

## Decisions settled

- Autonomous (code shape): the merge reads its changed paths with `--no-renames`, so a file moved out of the boundary runs the compare. `changedFiles` itself keeps git's default, since a caller that filters on added files would then count a moved one.
- Autonomous (code shape): `DRILL_PATHS` goes, with `isBoundaryPath` in its place, since a second name for the same list could drift.
