# Give or take some percent

**Status:** IDEA (2026-12-16). From a follow-up of `rulings-numbers` (phase 2), written up by follow-ups refill `follow-ups-refill-2026-12-16`. User decision 2026-12-16: question 1, option (a), `rua` takes `yo` and `yu`.

**Related:** [percent and percentage points](../../../grammar/intermediate/measures-and-percent.md#percent-and-percentage-points), [stacked markers](../../../grammar/advanced/stacked-markers.md#stacked-markers) (`+-`, `rua`), row `number.percentMarker` in `src/grammar/numbers/measures.ts`.

## Problem

A learner who wants *give or take two percent* (a poll's margin of error, a tolerance on a part) has no word for it. The two pieces they would reach for both exist: `rua`, written `+-`, is a symmetric error bound (`gruagel` *±3*, `stacked-markers.md#stacked-markers`), and `yo`, written `%`, makes digits a percent. Put together, `g+-2%` (spoken `gruadoyol`) is refused under `percentMarker`, as the page's rule says: *Only a `ra` or `ru` number takes `yo` or `yu`.* No page says why the pair has no reading, or what to say instead.

## Sketch

Two ways forward, for the user to pick between:

- **Give the pair a reading.** `g+-2%` is *give or take two percent*: a bound of ±2 on a percent figure, read like `g+-2` but in hundredths. `g+-2%*` (`gruadoyul`) would be *give or take two percentage points*, the usual sense of a poll's margin. The row `number.percentMarker` drops `rua` from its slot, and the percent section and the stacked-markers section each gain an example, such as `zogozelx g+40% g+-2%* vehohel.` *40% of the cats sit, give or take two points* (the reading of two number words in a row would itself need checking).
- **Keep the refusal and teach the way round.** The percent section says what to write for a margin: for example the about ending `-m` (`gradoyom`) for a loose figure, or a measure phrase on `oduru` *percentage point* with a `+-` amount (`bodurum gruadol` *±2 percentage points*); the parser reads both today. The rejection message names that way.

Item 37 of the same refill (the word has at most one `yo` or `yu` group) is a separate row and does not depend on this choice.

## Open questions

1. **Does `rua` take `yo` and `yu`?** Decided 2026-12-16: (a), with the reading in the sketch.
2. **Where does the bound sit?** Options: (a) a second number word right after the figure (`zogozelx g+40% g+-2%* vehohel.`); (b) inside the figure's word (`g+40%+-2%*`). **Recommendation:** (a). Confidence: high. The page already teaches it (`dogozelx grazal gruabal`, stacked-markers.md), and (b) breaks four word rules at once. See [Research](#research).
3. **What does a bound reach?** Options: (a) the number word right before it, as a word after B describes B alone in a range; (b) the noun. Today the parser takes a bound anywhere among the noun's `/ɡ/` words, and no page gives a reading for a bound first (`gruabal grazal`), two bounds in a row, or a bound with no figure (`zogozelx gruabal vehohel.`). **Recommendation:** (a), and the three other orders become reserved rows with no reading. Confidence: medium.
4. **What scale is a bound with no `%` after a percent figure?** `zogozelx g+40% gruadol vehohel.` parses today with no reading. Options: (a) its own: ±2 cats, as *no `yo` = a count* says for any word; (b) the figure's: ±2 percent. **Recommendation:** (a): each number word reads alone, and `%` / `%*` on the bound is what makes it a percent. Confidence: low, since an English speaker writing *40% ± 2* means points.
5. **A bound before a period.** `zogozelx grazal gruabal.` parses as *the five cats are ±1*: the last `/ɡ/` word is the predicate ([predication](../../../grammar/beginner/predication.md)). Options: (a) a bound as predicate has no reading, and the rejection says to add a verb; (b) a bound is never the predicate, so the sentence is a noun phrase alone. **Recommendation:** (a). Confidence: low.

## Research

**Precedent.** The stacked-markers section already places the bound as its own word: *An error bound is a number word of its own. In this sentence it comes right after the count, as a second `/ɡ/` word on the same noun* (`zazozon dogozelx grazal gruabal vayebel.`, row `number.marker.errorBound`). Option (a) of question 2 only adds `%` / `%*` to that word.

**Why not inside one word.** `g+40%+-2%` breaks four rules: one marker per word, which gives one kind of number ([marker vowel](../../../grammar/intermediate/number-markers.md#marker-vowel-referential-identity)); one sign for the whole word; at most one `yo` / `yu` group (item 37); and a group after the first opens with `the` and holds only an exponent and digits ([word shape](../../../grammar/intermediate/number-markers.md#word-shape)). In speech, `r` after `yo` already starts the resume ending (`gradozayor`), so `…yoruadoyol` would need a new word boundary rule. The parser refuses the word at `+`.

**Probes (2026-12-16, `parse.mjs`).** These parse, with readings only for the first and the measure phrase:

| Input | Gloss |
|-------|-------|
| `zazozon dogozelx grazal gruabal vayebel.` | `[d-cat-x \| g-five \| g-plus-minus-1]` |
| `zogozelx g+40% gruadol vehohel.` | `[z-cat-x \| g-40yo \| g-plus-minus-2.spelled]` (question 4) |
| `zogozelx g+40% bodurum gruadol vehohel.` | `[b-percentage-point \| g-plus-minus-2]` (the way round, still valid) |
| `zogozelx gradol grugel gruabal vehohel.` | bound after a fraction |
| `zazozon bozerom gradol gruabal vowurol.` | 2 m ± 1, the bound after a measure's amount |
| `zogozelx gruabal grazal vehohel.` | bound first (question 3) |
| `zogozelx grazal gruabal gruabal vehohel.` | two bounds (question 3) |
| `zogozelx gruabal vehohel.` | bound with no figure (question 3) |
| `zogozelx grazal gruabal.` | bound as predicate (question 5) |
| `zogozelx grazal oel gradol gruabal vehohel.` | bound after a range's B: describes B alone by the range rule |

**`%` and `%*` on a share.** `yo` is a portion of the whole noun, so `zogozelx g+40% g+-2%` is ±2% of the cats: 38–42%, the same band as `g+-2%*`. The two differ only where `yu` is a delta on a point scale. A relative margin (±2% *of the 40%*) gets no form either way. Worth one line on the percent page so a learner does not hunt for the difference.

**Fraction rule.** *A count then a minus is always a fraction*; `+-` is its own marker (`rua`), so `g+40% g+-2%` is not caught by it, but `g+40% g-2%` (a slip for the bound) parses today as `g-minus-2yo`. The rejection or a Fix it item could name that slip.

**Interpreter.** An error bound has no value ([`src/interpret/value.ts`](../../../../src/interpret/value.ts), header): words with `+-` compare by stem only, so the solver cannot use a margin. Out of scope here; a story that gives the bound a reading may want the value too.
