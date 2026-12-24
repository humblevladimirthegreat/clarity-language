# Round trip keeps turn parses: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (round trip variants output the same): C1, open.
- D2 (grammar-rows output byte-identical): C2, open.
- D3 (largest shard peak and user CPU, before and after): C1 and C2, open.
- D4 (`engine-diff -- --diff` reports no difference): C3, open.
- D5 (`round-trip -- --check` reports no change): C3, open.
- D6 (the five named test files, then `npm test`): C3, open.
- D7 (`npm run verify`): C3, open.

- C1 (D1, D3): landable. `keptPlainParse`, and the turns the round trip reads.
- C2 (D2, D3): landable. The witnesses the grammar rows check.
- C3 (D4, D5, D6, D7): landable. The story's closing checks, no file of its own.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3): `src/parse/corpus-parse.ts`, `src/parse/corpus-parse.test.ts`, `src/round-trip/corpus.ts`.
2. C2 (D2, D3): `src/grammar/check.ts`, and the header comment of `src/parse/corpus-parse.ts` (written in C1's pass).
3. C3 (D4, D5, D6, D7): the closing checks.

## Open files

None.

## Facts

- The "before" runs (outputs, three timed runs of each command, shard memory) are in `tmp/scratch/kt/before*`, taken on the tree before the first edit.
- Forecast: one phase; the clusters read under 15k tokens of source.

## Decisions settled

None. The story settles the memory question by its own rule: a rise of the largest shard peak over 10% limits the kept parses to the variants run alone, or leaves part 1 out.
