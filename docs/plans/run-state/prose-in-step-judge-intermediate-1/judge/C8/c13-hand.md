# Edits outside C8's files that the c13.tsv cites need (teaching witness rule)

Each cite in `c13.tsv` puts an `allowed` construction row under a new anchor, so the row check (`grammar-rows --check`) fails it until the edit below lands. Checked by applying `c13.tsv` in the worktree: exactly these four `[teach]` findings, nothing else.

1. `src/grammar/clause/modifiers.ts`, row `sentence.unit.hCoord`: append to `accept`
   `{ text: "zazozon zalazun zal hahunom vowurol.", teach: true }`
   (the example block at `list-structure.md#a-word-for-the-whole-list`; parses `[z-Azozon | z-Alazun | z-and] | h-intensity | v-walk`).

2. `src/grammar/joins/universals.ts`, row `shared.kind`: append to `accept`
   `{ text: "zual gogozel", teach: true }`
   (inline code span at `rank-joins.md#invert-u-stacks`; parses `[z-everything | g-cat]`).

3. `src/grammar/joins/clauses.ts`, row `sentence.clause.midJoin`: append to `accept`
   `{ text: "zazozon vowurol xan zalazun veruvol.", teach: true }`
   (inline code span at `set-joins.md#named-phrase-n`; parses `[z-Azozon | v-walk | x-and-then | z-Alazun | v-run]`).

4. `src/grammar/joins/clauses.ts`, row `sentence.clause.midJoin`: add
   `noTeaching: { "list-structure.md#fence-nesting": "The section states the clause-join grouping rule only to point at joins.md#clause-joins and shows no clause join; the row's teaching witnesses stand there." },`
   (the section has no clause-join example to mark).

`clauseSingleItem` (clauses.ts) is `closed`, so its new cite needs no teaching witness.
