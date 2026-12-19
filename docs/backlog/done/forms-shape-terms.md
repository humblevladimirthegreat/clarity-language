---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
Split from `forms-word-shapes` on 2026-12-19, after its phase 1 had sorted the structural rules of `src/parse/word.peggy`: the first of the stories that build `forms-from-rows.md#word-shapes`: then `forms-word-shapes`, `forms-word-diff`, `forms-word-gen-compounds`, `forms-word-gen-words` and `forms-number-shapes` (decision 5 of `forms-from-rows.md#open-decisions`). It builds the terms a word's shape is stated in, so that the shape rows those stories write and the reservation rows' `wordShape` templates share one description, as the epic asks.

**The terms.** Phase 1 of `forms-word-shapes` found what every structural rule needs:

- **Parts:** a set, with an optional job filter (`SpeechMarker` with only its `label` job, or every job but `errorBound` and `labelRank`); a letter class (a form table's letters, or a glyph class such as the digits); a glyph (`[`, `'`, `%*`); another shape by name; optional; repeat, with a min, a max and an optional separator part (`,`, the spoken `the`); a lookahead, *followed by* or *not followed by* a part; text capture.
- **Fields:** a part's code; a constant (`gl: true`, the family `kind`); a presence flag (`plural`); a list from a repeat (`rightRoots`); a part's letters as a list (a tag's `vowels`); concatenation, with a default for a missing part (a hook prefix's hook is its vowels then its zone, else `l`); a value a member carries (a spoken marker's written twin, an exponent sign's `e` or `e-`, a writing mark's ending); the first of several parts that fill one field, with a default; a shape's fields taken over by the shape that names it; empty fields dropped by one rule for every shape.
- **A priority**, where two shapes can match one string.
- **A named function**, a predicate after a part or a field it computes, named by its key.

The templates use part of this today: `spell`, `root`, `body`, `slot` (letters only) and `rest`, under `choice`, `group`, `optional` and `repeat` (`src/parse/word-shape.ts`). In the shared terms a `spell` list that spells members of one set names that set and those jobs, so a respelling moves the template with the set; a list that spells no set's members, such as the written markers, is a glyph part. `root`, `body` and `rest` stay part kinds.

The matcher stays a backtracking matcher over the whole word: it answers which shapes a string has, which the failed-word pass needs and the overlap check of `forms-word-shapes` will need. The word grammar is generated as PEG, which commits to the first match; that difference is the generator's, not the matcher's.

## Definition of Done

- The shape terms are one type in `src/grammar/types.ts`: the parts, the fields each part fills, the priority and the named function, as above.
- Each of the 51 `wordShape` templates is stated in the shape terms: a `spell` list that spells members of one set names the set and the jobs, and any other is a glyph part.
- `src/parse/word-shape.ts` matches the shape terms, and the failed-word pass reads every template through it.
- The check of a `wordShape` (`src/grammar/check-word-shape.ts`) checks the shape terms: each set and job a part names exists, and each named function is a key.
- For each reject witness of the grammar rows and each string of length 3 or less over the word alphabet (the 18 letters with `th` as one, the digits and `+ - # _ % * . , ~ @ ^ = ' [ ] ( ) < > |`), `wordShapeMatches` gives the same rows before and after, measured in the handoff.
- `src/parse/word-shape.test.ts` and `src/parse/word-shape-rows.test.ts` pass.
- [Grammar tables](../../meta/grammar-tables.md) states the shape terms.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
