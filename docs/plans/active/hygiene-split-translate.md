**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not built yet).

## Work map

- D1 (`hygiene --check source-size` lists none of the story's files): C1, open.
- D2 (`engine-diff --save --reuse` before, `--diff` after, no change): C1, open; the start record is the phase-1 baseline's `--harness`.
- D3 (`round-trip -- --check` passes): C1, open.
- D4 (`npm test` passes): C1, open.
- D5 (`verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one cluster of about 25k (`src/interpret/translate.ts`, 1508 lines, ~23.6k tokens, and the new file), one phase; `size` 1 holds.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: `src/interpret/translate.ts`, `src/interpret/translate-facts.ts` (new). Move by `npm run move-decl -- --method` the methods `Translator.sites` (1351-1353), `templateClaims` (1382-1393), `everyHingeMembers` (1395-1417), `fitLines` (1419-1439), `headLines` (1441-1455), `numberLines` (1457-1470) and `conditionalPairs` (1298-1325) to `src/interpret/translate-facts.ts`; settles D1, D2, D3, D4 and D5.

## Open files

none.

## Facts

- `Translator.finish` stays in `translate.ts`: `src/interpret/solve-fns.ts:40` maps the row `fn` name `Translator.finish` to `methods["finish"]`, and `translate()` calls `t.finish()`, which `move-decl --method` refuses.
- The other methods `SOLVE_FNS` names (`asOne`, `body`, `claim`, `firstMention`, `members`, `ranked`, `sharedDetails`, `term`, `verbJoin`) stay too, as do `reading()` and `term()` (`docs/meta/solver.md:26`), so `solver.md` is not touched.
- The moved methods are called only as `this.name(…)` inside `translate.ts`; the file is about 1381 lines after the move.
- The new file is named `translate-facts.ts` by what it holds: the `fits`, `head` and number fact lines `finish` writes after the readings, and their helpers.

## Decisions settled

none.
