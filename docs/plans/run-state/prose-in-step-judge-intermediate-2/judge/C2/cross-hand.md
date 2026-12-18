# Edits outside leaf C2's files

- `src/grammar/dependents/stand-in-vowels.ts`, row `standIn.o`: add the teaching witness `{ text: "zazozon vezuyol balazun dorl vezuyol.", teach: true }` to the end of its `accept` array. It is the example block in `cause.md#make`, and the `cross.tsv` cite of that row under `cause.md#make` needs it (`grammar-rows --check` fails `[teach]` without it). The witness parses (`z-Azozon | v-tell | b-Alazun | d-to-clause | v-tell`). The row's block is on `dependents.md#dependent-clauses`, so that section's stamp needs a confirm (listed in `confirm.txt`).
