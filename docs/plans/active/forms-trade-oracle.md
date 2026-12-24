# Handoff: forms-trade-oracle

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight done; forecast 1 phase, as sized)

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (own host root not refused): C1, open.
- D2 (no English label respelled): C2, open.
- D3 (`engine-diff -- --forms` passes the candidate): C3, open.

- C1 (D1): landable.
- C2 (D2): landable.
- C3 (D3): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `scripts/lib/design-search/form-space.ts`, `scripts/lib/design-search/program.ts`, `scripts/lib/design-search/program.test.ts`, `docs/meta/design-search.md` (the `taken` row of *The program*, step 1 of *The oracle*).
2. C2 (D2): `src/forms/drill.ts` (`forward`), `src/forms/drill.test.ts`, `scripts/lib/design-search/oracle.test.ts`.
3. C3 (D3): the run itself, on the committed tree, with the candidate file of the story; no file of its own.

## Open files

None.

## Facts

- The check is per cell, but a host is per member: `aven` is taken for a member on another root and not for `avel` (on `ave`). So the waiver goes in the program's `taken` rule, by member, and the cell stays *taken*.
- A bare host root, with no ending, stays refused, and so does a spelling that another member of the place keeps.
- A parse's value (`accept GLOSS`) and the gloss half of a realize value (`realized TEXT = GLOSS`) hold Ageben forms only in name labels and in a span's quoted payload (`d-CITE["d<count>"]`, which the role-letter drill shows): over the forms corpus, 21,319 sweep placements and the first swap of every row-driven set, `forward` respelled a run of a parse gloss only at the English *on*. Readings do hold forms.

## Decisions settled

None: the story leaves none open.
