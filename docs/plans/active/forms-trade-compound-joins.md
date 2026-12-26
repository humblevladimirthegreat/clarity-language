# Dictionary compounds: the join follows its ending

**Status:** IN PROGRESS (2026-12-26, phase 1, preflight).
**Landable cut:** none (nothing built yet).

## Work map

- D1: decision 1 (a) is built, in C1 and C2: open. Shown by a trade of `concrete` and `named` committed and retied in a scratch tree, where `src/flashcards.test.ts` passes.
- D2: a test holds it, and `docs/meta/procedures/retie.md#closed-forms` says what moves, in C2: open.
- D3: the idea `compound-joins-follow-their-ending.md` is deleted, in C2: open.
- D4: `npm run engine-diff -- --diff` reports no reading changed, after C2: open.

- C1 (D1): landable. The `join` column names the ending by its job, and the loader and its callers read it so.
- C2 (D1, D2, D3, D4): landable. The closed-form retie moves each stem whose join moved, and names a stem that another split or word then takes.

Forecast: 2 phases at most (C1 about 50k, C2 about 100k with the trial), the story's `size`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `data/lexicon-compounds.csv`, `src/lexicon-compounds.ts`, `src/lexicon-compounds.test.ts`, `src/flashcards.ts`, `src/flashcards-letters.ts`, `src/root-tails-place.ts`, `src/lexicon-place.ts`, `src/lexicon-place.test.ts`, `src/compound-fill.ts`, `src/compound-fill.test.ts`, `scripts/compound-fill.ts`, `src/parse/classify.ts`, `scripts/lib/llms-txt.ts`, `src/forms/hook-compound-trade.test.ts`, `src/forms/ending-trade.test.ts`, `src/forms/retie-data.ts`, `src/forms/retie-data.test.ts`, `docs/meta/procedures/lexicon.md`.
2. C2: `src/forms/respell.ts`, `src/forms/map.ts`, `src/forms/retie.ts`, `src/forms/retie-source.ts`, `src/forms/retie-data.ts`, `src/forms/retie-data.test.ts`, `src/forms/retie-committed.test.ts`, `src/parse/default-tables.ts`, `docs/meta/procedures/retie.md`, `docs/backlog/ideas/agent-created/compound-joins-follow-their-ending.md`.

## Open files

None.

## Facts

- 1011 rows: 805 join on `concrete` (8 of them with a hook on the right), 142 on `abstract`, 64 have no join (a tail suffix).
- Every reader of the CSV's `join` goes through `parseCompoundCsv` (`src/lexicon-compounds.ts`), but for `src/forms/retie-data.ts` and the trade tests, which read the columns raw.

## Decisions settled

- Decision 1 of the story: (a), by the user, 2026-12-25.
- The `stem` column stays, spelled out and held to `left + join + right` by the row checks (autonomous). The merge driver and the core vocabulary key rows by it, and the retie reads the old stem from it.
