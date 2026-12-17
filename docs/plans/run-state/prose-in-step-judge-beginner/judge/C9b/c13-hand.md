# C9b (restrictors.md): hand edits outside the leaf's files

Each goes with the matching `c13.tsv` cite; without it `grammar-rows --check` fails the row's `[teach]` rule
(checked: the three findings appear with the c13 lines applied, and the witnesses parse, `parse.mjs --check-lexicon`).
The two new witnesses change their rows' stamps (`clause.md#adjective-detail-w`, `clause.md#adverbs-h`); the teach
mark on an existing witness changes none.

1. `src/grammar/joins/lists.ts`, row `joinSeries.a`, `accept`: mark the existing plain witness as teaching
   (it is the example block of `restrictors.md#only-when-never-hal`):
   `"zazozon zal vowurol.",` → `{ text: "zazozon zal vowurol.", teach: true },`
2. `src/grammar/clause/modifiers.ts`, row `sentence.gPackage.W`, `accept`: add
   `{ text: "zazozon welazem guzemel.", teach: true },`
   (the inline code span of `restrictors.md#on-the-following-adjective-w`'s *Compare with* paragraph).
3. `src/grammar/clause/modifiers.ts`, row `sentence.unit.hCoord`, `accept`: add
   `{ text: "zodozel herugom veruvol.", teach: true },`
   (the example block of `restrictors.md#again`).
