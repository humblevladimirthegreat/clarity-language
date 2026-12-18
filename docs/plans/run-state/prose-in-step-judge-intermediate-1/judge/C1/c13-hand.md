# Edits outside C1's files (apply with the c13.tsv cites)

1. `src/grammar/speech/turns.ts`, `token.linker`: add
   `noTeaching: { "phonotactics.md#phonotactics": "The section tells the continue prefix from a compound seam by position; its one form, `xahom`, stands alone in prose, and a linker alone is no sentence." }`
2. `src/grammar/numbers/roles.ts`, `number.marker.ordinalEnd`: add
   `noTeaching: { "phonotactics.md#number-word-exception": "The section names the from-the-end marker by its spelling (`#-`, `ruo`) only; its one example is a count." }`
3. `src/grammar/numbers/markers.ts`, `number.code`: add accepts `{ text: "zre'ebal", teach: true }`, `{ text: "zre'e'el", teach: true }` (both parse alone and trace `number.code`; inline code in phonotactics.md#number-word-exception and letter-names.md#letter-names), and reject `"zreebal vowurol."` (fails in the word grammar: a vowel letter in a code needs `'` before it; backs the letter-names.md cite).
4. `src/grammar/clause/core.ts`, `word.bl`: add
   `noTeaching: { "phonotactics.md#syllabic-l": "The section shows the `bl-` spelling on lone words (`blazozon`, `blragel`), never with the host a `bl-` word needs; clause.md#extra-nouns shows it in a sentence." }`
5. `src/grammar/spans/words.ts`, `span.mark.^@`: add
   `noTeaching: { "proper-names.md#name-instance--ln": "The section names the span mark `^@` in prose only, pointing to spans; its examples are `-ln` words." }`
6. `src/grammar/hooks/core.ts`, `sentence.hookUnit.ExtraNoun`: add accept `{ text: "zazozon vozuyel aon bledudal.", teach: true }` (example block in proper-names.md#titled-phrases; reads `hookJob:extraNoun aon`, titled by `titleLeft`). Its trace names `sentence.hookUnit.Hook`, so run `grammar-rows --check src/grammar/hooks/core.ts` after; if the slot check refuses it, use a `noTeaching` reason for the anchor instead.
7. `src/grammar/pronouns/resume.ts`, `resolve.content.bound`: add accept `"zalon golowon vowurol. zalor vayebel."` and
   `noTeaching: { "proper-names.md#multipart-names": "The section shows the resume `zalor` in prose and a table only, with no sentence before it to resume." }`
8. `src/grammar/clause/core.ts`, `sentence.npPackage.B`: add accepts `{ text: "zalon golowon balazun vezuyol.", teach: true }` and `"zalon golowon vezuyol balazun."` (inline code in proper-names.md#multipart-names; both read `b-Alazun` on `v-tell`).
9. `src/grammar/joins/lists.ts`, `join.series`: add accept `{ text: "zalon zolowon zal", teach: true }` (inline code in proper-names.md#multipart-names; parses as `[z-Alon | z-Olowon | z-and]`).

No edit needed: `span.mark.@` (`zahelan d@[onuren alazun] vozuyel.` is already a teaching witness and an inline code span of proper-names.md#titled-phrases); `word.family.number` and `number.marker.scalarPos` (`zogozelx gragel vuzuvem.` is already a teaching witness and the example of phonotactics.md#number-word-exception).
