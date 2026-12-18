# Edits outside leaf C4's files

## `src/grammar/numbers/markers.ts`, row `number.code`

For the four `cross.tsv` cites under `initials.md#initials`. Add to `accept` (all checked with `parse.mjs`):

- `{ text: "z@_nl vezuyol.", teach: true }`: the teaching witness the new anchor needs (the section's example block, line 44); reads `z-_nl.named | v-tell`, so `@` is `-n` on a letter code.
- `"zrenulan vezuyol."`: reads `z-_nl.named.spelled | v-tell`, each consonant said by its letter name.
- `"z@_nl vezuyol. z=_nl vowurol."`: the second sentence reads `z-←_nl.named`, `=` the resume of the code.
- `"zrenunun vezuyol."`: reads `z-_nn.named.spelled`, one syllable per letter, a doubled letter said twice.

## `src/grammar/clause/core.ts`, row `word.bl`

For the `cross.tsv` cite under `generations.md#kin-generations`. Add to `accept`:

- `{ text: "zalazun growamol blazozon vowurol.", teach: true }`: the teaching witness the new anchor needs (the section's example block, line 112); reads `[z-Alazun | [g-#-e0 | bl-Azozon]] | v-walk`, the rank number hosting the `bl-` word right after it. (The engine rejects the `bl-` word anywhere else with `blNoHost`: `zalazun blazozon growamol vowurol.` and `zalazun growamol vowurol blazozon.`; a reject witness would go on a `reserved.blNoHost` row, not on `word.bl`, so none is proposed.)
