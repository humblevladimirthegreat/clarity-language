# A solver row for *while every …*: a binder list on a detail

**Status:** IDEA, 2026-12-20, cut back 2026-12-26. From the follow-ups refill `follow-ups-refill-2026-12-20`, one item of `realizer-follow-ups-2026-12-17`, phase 1. *Every day*, *daily* and *every time it rains* are now a time right after a restrictor ([restrictors.md](../../grammar/beginner/restrictors.md#time-after-restrictor)), which has a solver row of its own, so what is left is the long form with a quality.

**Related:** [`src/interpret/translate-period.ts`](../../../src/interpret/translate-period.ts), [solver.md#adding-a-row](../../meta/solver.md#adding-a-row).

## Problem

`herom blual` and a `/ɡ/` word still parses, as *while everything that is …*: `zazozon herom blual gazurom vowurol.` No page gives it as an answer any more. The reader reads `herom blual` as a list, and the solver has no row for a binder list that a detail hosts as its landmark (probed 2026-12-26 with `node scripts/reading.mjs probe`):

- `zazozon herom blual gazurom vowurol.` gives `left t:0.0 unused shared:kind`;
- `zazozon vowurol hehugom blual.` gives `left t:0.0 noRow joinSeries:everythingBut`.

## Sketch

One row for `joinSeries:ua` on a detail's landmark: a universal over the members the log names, `holds(T[X]) :- holds(isa(X, K)), on(Id).`, with the detail *while X*, as row 88 does for *everything*.

## Open questions

1. **Is the row worth having with no page that teaches the form?** **Recommendation (medium):** only if a page comes to use a binder list after a relation (`hehugom blual`); for a time the restrictor is shorter and has its row.
