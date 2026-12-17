# Edits outside C3b's files

- `src/grammar/speech/turns.ts`, row `sentence.leftEdge.Force`: append `{ text: "yel zazozon vayebel dogozel.", teach: true },` to `accept` (after `{ text: "yel dubogal vabuvul.", teach: true },`). It is the teaching witness for the c13 cite under `questions.md#question` (the example block there); without it `grammar-rows --check` fails that cite [teach]. Checked: parses `y-question | z-Azozon | v-see | d-cat`, and the realizer writes this order.
