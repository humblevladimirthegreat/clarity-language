# Edits outside C12's files (checked together: with c13.tsv applied, `grammar-rows --check` gives 0 findings)

- `src/grammar/joins/lists.ts`, row `joinlessRun` (rule 4: the true rejection keeps the row's id):
  - `reject`: append `{ text: "zuwen vagol vowurol.", rejection: "joinlessRun" }` (the parser rejects it with `joinlessRun`).
  - `accept`: append `{ text: "zuwen thagom vowurol.", teach: true }`, the teaching witness its new cite at `intention.md#plan` needs (the one-verb form the section shows, as `zazozon daral varal balazun.` is for `clause.md#extra-nouns`).
- `src/grammar/sakes/core.ts`, row `word.xFamily.sake`:
  - `accept`: append `{ text: "thuwathum.", teach: true }`, the teaching witness its new cite at `can-and-cant.md#ability` needs: it fills the inline span `thuwathum` (`th-competence-unmet-modifiable`, parses). If the sakes leaf prefers, a `noTeaching` reason keyed `"can-and-cant.md#ability"` instead: "The can-and-cant.md#ability summary tells the sake word from the ability vowel; the section shows the sake word only inline."
