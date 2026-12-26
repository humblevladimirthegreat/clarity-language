# solver-small-readings: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (a date and a time): C1, open
- D2 (*does the same with*): C1, open
- D3 (one of a title): C1, open
- D4 (*from X to Y* as one unit): C2, waits for the user (**Decisions for the user**)
- D5 (how long a sake lasts): C1, open
- D6 (the marks come off, and the laws pass): C1 for the marks of D1, D2, D3 and D5; C2 for the mark `reading.fromTo`
- D7 (`verify --since origin/main`): C2, open

Clusters:

- C1 (D1, D2, D3, D5, most of D6): landable. `src/interpret/value.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-marks.ts`, `src/interpret/translate-recast.ts`, `src/interpret/translate.ts`, `src/interpret/translate-sake.ts`, `src/interpret/match.ts`, their tests, `src/solver-laws/lists.ts`, `docs/meta/solver.md`, `docs/backlog/epics/solver-testing.md`
- C2 (D4, the rest of D6, D7): landable. `src/solver-laws/lists.ts`, `docs/meta/solver.md`, a solver test, `docs/backlog/epics/solver-testing.md`, and the row `reading.fromTo` in `src/grammar/numbers/core.ts`

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1
2. C2, after the user's answer

## Open files

None.

## Facts

- Forecast: C1 is about 86k by `outline --cluster`, and C2 is small, so the story's size of 2 stands.
- Nothing in C1 rests on D4, so C1 is built while D4 waits.

## Decisions settled

None yet.

## Decisions for the user

1. **Whether the split *from X to Y* follows from the one-unit form.** The story asks that `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` stop answering *yes*, and cites `digit-strings.md#time`. That section says the opposite: "With one verb, the two halves may also sit on either side of it, as two extra nouns", and gives both sentences the English *Azozon walks from 9:00 to 17:00*, as its practice answer does again. The requirement came from sorting the laws' breaks, where the row `reading.fromTo` has the two as a `differ` pair.
   - (a) Keep the *yes*. The pair becomes an exception of the law `differ` (`LAW_EXCEPTIONS`) that quotes the sentence above, a solver test holds the *yes* both ways, and the story's item is reworded to say so.
   - (b) Make it *unknown*, as the story says, and change `digit-strings.md#time` with its practice answer so that the split form no longer has the same English.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The page teaches the two as two ways to say one thing, so a learner who asks one after the other should hear *yes*; (b) takes a natural word order away from times for no stated gain.
