# A solver row for *daily*: a binder list on a detail

**Status:** IDEA, 2026-12-20. From the follow-ups refill `follow-ups-refill-2026-12-20`, one item of `realizer-follow-ups-2026-12-17`, phase 1.

**Related:** [say-amounts.md](../../grammar/say-amounts.md), [`src/interpret/translate.ts`](../../../src/interpret/translate.ts), [`src/round-trip/variant-ratchet-notes.tsv`](../../../src/round-trip/variant-ratchet-notes.tsv), [solver.md#adding-a-row](../../meta/solver.md#adding-a-row).

## Problem

[say-amounts.md](../../grammar/say-amounts.md) (line 353) names a period with `herom blual` and a unit on `/ɡ/`: `zazozon herom blual gazurom vowurol.` is *Azozon walks daily*. Since the reader reads `herom blual` as a list, the solver has no row for a binder list that a detail hosts as its landmark (probed 2026-12-20 with `node scripts/reading.mjs probe`):

- `zazozon herom blual gazurom vowurol.` gives `left t:0.0 unused shared:kind` (it was `no clash` before the list reading);
- `zazozon vowurol hehugom blual.` gives `left t:0.0 noRow joinSeries:ua`;
- the denied variant (`… vowurol vul.`) is `gap:noSpell joinSeries:ua` in the realizer, accepted in `src/round-trip/variant-ratchet-notes.tsv`.

The page gives the English. It does not say what *daily* claims: which days, and whether one day without a walk denies it.

## Sketch

One row for `joinSeries:ua` on a detail's landmark, in one of these shapes:

- **habitual:** read *daily* like `hual` (always), limited to the unit, as a generic claim with the unit as its occasion (`holds(T)` with a `period(day)` detail), so the claim stands but no single day follows;
- **per member:** a universal over the unit's instances that the log names, `holds(T[X]) :- holds(isa(X, day)), on(Id).`, with the detail *while X*, as row 88 does for *everything*.

## Open questions

1. **Habitual or per member?** **Recommendation (medium):** habitual. English *daily* allows exceptions, and per-member reading would make one missed day a clash, which the page never says.
2. **Does the denied form get a realizer spelling in the same change?** **Recommendation (low):** yes, once the row exists, so the ratchet note can go.
3. **Which open stories would this trim?** `solver-taught-rows` edits `src/interpret/translate*.ts` and would go first; neither overlaps this row.
