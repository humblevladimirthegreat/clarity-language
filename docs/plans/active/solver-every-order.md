# solver-every-order: which of two phrases covers the other

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (preflight).

## Work map

- D1 (the reproduction and a solver test; the other two pairs of `slot.newMember`, with an attitude and a new noun, fixed or excepted with a quote): C1, C2, open.
- D2 (this story's marks off `KNOWN_BREAKS`, which are two: the row `slot.newMember` and the pair of a say word and *contrary to*, added 2026-12-26; `npm run solver-laws -- --jobs 9` passes): C1, C2, open.
- D3 (`npm run verify -- --since origin/main`): C2, open.
- C1 (D1, D2): landable. A new noun before a universal is one thing, not one for each member: `src/interpret/translate.ts`, `src/interpret/match.ts`, `src/interpret/solve-questions.ts`, `src/interpret/translate-universals.test.ts`, `docs/meta/solver.md`.
- C2 (D1, D2, D3): landable. *Contrary to* and a noun before a say word is about the say, and the two attitude pairs' exception: `src/interpret/translate-marks.ts`, `src/interpret/translate.ts`, `src/interpret/translate-marks.test.ts`, `src/solver-laws/lists.ts`, `docs/meta/solver.md`, `solver-testing.md`.

## Done items that hold

None.

## Closed files

None.

## Clusters left

C1, then C2, with the files above.

## Open files

None.

## Facts

- The reader already gives the order: `Reading.order` holds `slot:newMember > joinSeries:everythingBut` for `dogozel zual godozel vayebel.`, and the other way round for `zual godozel dogozel vayebel.`; only the translator ignores it.
- The story's *MEMORY* pairs are `zodozel thevemem vowurol.` and `dadal thevemem vumewel.` with their swaps, and `thevemem` is an attitude (*I doubt*), which "does not change what is claimed" (`feelings.md#speaker-attitude`).

## Decisions settled

- **A new noun that covers a universal is a first mention of its own** (autonomous, *Following the grammar*): `word-reach.md#earlier-covers-later` says *one cat*.
- **The two attitude pairs get an exception** (the Definition of Done allows it with a quote): the claim is the same whichever comes first.
