# One parse of each text in the page lint

**Status:** IN PROGRESS, 2026-12-24, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: C1, open. The lint's stdout, stderr and exit code are byte-identical with `--no-cache`.
- D2: C1, open. The page cache's `pages` are the same.
- D3: C1, open. User CPU, three runs before and three after, in the commit message.
- D4: C1, open. `npm run engine-diff -- --diff`.
- D5: C1, open. `npm run round-trip -- --check`.
- D6: C1, open. The three named tests, then `npm test`.
- D7: C1, open. `npm run verify`.
- C1 (D1, D2, D3, D4, D5, D6, D7): landable. Size ~30k; forecast one phase.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/lint/ageben-docs.ts`, `src/lint/word-bank-docs.ts`, `src/parse/corpus-parse.ts` (its comment only); settles D1, D2, D3, D4, D5, D6 and D7.

## Open files

None.

## Facts

- The outputs of the unedited code are in `tmp/scratch/lint-before/`.

## Decisions settled

None; the story leaves none open.
