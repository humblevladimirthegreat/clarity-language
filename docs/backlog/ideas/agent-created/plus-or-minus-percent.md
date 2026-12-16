# Give or take some percent

**Status:** IDEA (2026-12-16). From a follow-up of `rulings-numbers` (phase 2), written up by follow-ups refill `follow-ups-refill-2026-12-16`. Nothing to build until the user picks a reading.

**Related:** [percent and percentage points](../../../grammar/intermediate/measures-and-percent.md#percent-and-percentage-points), [stacked markers](../../../grammar/advanced/stacked-markers.md#stacked-markers) (`+-`, `rua`), row `number.percentMarker` in `src/grammar/numbers/measures.ts`.

## Problem

A learner who wants *give or take two percent* (a poll's margin of error, a tolerance on a part) has no word for it. The two pieces they would reach for both exist: `rua`, written `+-`, is a symmetric error bound (`gruagel` *±3*, `stacked-markers.md#stacked-markers`), and `yo`, written `%`, makes digits a percent. Put together, `g+-2%` (spoken `gruadoyol`) is refused under `percentMarker`, as the page's rule says: *Only a `ra` or `ru` number takes `yo` or `yu`.* No page says why the pair has no reading, or what to say instead.

## Sketch

Two ways forward, for the user to pick between:

- **Give the pair a reading.** `g+-2%` is *give or take two percent*: a bound of ±2 on a percent figure, read like `g+-2` but in hundredths. `g+-2%*` (`gruadoyul`) would be *give or take two percentage points*, the usual sense of a poll's margin. The row `number.percentMarker` drops `rua` from its slot, and the percent section and the stacked-markers section each gain an example, such as `zogozelx g+40% g+-2%* vehohel.` *40% of the cats sit, give or take two points* (the reading of two number words in a row would itself need checking).
- **Keep the refusal and teach the way round.** The percent section says what to write for a margin: for example the about ending `-m` (`gradoyom`) for a loose figure, or a measure phrase on `oduru` *percentage point* with a `+-` amount (`bodurum gruadol` *±2 percentage points*); the parser reads both today. The rejection message names that way.

Item 37 of the same refill (the word has at most one `yo` or `yu` group) is a separate row and does not depend on this choice.

## Open questions

1. **Does `rua` take `yo` and `yu`?** Options: (a) yes, with the reading above; (b) no, and the page teaches a way round; (c) `yu` only, since a margin is usually in points. **Recommendation:** (a): a learner reaches for `g+-2%` first, both pieces are already taught, and a second way to say a margin is no cost. Confidence: low, since what a bound on a percent means next to the figure it bounds is not yet worked out.
2. **Where does the bound sit?** A second number word after the figure, or a bound inside one word (`g+40%+-2%`)? No basis to choose yet; the second keeps the word grammar as it is.
