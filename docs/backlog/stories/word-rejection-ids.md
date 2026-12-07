---
{
  "status": "merging",
  "epic": "after-the-tables.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
Part 1 of `after-the-tables.md`, rejection ids for words (`after-the-tables.md#words`): a `word` template on each reservation row, a matcher that lays it over a word the word grammar or the lexicon rejected and reports the row's id, note or decision and advice, the fields a shape needs (`NumberBody.digit`, an exponent part with its own digits), and the check that no shape matches a word that parses and each row's reject matches its own row only. Decisions 1 to 4 under `after-the-tables.md#words-decisions` are settled: step 2 (a generated `word.peggy`) is out of scope.

## Open decisions

1. **`numeric.stem` and the coverage rule** (part 1, `word-rejection-ids.md` P3). The plan's coverage rule fails `grammar-rows -- --check` on any `noWord` row with a plain-string reject and no `wordShape`. Every such row has a shape now except `numeric.stem` (`src/grammar/numeric-prefixes.ts`). Its only failing reject word, `zragemxal` (in `zragemxal vayebel.`), is also a reject of `numeric.oneVowelStem`, the reservation of the same shape (a body, `x` or `mx`, one vowel and an ending), which has a shape and advice. The witness check (`checkShapeWitnesses`) fails a row when another row's shape matches one of its reject words. So a shape on `numeric.stem` must match `zragemxal`, and then `oneVowelStem`'s reject matches it. Without a shape, the coverage rule fails `numeric.stem`. Every option touches a check or a witness, which an audited run leaves to the user (*weaker checks*). The pass already names a row for `zragemxal`: `numeric.oneVowelStem`, the more specific one.
   - **(a)** The coverage rule counts a row as covered when every failing word of its plain rejects is matched by some row's shape, its own or another's. `numeric.stem` keeps no shape, and its reject is reported as `oneVowelStem`.
   - **(b)** The witness check lets a word match another row's shape when that word is also one of the other row's own plain rejects (a witness the two rows share). `numeric.stem` gets a shape (a body, a seam, then a stem that is no content root), and the pass names whichever row comes first.
   - **(c)** `numeric.stem`'s reject `zragemxal` is replaced by a stem that is neither a content root nor one vowel, which no reservation row claims, and the row gets a shape that leaves out one-vowel stems.
   - **(d)** The coverage rule leaves out `numeric.stem` by name.

   **User decision (2026-12-06):** (a), the coverage rule counts a row as covered when some row's shape, its own or another's, matches every failing word of its plain rejects.

   **Recommendation (medium):** (a). Every rejected word still names a row, and the learner gets the specific row with its advice. No witness changes, and the witness check stays as strict as it is. (c) would also work, but it rewrites a witness to fit the check. Once this is settled, P3's rest is the coverage rule in `checkWitnesses`, its commit, and the landing (`word-rejection-ids.md`).
