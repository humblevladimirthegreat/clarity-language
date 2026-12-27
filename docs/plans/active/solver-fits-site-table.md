# Site table for the solver's fits lines

**Status:** IN PROGRESS, 2026-12-26, phase 1.
**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1 (program hash of the core and wizard packs' log, with its CPU): C1, open.
- D2 (`engine-diff -- --diff` reports no difference): C1, open.
- D3 (`round-trip -- --check` reports no change): C1, open.
- D4 (`claims -- --solver --no-cache` prints the same line): C1, open.
- D5 (the three test files pass, CPU of `slice.test.ts` named): C1, open.
- D6 (`verify` passes): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable. Files: `src/interpret/translate-hinge-members.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-ability.ts`. Size about 24k by `outline --cluster`.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/interpret/translate-hinge-members.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-ability.ts` (D1, D2, D3, D4, D5, D6).

## Open files

None.

## Facts

- What `Translator.site` reads (`consts`, `turnOf`, `byId`, `people`, `answered`, `front`) is written only by `term` (`translate.ts`), `translate-closed.ts`, `translate-cover.ts`, `translate-answers.ts` and the constructor's callers. `fitLines`, `pairFits`, `conditionalPairs` and `fullerActs` call only `match`, which knows no translator, and helpers that write none of them.

## Decisions settled

- Autonomous: none open; the story states the design.
