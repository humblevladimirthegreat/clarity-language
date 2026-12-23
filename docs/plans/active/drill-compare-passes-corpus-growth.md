# Handoff: drill-compare-passes-corpus-growth

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (`npm test -- src/forms/drill.test.ts`): C1, open.
- D2 (`npm run forms -- --drill --compare` exits 0, baseline unchanged): C1, open.
- D3 (`npm run engine-diff -- --diff`): C1, open.
- D4 (`npm run round-trip -- --check`): C1, open.
- D5 (`npm test`): C1, open; the full `verify` runs it.
- D6 (`npm run verify -- --changed`): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable.

Forecast: one phase. C1 is about 22k by `outline --cluster`, and the story's size is 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): the compare passes growth in text counts alone.
   - `src/forms/drill.ts:483-494` (`compareLines`) returns the moved sets apart from the grown ones.
   - `src/forms/drill.test.ts:359-362`: the four cases of the story.
   - `scripts/forms.ts:59-60`, `:88`, `:96`, `:301-308`: the help, the exit codes and the `--compare` branch.
   - `docs/meta/grammar-tables.md:286`: *The baseline*.
   - `docs/backlog/ideas/optimization/tips-from_forms-words-as-parts.md`: its one sketch lands, so the file goes.
   - `docs/backlog/ideas/optimization/tips-from_forms-opaque-codes.md`: sketch 2 and its finding go; the other sketches stay.

## Open files

None.

## Facts

- The user settled the story's three decisions on 2026-12-23, each (a): growth alone passes, any fall in `texts` fails, a changed `madeOf` fails.
- `compareLines` of `scripts/lib/test-shards.ts` is another function, not touched.
- The merge's drill (`scripts/lib/run-queue-phases.ts`) reads only the exit code, so it needs no edit.

## Decisions settled

None: the story leaves no decision open.
