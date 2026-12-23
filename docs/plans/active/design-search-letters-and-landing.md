# Handoff: design-search-letters-and-landing

**Status:** IN PROGRESS, 2026-12-23, phase 1 (every Done item holds; the landing is left).

**Landable cut:** C2: D1, D2, D3, D4, D5 and D6 hold through it.

## Work map

- D1 (one function reads `form.letter`; the form space, the cost terms and the program use it): C1, holds.
- D2 (no letter or class of letters written out under `scripts/lib/design-search/`, tests and `gaps.ts` aside): C1, holds. Sites: `form-space.ts`, `cost.ts`, `sweep.ts`, `dossier.ts`, `feature.ts`, `estimate.ts`, `dimensions.ts`, `count-rows.ts`.
- D3 (`--cost` and `--facts` print the same lines): C1, holds. The output from before the story is in `tmp/scratch/letters/` (`cost-before.txt`, `facts-before.txt`, `facts-before.lp`).
- D4 (the dossier names each moved member's spelling root, then the two commands of `retie.md#closed-forms`): C2, holds.
- D5 (the count covers every set the trade moves and every place the retie walks): C2, holds.
- D6 (`design-search.md#dossier` says so; `rewriteCommand` is gone): C2, holds.

- C1 (D1, D2, D3): landable. A new `scripts/lib/design-search/letters.ts` and its callers.
- C2 (D4, D5, D6): landable. The landing of a searched move, the retie's walk as a function the dossier can count with, and the doc section.

Forecast: C1 about 60k and C2 about 81k by `outline --cluster`, one to two phases, which the story's size of 2 holds.

## Done items that hold

- D1, D2: `scripts/lib/design-search/letters.test.ts`, whose last test reads every file of the folder for a letter written out.
- D3: `--cost`, `--facts` and the facts file compared byte for byte with the output from before the story.
- D4: `landing.test.ts` (the edits alone spell the candidate's inventory, for each buildable set) and `dossier.test.ts`.
- D5: the trade of `closed.turn` made in the tree gave 1045 respellings in 138 files in the retie's dry run, and the dossier says the same.
- D6: `docs/meta/design-search.md#dossier`; nothing names `rewriteCommand`.

## Closed files

- `scripts/lib/design-search/letters.ts`
- `scripts/lib/design-search/landing.ts`
- `scripts/lib/design-search/dossier.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-inputs.ts`
- `src/forms/retie-data.ts`

## Clusters left

none

## Open files

none

## Facts

- No inventory the search makes moves a letter (`spellingRoot`, `src/forms/inventory.ts`: a reference to `form.letter` is no root's), so the tree's alphabet is every design's.
- `program.ts` needs a character outside the alphabet kept as its own segment, since its `orthography` rule refuses it.

- How the count is reached: `respelledBy` (`landing.ts`) makes the map `forms -- --map` would write once the edits are in (`formsMap` from the tree's inventory to the candidate's), and runs the retie's own walk under it (`walkForms` over `formsRetieInputs`), writing and printing nothing. It leaves out the edits themselves.

## Decisions settled

- Code shape (autonomous): the alphabet is a module of the design search, not of `src/forms/`; the functions that take a spelling and no design read the tree's alphabet.
- Code shape (autonomous): the count comes from the retie's own walk over the candidate's forms map, not from a second counter, so it counts what the retie would respell.
- Following the design (autonomous): `retie-docs --forms` now leaves a closed word or overlay row alone when the map moves that row's own member. It traded two edited rows back before, so the path the dossier names would have undone the move.
