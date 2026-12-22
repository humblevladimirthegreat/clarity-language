# rulings-solver-terms: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).

**Landable cut:** none (nothing built yet)

## Work map

Done items, in the story's order:

- D1 `npm run engine-diff -- --diff`: only the `solve` differences the rulings name (C1, C2, C3)
- D2 `npm run round-trip -- --check` (C3)
- D3 `npm test` (C1, C2, C3)
- D4 `npm run build` (C2, C3)
- D5 `npm run verify -- --changed` (C1, C2, C3)

Clusters:

- C1 (D1, D3, D5): landable. The asker's turn (decision 1): `src/interpret/self-answer.ts`, `src/interpret/solve.ts`, `src/interpret/solve-questions.ts`, `src/interpret/translate-types.ts`, `src/interpret/translate.ts` (`persons`), `docs/meta/solver-jobs.md`. Size ~15k.
- C2 (D1, D3, D4, D5): landable. One term for a denied or joined sentence (decisions 2 and 3): `src/interpret/translate-links.ts` (`ends`, `pooled`), `src/interpret/translate.ts` (the `pronoun` case), `src/interpret/fixtures/solve-links.lp`, `src/interpret/solve-rounds.test.ts`, `src/grammar/joins/clauses.ts` (row 50), `src/grammar/dependents/stand-in-vowels.ts` (row 40), `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/intermediate/stand-in-vowels.md`. Size ~64k.
- C3 (D1, D2, D3, D4, D5): landable. The shortfall (decisions 4 and 5), row 94: a new `src/interpret/translate-margin.ts` with its test, `src/interpret/translate.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-types.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/match.ts`, `src/interpret/solve-fns.ts`, `src/grammar/numbers/special-values.ts`, `docs/grammar/advanced/special-values.md`. Size ~100k by slices.

Forecast: 2 phases, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3, D5)
2. C2 (D1, D3, D4, D5)
3. C3 (D1, D2, D3, D4, D5)

## Open files

None.

## Facts

- *Not yet* (row 72, `src/interpret/translate-phase.ts`) is the precedent for *almost*: `ctx.deny` writes `holds(neg(T))`, and the wrap's own term is written beside it, so a question with the word asks both. `match.ts` keeps a *not yet* adjective from answering the plain one (`stage`).
- Decision 5's ruling reads `har` as *never*. `restrictors.md` teaches `har` as *sometimes* and `hal` as *never*. `wrawul har`, a hair over *sometimes*, still entails *not never*, so what the ruling asks to be derived stands; its reason does not. Bare `har` has no solver row today.
- `hual` claims `T` beside `always(T)`, and *usually* (`huam`) claims no `T`.

## Decisions settled

- The five in the story, by the user (2026-12-22).

Open under them, for the owner to settle in C3:

- What *almost always* leaves of the plain claim (review later, Meanings).
- What *barely never* (`wrawul hal`) derives, which no page reads (autonomous if left with no row).
