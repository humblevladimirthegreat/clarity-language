# Handoff: forms-trade-retie-gaps-9

**Status:** IN PROGRESS, 2026-12-28, phase 1, preflight.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (the two test files pass on the traded tree, or their literals are listed): C1, C2 for the code, C3 for the trial, open.
- D2 (a test's pattern that names a moved ending): C1, open.
- D3 (a hint whose word the text does not spell): C2, open.
- D4 (the IPA of a stressed word): C2, open.
- D5 (a bare ending with the plural `x`): C2, open.
- D6 (`mnemonic` and `definition` cells): C2, open.
- D7 (an ending after a payload or a gloss label, and the pages of 7): C2, open.
- D8 (the templates of 8): C1, open.
- D9 (tests and `retie.md#closed-forms`): C1, C2, open.

- C1 (D2, D8, D9): landable. `lint form literals` reads tests for ending letters, and each test it names is fixed.
- C2 (D3, D4, D5, D6, D7, D9): landable. The retie.
- C3 (D1): landable. The trade in a scratch worktree, the full `verify`, the landing.

Forecast: 1 phase. C1 is about 25k, C2 about 60k with its tests and page, C3 a scratch trade with little to read.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/lint-form-literals.ts`, `scripts/lint-form-literals.test.ts`, `docs/meta/form-tables.md`, and the tests the lint names (`src/grammar/claims.test.ts`, `src/parse/lexicon-check.test.ts`, `src/core-vocabulary.test.ts`, `scripts/lib/claims-solver.test.ts` and others).
2. C2: `src/retie/derived.ts`, `src/forms/retie.ts`, `src/forms/retie-source.ts`, `src/forms/retie-data.ts`, `src/forms/lone-words.ts`, their tests, `docs/meta/procedures/retie.md`, `docs/meta/glosses.md`, `docs/meta/grammar-docs.md`, `docs/meta/translation-exercises.md`, `src/grammar/spans/core.ts`.
3. C3: the trial in a scratch worktree, then the full `verify` and the landing, with `docs/backlog/ideas/root-cause/ageben-marked-in-test-literals.md`.

## Open files

None.

## Facts

- The baseline ran at the phase's start.

## Decisions settled

- **Case by case, not the general change** (autonomous, general fix or case by case). The eight gaps share no recipe: a pattern, a template, a hint, an IPA, a fragment, a data cell and a payload are each another place a form stands. The general changes are written down in `ageben-marked-in-test-literals.md`, and a mark on a literal reaches one of the eight (the `on` of gap 2).
- **Gaps 1 and 8 are closed by the lint, not by a `review` line** (autonomous, code shape). The lint already names both kinds in code and skips tests alone; reading tests too names a new one in the build that brings it, before any trial. The tests of `src/forms/` and `src/retie/` stay out, since they hold both spellings of a trade.
