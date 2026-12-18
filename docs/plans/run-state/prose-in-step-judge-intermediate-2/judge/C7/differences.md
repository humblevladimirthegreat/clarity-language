# Leaf C7: differences a rule of settling covers

## 1. `Ne0` is the same number (rule 5)

- **Anchor and quote:** `digitless-exponents.md#exponents`, "No exponent = always read at the ones place (`gragel` = 3); `Ne0` = the same number with the ones place written out (`g+3e0` = 3)." (pending in `src/grammar/numbers/exponents.ts`)
- **Rule:** 5, two forms a page calls the same.
- **Forms** (`parse.mjs`): `zogozelx g+3e0 vuzuvem.` (`[z-cat-x | g-3e0] | v-exist`, uses `number.exponent`) and `zogozelx gragel vuzuvem.` (`g-three`) both parse.
- **The engine now:** `numberValue` (`src/interpret/value.ts`) gives both `{ kind: "scalar", value: 3 }`. Equal readings (`sameReadings`, `src/interpret/equal.ts`) compare a number by its writing: spelled against shorthand match (`gragel` ≡ `g+3`), another spelling of the same value does not, so `same: [["zogozelx g+3e0 vuzuvem.", "zogozelx gragel vuzuvem."]]` fails `grammar-rows --check` with *read differently*.
- **Derived by:** `src/interpret/equal.test.ts` (the number cases at lines 62-68 and the test at line 309, which fix what a number's writing changes), `src/interpret/value.test.ts`, `src/tts/numbers.test.ts`, `src/parse/number-body.test.ts`, `src/parse/morph-gloss.test.ts`, `src/realize/terms-number.test.ts`, and the rows of `numbers/exponents.ts`, `numbers/special-values.ts`, `numeric-prefixes.ts` (`find.mjs --construction number.exponent src`: 71 examples in 14 files).
- **The change:** the row `number.exponent` gains the `same` pair above; the page stays; equal readings compare a scalar count by its `numberValue` where both sides have one, so `g+3e0`, `g+3` and `gragel` read alike while `gragem` (*about*) and another value stay apart. Rule 5 names the reader side only. Open point for the owner: whether a writer's exponent is a precision the reading keeps (`g+4e3` against `g+4000`); no page gives it a cost. Recommendation: the reader change, medium confidence.

## 2. A group with an exponent adds as written (rule 5)

- **Anchor and quote:** `digitless-exponents.md#group-separator`, "A group with an exponent adds as written: `g+5e3,860` = 5860." (pending in `src/grammar/numbers/exponents.ts`)
- **Rule:** 5.
- **Forms:** `zogozelx g+5e3,860 vuzuvem.` (uses `number.exponent`, `number.groups`), `zogozelx g+5,860 vuzuvem.` and `zogozelx g+5860 vuzuvem.` all parse; `numberValue` gives each 5860.
- **The engine now:** as in 1: `same` pairs of `g+5e3,860` with `g+5,860` or `g+5860`, and of `g+4e3` with `g+4000` (`#bare-oom`), fail with *read differently*; the written and spoken forms (`g+5e3,860` ≡ `grawageyazatheluvomol`) pass, and that pair is now on `number.exponent`.
- **Derived by:** as in 1, and `find.mjs --construction number.groups --word marker=ra src`: 31 examples in 9 files (`src/parse/number-body.test.ts` 6, `src/interpret/value.test.ts` 5, `numbers/exponents.ts` 5, `src/tts/numbers.test.ts` 4, `src/parse/invalid-forms.test.ts` 4, `src/parse/enforce-rows.test.ts` 3, `numeric-prefixes.ts` 2, `relations/as-of.ts`, `numbers/measures.ts`).
- **The change:** one with 1: `number.exponent` gains `same: [["zogozelx g+5e3,860 vuzuvem.", "zogozelx g+5,860 vuzuvem."]]` (and `number.groups` may take `["zogozelx g+5,860 vuzuvem.", "zogozelx g+5860 vuzuvem."]`), the same reader change makes them pass, and the pending entry becomes a cite on `number.exponent`. The page stays.

## 3. Grounds on the seam word are yours and asserted (rule 6)

- **Anchor and quote:** `holder.md#what-the-holder-covers`, "Grounds after `blarl` on the seam word itself = yours, and you assert them (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`)." (pending in `src/grammar/knowing/holder.ts`; the prose sentence "Grounds on the seam word itself are yours." says the same and has no verdict, since it holds no absolute)
- **Rule:** 6, a reading the page teaches and the engine leaves out.
- **Forms:** `zalazun vabuvul theyomazozon blarl zahelan vozumul.` parses (`[th-CLUES-Azozon | bl-that-clause]`); the reader hosts the grounds clause on the seam channel (`hosted clause t:0.0/d`), and `evidence.ts` already reports the grounds' own channel as the speaker's (`src/interpret/evidence.test.ts:66`, `LIVE m speaker`).
- **The engine now** (`reading.mjs probe`): with a holder, the solver leaves the grounds unread (`left t:0.0 unused lexReading:standIn`) and `? zahelan vozumul.` is *unknown*; with no holder, `zalazun vabuvul theyom blarl zahelan vozumul.` answers `? zahelan vozumul.` *yes because t:0.0*. On a second channel under the holder (`zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`) the grounds are unknown, as the page wants.
- **Derived by:** `find.mjs --seq xFamily=holder raw=blarl src`: one example, `src/interpret/evidence.test.ts:66` (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`, with `thugem` in the grounds); the doc pages hold one (`holder.md`).
- **The change:** the row `stance.channel.grounds` (`src/grammar/knowing/channels.ts`, whose `reads` is the `slot:grounds` link) states in `solve` that the grounds a channel hosts are asserted when that channel is a holder's seam word, as they are with no holder; the solver gains it (the seam word's pair `stance.channel (seam)` is data beside the view, so the grounds sit outside the view); the pending entry becomes a cite on that row, with the probe's question as a solve witness if the row takes one. The page stays. Recommendation: the solver change (the page side would make the seam word's grounds the holder's, which contradicts the section's own rule that the seam word is yours), high confidence.
