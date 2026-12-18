# Cross-hand edits (leaf C8)

Teaching witnesses and pairs that the `cross.tsv` cites need, in files outside C8's list. Each witness was checked with `parse.mjs --check-lexicon`.

## measures-and-percent.md

- `src/grammar/numbers/core.ts`, row `number.marker.scalarPos`: add `{ text: "zazozon bozerom gradol vowurol.", teach: true }` to `accept` (the section's first example; teaching witness for the new cite under `measures-and-percent.md#measure-phrases`).
- `src/grammar/numbers/core.ts`, row `word.family.number`: add `{ text: "zazozon bozerom gradom vowurol.", teach: true }` to `accept` (teaching witness for `#measure-phrases`), and after its `reject: []` add `same: [["zazozon vowurol bugorum g+3.", "zazozon vowurol bugorum gragel."]],` (the shorthand sentence the second cite quotes).
- `src/grammar/clause/modifiers.ts`, row `sentence.gPackage.G`: add `{ text: "zodozel gozerom g+2", teach: true }` to `accept` (the inline code span in `#measure-phrases`' prose; teaching witness for that anchor).
- `src/grammar/numbers/exponents.ts`, row `number.decimal`: add `{ text: "bozerom g+0.5", teach: true }` to `accept` (the inline code span in `#fractions`, inside `#percent-and-percentage-points`; teaching witness for that anchor).

## word-reach.md

- `src/grammar/clause/modifiers.ts`, row `sentence.unit.hCoord`: add `{ text: "thevemem thomam zazozon vowurol.", teach: true }` to `accept` (the example block of `word-reach.md#doubling`; teaching witness for the new *nest* cite), and append `["thevemem thomam zazozon vowurol.", "thomam thevemem zazozon vowurol."]` to `differ` (checked: the two readings order the attitude and MAY frames oppositely).
- `src/grammar/speech/more-turns.ts`, row `sentence.leftEdge.ForceStack`: add `noTeaching: { "word-reach.md#doubling": "The section states that two different act words are no doubling but shows no stacked pair; its example, yol yel vabuvul dubogal zawan., stands in word-reach.md#earlier-covers-later." }` (the row has no `noTeaching` yet).

With these and the measures edits above, `grammar-rows --check` after the `cross.tsv` run leaves no finding (it lists exactly these seven teach findings without them).
