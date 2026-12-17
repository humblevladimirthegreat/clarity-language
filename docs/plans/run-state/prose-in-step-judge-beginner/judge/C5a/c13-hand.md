# C5a: edits outside my files

Both go on `src/grammar/endings.ts`, row `word.ending.n`, before the `c13.tsv` line is written. Without them the writer stops, and the teaching check then fails.

1. **Wrap `cite` in an array.** `grammar-rows --add-verdicts` throws `row word.ending.n: \`cite\` is not an array literal` on a single-object cite. The content stays the same:

   ```ts
   cite: [{ anchor: "word-endings.md#named-n-beginner", quote: "To make a name from a root, end the citation with `-n`." }],
   ```

2. **Add a teaching witness for the new anchor.** The `c13.tsv` cite is under `pronouns.md#special-pronouns`, which none of the row's cites name yet (`grammar-tables.md#teaching-witnesses`). `zuwen vowurol.` is that section's first example block, and it parses (`word.ending.n` is in its constructions):

   ```ts
   accept: [{ text: "azozon", teach: true }, "zahelan vozuyen.", { text: "zuwen vowurol.", teach: true }],
   ```

The witness changes the row's hash, so `word-endings.md#named-n-beginner` (the section where the row's block sits) is in `confirm.txt`.
