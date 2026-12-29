# What a marker over part of the times is held by, stated on its row

**Status:** IDEA, 2026-12-29.

**Related:** [`src/interpret/solve-questions.ts`](../../../../src/interpret/solve-questions.ts) (`narrowed`), [`src/grammar/restrictors/core.ts`](../../../../src/grammar/restrictors/core.ts), [the translation table](../../../meta/solver.md#translation-table), [always](../../../grammar/beginner/restrictors.md#always-hual)

## Problem

A question with a bounded *always* is written as a marker with a wrapper inside it, such as `always(except(T, O))` for *always except when it rains*. A plain *always* says at least as much, so it must answer *yes*. `narrowed` knows that by a pattern over the rule's text that names each wrapper, and the rows that write the wrappers say nothing of it. So each new wrapper needs an entry in a file its row does not point to:

- `solver-wrong-answers` C5 (`a3126a7d2`) made the list, with `except` and `within`;
- `every-day-and-per-day` (`2f60d3bdc`) added `each`;
- `solver-wrong-answers-follow-ups-2026-12-28` C3 (`85a30b0a8`) added `may`.

When the entry is missing, a question that the log answers comes back *unknown*, and only a test of that very pair of sentences shows it.

## Sketch

The row that writes a marker with a wrapper also states which marker holds it. For *always except when it rains*, the row says that `always(T)` holds `always(except(T, O))`; for a bounded *never*, that `never(T)` holds `never(within(T, O))`. `narrowed` then reads the rows and names no wrapper.

A row whose marker has a wrapper and that says neither what holds it nor that nothing does fails the build, so a new one can't be forgotten.

## Open questions

1. **Where the solver uses it.**
   - (a) In `narrowed` alone, as now, over the lines of a question.
   - (b) As rules of the program, so that statements inside conditions gain it too.

   **Recommendation (medium):** (a) first. It changes no answer, where (b) may change many.
