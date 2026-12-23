# Handoff: forms-no-copied-tables

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1: `parser.JOIN_SERIES`' jobs in camelCase, `parser.JOIN_SERIES_CONSTRUCTIONS` gone. C1, open.
- D2: `grammar-sets` fails a job that is not camelCase, with a test. C1, open.
- D3: `parser.SPAN_ENDPOINT_KIND` names marker members by job, no glyph, no `…Spoken` job. C2, open.
- D4: `writtenMembers` goes by the `written` flag of the table that spells the member. C2, open.
- D5: `docs/meta/grammar-tables.md` names neither the copy (C1) nor the letter test (C2). Open.
- D6: `forms --drill --compare` passes, the baseline changing only for the two sets and `madeOf` lines naming them. C3, open.
- D7: `engine-diff --diff` reports no reading changed. C3, open.

Clusters:

- C1 (D1, D2, D5): landable.
- C2 (D3, D4, D5): landable.
- C3 (D6, D7): landable.

Forecast: one phase (C1 about 25k of context, C2 about 15k, C3 about 10k), as `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D5): `src/grammar/forms/join-series.ts`, `join-series-constructions.ts` (deleted), every form table whose `same` names a join series job, `src/forms/tables.ts`, `src/parse/series.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/numeric-prefixes.ts`, `scripts/grammar-sets.ts` with its test, every reader of the copy under `src/` and `scripts/` (one script), the generated files, `docs/meta/grammar-tables.md`.
2. C2 (D3, D4, D5): `src/grammar/types.ts`, `src/grammar/forms/span-endpoint-kind.ts`, `src/forms/map.ts`, `src/forms/tables.ts`, `src/forms/drill-sets.ts`, `src/forms/drill.test.ts`, `scripts/grammar-sets.ts`, `docs/meta/grammar-tables.md`.
3. C3 (D6, D7): `src/forms/drill-baseline.json`.

## Open files

None.

## Facts

- The morph gloss prints a join series' old job name (`rank/more`, `or-exactly-one`): `joinSeriesNames` in `src/parse/series.ts` gives it, so the names stay there as gloss labels.

## Decisions settled

- **How a range end's marker names its written twin** (autonomous, code shape, medium): a form table member that names another by `same` may also name its `written` twin, a member of a `written` table (`{ job: "plus", same: "form.numberMarker.plus", written: "form.writtenMarker.plus" }`). The set holds both spellings and the inventory the spoken one. Two members under one job break the rule that a job is unique in its set, and a list of the spoken markers alone would drop the written ones that the story says the set names. Decision 5 of `forms-from-rows.md#open-decisions` calls the twin a member value.
