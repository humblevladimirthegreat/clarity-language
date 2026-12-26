# Rulings on lists, *before* and *instead*

**Status:** IN PROGRESS (2026-12-26, phase 1 under way).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (every idea is built or dropped): C1, C2, C3; all of the ideas' points hold, none dropped.
- D2 (each decision in a sentence on its page, its row holds the reading): decisions 1, 2, 3 and 5 in C1, 4 in C2, 6 in C3.
- D3 (each row of the probe table is a test): C1, C2, C3, each beside its decision.
- D4 (`npm run truth-check` passes, none of the sentences of decisions 1 to 5 a question of reach): C1, C2.
- D5 (`realize -- view` writes decision 6's sentence back): C3.
- D6 (each decision has its own commit and ledger line): C1, C2, C3.
- D7 (`npm run engine-diff -- --diff`): after C3.
- D8 (`npm run round-trip -- --check`): after C3.
- D9 (`npm run build`): after C3.
- D10 (`npm test`): after C3.
- D11 (`npm run verify -- --changed`): each cluster's check.

- C1 (D1, D2, D3, D4, D6): landable. Decisions 1, 2, 3 and 5: a sentence each on `joins.md#join-endings`, `hooks.md#instead-el`, `verb-and-stance-joins.md#vp-clause-forms` and `list-structure.md#respectively`, a `truth` rule on each row (`src/grammar/joins/lists.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/joins/structure.ts`, `src/grammar/hooks/in-clause.ts`), the settled reading alone in `src/truth-check/pairs.ts`, tests in `src/truth-check/pairs.test.ts` and the solver's tests. No answer of the solver changes.
- C2 (D1, D2, D3, D4, D6): landable. Decision 4: `docs/grammar/intermediate/same-role-words.md`, `src/grammar/relations/same-role.ts`, `src/interpret/translate-members.ts`, `src/interpret/translate.ts`, `src/truth-check/pairs.ts`, `src/interpret/translate-members.test.ts`.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. Decision 6: `docs/grammar/intermediate/list-structure.md`, `src/grammar/joins/structure.ts`, `src/parse/scope.ts` (`sharedHookJoin`), tests of the reader and the realizer; then the end of the story.

Forecast: two phases (C1 and C2 about 60k each, C3 about 40k, then the closing checks), the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D6, D11): the files of its line in the map.
- C2 (D1, D2, D3, D4, D6, D11): the files of its line in the map.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10, D11): the files of its line in the map, then the end of the story.

## Open files

None.

## Facts

- `src/truth-check/pairs.ts` builds each pair in `inside()`. The unsettled places are the `notYet` constant (decision 5), `if (own.hook) return { …, readings: [whole, outerCovers(bareOf(inner, sort), true)] }` (decision 2), `twoLists` (decision 3), and the two builds of `{A} zal {P}` with `{A} {P} {Q} vam` (decision 1).
- `sharedHookJoin(before, job)` in `src/parse/scope.ts` places a hook after a list's join, for the reader (`src/interpret/read-units.ts`) and the gloss (`src/parse/gloss-structure.ts`).
- In the solver, a claim under *not yet* or *no longer* has `ctx.deny`, and `memberClaimsOf` is then not asked (`src/interpret/translate.ts`, *Row 76*).

## Decisions settled

- The six decisions of the story, by its picks.
