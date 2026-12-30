# Handoff: forms-trade-retie-gaps-12

**Status:** IN PROGRESS, 2026-12-29, phase 1 (preflight).
**Landable cut:** none (nothing built yet).

**Files:** `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/forms/bare-endings.ts`, `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `scripts/lint-form-literals.ts`, `scripts/lint-form-literals.test.ts`, `src/english-helper/cases.tsv`, `src/english-helper/coverage.test.ts`, `src/flashcards.test.ts`, `src/flashcards-claritish.test.ts`, `src/grammar/render.test.ts`, `src/plan/look-ahead.test.ts`, `data/design-search-backtest.json`, `docs/meta/procedures/retie.md`, `docs/meta/form-tables.md`

## Work map

- D1: a name that no word spells moves, shown on a traded scratch worktree, with the English helper's reading there: C1, checked in C3, open.
- D2: `--leftovers` lists a name on the old named ending that no `review` line names, with a test: C1, open.
- D3: gap 5's label is one that no grammar reads: C2, open.
- D4: gaps 2 to 4 are named by job, move, or are on a `review` line, and `lint form literals` fails on `endsWith` with an ending's letter, with a test: C2, open.
- D5: the existing tests pass, `engine-diff -- --forms` with the trade changes no case, and the procedure states what moves now: C3, open.

- C1 (D1, D2): not landable (`retie.md` states it in C3).
- C2 (D3, D4): not landable (`retie.md` states it in C3).
- C3 (D1, D5): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2): the names written in the walked texts join `nameMoves`' in `walkForms` (`scripts/lib/retie-forms.ts`, `src/forms/retie.ts`), and `formsLeftovers` lists one still on the old ending; their tests.
- C2 (D3, D4): the lint's `endsWith` check and the sites it finds; bare endings in JSON and in bold inside a code span (`src/forms/retie-source.ts`, `src/forms/bare-endings.ts`); the test lines and `cases.tsv` 88.
- C3 (D1, D5): `docs/meta/procedures/retie.md`, `docs/meta/form-tables.md`; the trade in a scratch worktree; `engine-diff -- --forms`; the full check and the landing.

## Open files

None.

## Facts

- The start baseline runs with `verify -- --baseline --reuse --snapshot`.

## Decisions settled

- **General over case by case** (autonomous): the retie moves every such name and ending wherever it stands, rather than the listed lines alone, since the next trade meets others.
