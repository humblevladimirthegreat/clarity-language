---
{
  "status": "todo",
  "epic": "simplify-joins.md",
  "priority": null,
  "after": [
    "simplify-joins-named-phrases-merge"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The grammar changes the user picks in `simplify-joins.md` decisions 2 to 4 (`simplify-joins.md#grammar-changes`); an option left as it is needs no work. Decision 2(b): plain `zem` and standalone `zuem` read by the open grade, the opt-out taught as an island empty item (`zazozon dedudal {dal} del vayebel.`), on set-joins, rank-joins and joins, and `ending-grades.md`'s exception list on its home page loses the entry. Decision 3(b): no `e`-vowel clause join opens a sentence, extending the `choiceJoinOpens` check (`src/grammar/dependents/linkers.ts`) and D-90, taught on joins#clause-joins and `intermediate/sentence-linkers.md` (outside the cluster). Decision 4(b): an island may hold a clause group, on `intermediate/scope-islands.md` (outside the cluster) and joins#clause-joins, with the parser's island and clause-join code.

Code: the join rows in `src/grammar/joins/` (`lists.ts`, `clauses.ts`) and the parser files each change needs; a change to the join rows changes what the realizer is handed, so run `npm run realizer-tables -- --write`, and `npm run engine-diff` for the reading changes. Each change lands with its grammar-doc edit and an accept / reject example; the `docs/meta/design-decisions.md` entries (D-90 amended, a new entry for each picked change) and `docs/meta/unassigned-reserved.md` lines (newly rejected spellings) are batched at the story's end.

**Definition of Done:** each picked change parses and reads as its page says, with the old form rejected or re-read as decided; `npm run verify -- --changed` passes; `npm run engine-diff -- --diff` shows only the decided changes; `npm run build` clean.
