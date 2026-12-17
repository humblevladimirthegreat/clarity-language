# Differences (leaf C5b)

## plurality.md#associative: a pointer `-x` over a joined list

- **Quote:** "Exception: a pointer `-x` over a part that held a joined list = the whole list as one group." (the prose: "if the earlier sentence had a joined list in that part, the pointer with `-x` means the whole list, taken as one group"; the table: "the whole list if that part was a joined list").
- **Rule:** 6, a reading the page teaches and the engine leaves out.
- **Forms** (checked with `parse.mjs` and `reading.mjs`):
  - `zazozon zalazun zal vowurol. zwuzerx vehohel.` parses, `[z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same-x | v-sit`; reads `z pronoun zwuzerx -> list zal(zazozon (named), zalazun (named))`.
  - `zazozon zalazun zal vowurol. zwuzer vehohel.` reads the same antecedent, `-> list zal(...)`.
  - `zazozon vowurol. zwuzerx vehohel.` reads `-> zazozon (named)`, with `plural: "x"` on the pointer word.
- **What the engine does now:** the pointer binds to the joined list whether or not it has `-x`, and `-x` only sets `plural: "x"` on the term, which `termValues` (src/interpret/read-context.ts) and `Term.values` (src/interpret/types.ts) define as the set built on the word, an anchor and its associates. So `zwuzerx` over a list reads as the list plus associates; nothing marks the exception (the list as one group, no associates).
- **Change:** the row that the summary sentence is pending on is `word.plural.z` (src/grammar/plurality.ts), or the pointer row `word.xFamily.pointer` (src/grammar/pronouns/pointers.ts), which binds the pointer. The row states the reading in `reads` (a value beside `plural: "x"`, such as `group: "list"`, named in its `classNote`) with a witness the reader must read so; the reader (`termValues` or the pointer binding in `read-context.ts`) gives a `-x` pointer whose antecedent is a list that value instead of the associates reading; the page stays as it is, and the summary sentence is then cited on that row.
