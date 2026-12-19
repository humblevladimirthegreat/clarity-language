---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-role-letters"
  ],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Split from `forms-role-letters` on 2026-12-19 by the user, before that story started: it makes every site that writes a role letter spell it through the table `forms-code-table` built, and this story makes every site that **reads** a role letter by its letter follow, so that the drill reports the three role-letter sets row-driven, as `forms-from-rows.md#drill` and `forms-from-rows.md#word-grammar` design it. `forms-role-letters.md#where-it-stands` holds the sets, the drill's survey and the table.

## Where it stands

The readers are not yet surveyed, so `size` is left open until phase 1 maps them. Start from the drill run after `forms-role-letters` lands: `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` (about 70 s), with `drillSet(set, ctx, true)` (`src/forms/drill.ts`) for every difference. Before that story, the groups a reader causes were 1312 `parse accept -> reject` (`zazozon zalazun zol wenam b_#22,7 gamahum.`), 31 `parse reject -> accept`, 28 `read` link differences, 27 `parse g-role-agent-teach -> g-role-outcome-teach` (`gwozeduyol` as `hwozeduyol`: the role compound reads its letter), then groups of 5 to 21 (clause joins, `blListItem`, `zoneKind` on `hw`, cite spans). Sites known to read the sets: `src/parse/tokens.ts` (`JOIN_BY_POS`), `src/parse/series.ts`, `src/parse/construction-sets.ts`, `src/grammar/plurality.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/joins/lists.ts`. Phase 1's map lists the rest from the drill's groups, the role compound's reader and the interpreter's readers, and resizes the story from it.

## Definition of Done

- Every site that reads a role letter by its letter, in the parser, the glossers and the interpreter, reads it through the table of `forms-code-table`, by a row and no other code, unless the table cannot state its shape and the code names why; the handoff lists the sites.
- `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` reports each set as row-driven, and each member it holds back is named with its row.
- `src/forms/drill-baseline.json` is saved with `npm run forms -- --drill --save` once the three sets are row-driven, committed alone.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
