# Handoff: design-search-letters-and-landing

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (one function reads `form.letter`; the form space, the cost terms and the program use it): C1, open.
- D2 (no letter or class of letters written out under `scripts/lib/design-search/`, tests and `gaps.ts` aside): C1, open. Sites: `form-space.ts`, `cost.ts`, `sweep.ts`, `dossier.ts`, `feature.ts`, `estimate.ts`, `dimensions.ts`, `count-rows.ts`.
- D3 (`--cost` and `--facts` print the same lines): C1, open. The output from before the story is in `tmp/scratch/letters/` (`cost-before.txt`, `facts-before.txt`, `facts-before.lp`).
- D4 (the dossier names each moved member's spelling root, then the two commands of `retie.md#closed-forms`): C2, open.
- D5 (the count covers every set the trade moves and every place the retie walks): C2, open.
- D6 (`design-search.md#dossier` says so; `rewriteCommand` is gone): C2, open.

- C1 (D1, D2, D3): landable. A new `scripts/lib/design-search/letters.ts` and its callers.
- C2 (D4, D5, D6): landable. The landing of a searched move, the retie's walk as a function the dossier can count with, and the doc section.

Forecast: C1 about 60k and C2 about 81k by `outline --cluster`, one to two phases, which the story's size of 2 holds.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1: `scripts/lib/design-search/letters.ts` (new), `form-space.ts`, `cost.ts`, `program.ts`, `sweep.ts`, `dossier.ts`, `feature.ts`, `estimate.ts`, `dimensions.ts`, `count-rows.ts`. Settles D1, D2 and D3.
2. C2: `scripts/design-search.ts`, `scripts/design-search.test.ts`, `scripts/lib/design-search/dossier.ts` and its test, `scripts/lib/design-search/build-record.ts`, `scripts/lib/design-search/landing.ts` (new), `scripts/lib/retie-forms.ts`, `scripts/retie-docs.ts`, `docs/meta/design-search.md`. Settles D4, D5 and D6.

## Open files

none

## Facts

- No inventory the search makes moves a letter (`spellingRoot`, `src/forms/inventory.ts`: a reference to `form.letter` is no root's), so the tree's alphabet is every design's.
- `program.ts` needs a character outside the alphabet kept as its own segment, since its `orthography` rule refuses it.

## Decisions settled

- Code shape (autonomous): the alphabet is a module of the design search, not of `src/forms/`; the functions that take a spelling and no design read the tree's alphabet.
- Code shape (autonomous): the count comes from the retie's own walk over the candidate's forms map, not from a second counter, so it counts what the retie would respell.
