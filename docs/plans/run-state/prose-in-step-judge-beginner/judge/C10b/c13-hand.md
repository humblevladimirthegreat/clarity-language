# C10b (comparatives.md): witness edits on rows outside comparatives/

Each one meets the teaching-witness rule for a `c13.tsv` cite (`grammar-rows --check` reports the 5 `[teach]` findings until these land), or proves the cited rule. All witnesses checked with `parse.mjs --check-lexicon`; the reject with `rejection-of` (gives `joinlessRun`); the differ with `sameReadings` (gives `different`).

1. `src/grammar/joins/lists.ts`, row `joinlessRun` (cite at `comparatives.md#comparatives`, "`zol` goes after both names, never between them like *than*."):
   - `accept`: add `{ text: "zazozon zalazun zol gamahum.", teach: true }` (the section's first example).
   - `reject`: add `{ text: "zazozon zol zalazun gamahum.", rejection: "joinlessRun" }` (`zol` between the names).
2. `src/grammar/joins/structure.ts`, row `shared.scale` (two cites at `comparatives.md#superlatives-zol-one-name`):
   - `accept`: add `{ text: "zazozon zol gamahum.", teach: true }` (the section's first example).
3. `src/grammar/joins/clauses.ts`, row `joinSeries.o` (cite at `comparatives.md#superlatives-zol-one-name`, "With no adjective, `zazozon zol` = only Azozon matters."):
   - `accept`: add `{ text: "zazozon zol", teach: true }` (the section's inline span `zazozon zol`).
4. `src/grammar/clause/modifiers.ts`, row `sentence.gPackage.W` (cite at `comparatives.md#degree-much-slightly`):
   - `accept`: add `{ text: "zazozon zalazun zol wohalal gamahum.", teach: true }` (the section's first example).
5. `src/grammar/joins/structure.ts`, row `joinSeries.oe` (cite at `comparatives.md#equatives-oe-shared-scale`, "Ending = how close the match is: closed `-l` (`zoel`) = exact; open `-m` (`zoem`) = *about as … as*"):
   - add `differ: [["zazozon zalazun zoel gamahum.", "zazozon zalazun zoem gamahum."]],` after its `same` line (proves the two endings read apart).
