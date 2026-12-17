# Edits outside C3a's files

Both in `src/grammar/clause/core.ts`; apply them with the `c13.tsv` lines.

1. Row `sentence.unit.dCoord`: add `{ text: "zazozon dubogal vabuvul.", teach: true }` to the end of `accept`. Its new cite under `speech-moves.md#act-word-order` (`c13.tsv`) needs a teaching witness there, and this is that section's first example block.
2. Row `sentence.unit.bCoord`: write its single-object `cite: { … }` as an array, `cite: [{ … }]`, so that `--add-verdicts` can add the `c13.tsv` cite. Without that change the writer fails with "`cite` is not an array literal". Then add `{ text: "yol varal bazozon.", teach: true }` to the end of `accept`, which is the inline example of `speech-moves.md#act-word-order` that the new cite needs.
