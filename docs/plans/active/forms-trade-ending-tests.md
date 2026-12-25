**Status:** IN PROGRESS, 2026-12-25, phase 1.

**Landable cut:** none (no cluster is committed yet).

# forms-trade-ending-tests: handoff

## Work map

- D1: open (C1). Each site the story names, and those the wider `grep` found: `src/parse/gloss-inverse.ts` (three `/[lmn]$/`), `src/parse/classify.ts`, `src/compound-fill.ts`, `src/lexicon-compounds.ts`, `src/root-tails-place.ts` (a compound's join letter), `src/grammar/claim-checks.ts`, `src/english-helper/analyze.ts`.
- D2: open (C2). The cause: `slotDomains` (`src/round-trip/variants.ts`) sorts each slot's values by their letters and `exampleVariants` keeps the first 6, so a trade changes which variants are kept, not how one is spelled (`an→aol` of the traded tree is `al→aon`, which the untraded cap cuts).
- D3: open (C3).
- D4: open (C1, C2; checked at the phase's end).

Clusters:

- C1 (D1): landable. Endings named by job at every site, through one lookup in `src/forms/`.
- C2 (D2): landable. The slot domains in the order of their members' jobs, the variant ratchet lowered to it, then a traded scratch tree's `round-trip -- --variants`.
- C3 (D3): landable. The lint's class check, its test, and `docs/meta/grammar-tables.md#by-id`.

Forecast: 1 phase, as the story's size says.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1 (D1): the files of D1, `src/forms/word-endings.ts` (new) and its test.
- C2 (D2, D4): `src/round-trip/variants.ts`, `src/round-trip/variants.test.ts`, `src/forms/ending-trade.test.ts`, `src/round-trip/variant-ratchet*`, `docs/meta/realizer.md`.
- C3 (D3): `scripts/lint-form-literals.ts`, `scripts/lint-form-literals.test.ts`, `docs/meta/grammar-tables.md`, `scripts/lib/build-jobs.ts`.

## Open files

none

## Facts

- `src/root-shape.ts` and `src/place-root.ts` test `[lm]r` inside a root (D-58). No trade moves a root's letters, so the two lines keep them.

## Decisions settled

- **The order of a slot's values (autonomous).** By the member's place in its set, not by letters: only an order no trade moves keeps the capped variants the same. The untraded tree then keeps other variants than before, so the variant ratchet is lowered to them once.
- **Where the lint looks for a class of ending letters (autonomous).** In all of `src/` and `scripts/`, tests aside, since four of the sites the story names are outside the engine folders.
- **`[lm]r` in a root (autonomous).** Marked `// form: <reason>`: the rule is on a root's own letters, and the lexicon's roots stay where a trade of the endings moves them.
