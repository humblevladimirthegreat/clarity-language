---
{
  "epic": "simplify-joins.md",
  "after": [
    "simplify-joins-named-phrases-merge"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
The grammar changes the user picked in `simplify-joins.md` decisions 3 and 4 (`simplify-joins.md#grammar-changes`); decision 2 kept `zem` / `zuem` as they are, so it needs no work here. Decision 3(b): no `e`-vowel clause join (`xel`, `xem`, `xer`, `xen`, `xaen`) opens a sentence, extending the `choiceJoinOpens` check (`src/grammar/dependents/linkers.ts`) and D-90, taught on joins#clause-joins and `intermediate/sentence-linkers.md` (outside the cluster). The one doc example it breaks, `zazozon vayebel derl zalazun vowurol. xel zahelan veruvol.` on `intermediate/stand-in-vowels.md` (outside the cluster), becomes `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`, with its prose saying a set join reaches the main sentence by going first; joins#clause-joins' new-sentence route for a right group names the `e` joins as the ones that move the group to the front. Decision 4(b): an island may hold one clause group with its join as the binder (`zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.`), one island per clause, no nesting, on `intermediate/scope-islands.md` (outside the cluster) and joins#clause-joins, with the parser's island and clause-join code; braces that end a stand-in's dependent early are out of scope.

Code: the join rows in `src/grammar/joins/` (`lists.ts`, `clauses.ts`) and the parser files each change needs; a change to the join rows changes what the realizer is handed, so run `npm run realizer-tables -- --write`, and `npm run engine-diff` for the reading changes. Each change lands with its grammar-doc edit and an accept / reject example; the `docs/meta/design-decisions.md` entries (D-90 amended, a new entry for each picked change) and `docs/meta/unassigned-reserved.md` lines (newly rejected spellings) are batched at the story's end.

## Definition of Done

- Decision 3(b): no `e`-vowel clause join (`xel`, `xem`, `xer`, `xen`, `xaen`) opens a sentence, through the `choiceJoinOpens` check and D-90, taught on `joins#clause-joins` and `sentence-linkers.md`.
- The `stand-in-vowels.md` example becomes `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`, with its prose saying a set join reaches the main sentence by going first, and `joins#clause-joins` names the `e` joins as the ones that move a right group to the front.
- Decision 4(b): an island may hold one clause group with its join as the binder, one island per clause, no nesting, on `scope-islands.md` and `joins#clause-joins`, with the parser's island and clause-join code.
- Each picked change parses and reads as its page says, with an accept / reject example, and the old form is rejected or re-read as decided.
- `npm run realizer-tables -- --write` is run for the changed join rows.
- `design-decisions.md` (D-90 amended, a new entry for each picked change) and `unassigned-reserved.md` (newly rejected spellings) record the changes.
- `npm run engine-diff -- --diff` shows only the decided changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
