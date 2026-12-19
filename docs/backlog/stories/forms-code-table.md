---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-grammar",
    "forms-word-drill"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
The root-cause change of `word-code-per-set.md`, which `forms-word-grammar` wrote in its phase 3: every set whose words the engines read by their job's code is one row of one table. The shape that puts the code on a word, the slot reader and the spelling the realizer writes all come from that row, so a set the drill opens next is a row and not a hunt.

**Why.** `forms-word-grammar` ran past its forecast because each set it opened needed the same pieces written again: a code function and a spelling function in `src/parse/word-codes.ts`, a shape in `classifiedShapeIn` (`src/parse/classify.ts`), an entry in `SET_PARTS` (`src/parse/slot-match.ts`), and a spelling call at each realizer and gloss-leaf site that writes the word. Only a drill trade found a site that was missed, at minutes a set. The act words, the overlay words, the pronouns, the hooks, the bare restrictors, the join series and the word endings each went through this once. The story split from `forms-word-grammar` at the phase cap opens the role letters and the number markers next, as rows of this table.

**The table.** One row per set read by code, holding:
- the set;
- the part of a word its members spell: a whole word, a series, an ending, a series and an ending, a root and an ending with any plural `-x`, or a hook's form;
- the role letters it sits after, where a grammar row places it (`placedAfter`, `src/forms/drill-sets.ts`);
- the set its members' codes come from, when its members name another set's (`same`).

The table lives in `src/parse/` and uses no Node API: the site bundles its readers. A shape the table cannot state stays code, and its doc comment names what the table lacks. The pronoun's plural `-x` and a hooked join's hook may be such shapes, or the table may take a column for them; the owner chooses.

**Order.** It runs after `forms-word-grammar`, whose C7 code it rewrites, and before the story split from it, which then adds its sets as rows.

## Definition of Done

- One table holds every set the engines read by code, one row each, with the columns above. Each set read by code when this story starts is a row: `closed.turn`, `closed.stance`, `closed.polar`, each `overlay.*` set, `closed.pronoun`, each set of `HOOK_CODE_SETS`, `parser.TIME_JOINS`, `parser.JOIN_SERIES` and the series sets that name its members, and `parser.WORD_ENDING_CONSTRUCTIONS`.
- One function reads a word's code from the table. It replaces `actWordCode`, `overlayWordCode`, `pronounWordCode`, `hookWordCode` and `timeJoinCode`, and `actWordShape`, `pronounShape`, `hookShape` and `restrictorShape` in `classify.ts` read through it.
- The `SET_PARTS` entries of the table's sets come from the table.
- One `spellCode(set, code, inventory)` replaces `actCodeForm`, `overlayCodeSpelling`, `pronounCodeSpelling`, `hookCodeSpelling`, `timeJoinCodeSpelling`, `seriesCodeSpelling`, `endingCodeSpelling`, `endingWrittenForm` and `joinCodeSpelling`. Every caller has moved to it, and those functions are deleted.
- A set read by code is one row: a test adds a row for a fixture set, then reads and spells that set's words with no other code.
- `npm run forms -- --drill` reports each set it reported row-driven at phase 1 as row-driven still, and no set differs on more texts than phase 1 recorded in the handoff.
- `src/parse/word.test.ts` passes with no test changed, and `npm run engine-diff -- --diff` gives zero differences.
- [Grammar tables](../../meta/grammar-tables.md) states the table: what a row holds, and that a set comes to be read by code by gaining a row.
- `word-code-per-set.md` is deleted.
- `npm run verify -- --changed` passes.
