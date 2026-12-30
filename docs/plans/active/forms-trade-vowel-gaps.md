# forms-trade-vowel-gaps: handoff

**Status:** IN PROGRESS, 2026-12-30, phase 1.
**Landable cut:** none (no cluster is committed yet).

**Files:** `scripts/cheat-sheet-blocks.ts`, `docs/grammar/intermediate/rank-joins.md`, `docs/grammar/intermediate/set-joins.md`, `src/forms/bare-endings.ts`, `src/forms/retie-data.ts`, `src/forms/retie-data.test.ts`, `src/find/query.test.ts`, `src/find/rewrite.test.ts`, `src/realize/details-place.test.ts`, `src/realize/details-range.test.ts`, `src/flashcards.test.ts`, `src/forms/word.test.ts`, `src/english-helper/cases.tsv`, `src/english-helper/cases.ts`, `src/knowledge/stored-hashes.ts`, `docs/meta/procedures/retie.md`, `docs/meta/procedures/cheat-sheets.md`

## Work map

- D1 (a `series=` marker names jobs, an unknown one throws, same tables): C1, open.
- D2 (the retie moves a bare series vowel in a `cue`, with a test): C2, open.
- D3 (each test of gaps 3 and 4 by job, or moves with the retie): C2, open.
- D4 (gap 5's cause named, fixed or listed): C2, open.
- D5 (scratch tree traded: the build fails only on what the trade breaks): C3, open.
- D6 (`engine-diff -- --forms FILE` changes no case): C3, open.
- D7 (scratch worktree removed, no next trial, `verify -- --changed`): C3, open.

- C1 (D1): landable.
- C2 (D2, D3, D4): landable.
- C3 (D5, D6, D7): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/cheat-sheet-blocks.ts` (`arityRows`), the five markers in `rank-joins.md` and `set-joins.md`, the marker's description on `cheat-sheets.md` if it has one.
2. C2: `respellNote` (`src/forms/bare-endings.ts`) and its test in `src/forms/retie-data.test.ts`; the tests of gaps 3 to 5, traced on a scratch traded tree first.
3. C3: the scratch tree made again from the branch, traded, retied and built; `engine-diff -- --forms`.

## Open files

None.

## Facts

- The trade: `openBack` `ao` → `ae`, `openFront` `ae` → `ao` in `src/grammar/forms/vowel-series.ts`. `parser.JOIN_SERIES` jobs: and, rankMore, inOrder (`ao`), not, everythingBut, rankLess, orExactlyOne, andOr (`ae`), equalRank, anythingBut.

## Decisions settled

- Autonomous: the retie moves a bare series vowel in a `cue` rather than listing it, since a cue is stated word for word on its page, which moves (`src/closed-words.test.ts`).
