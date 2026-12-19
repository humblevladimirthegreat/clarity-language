---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-code-table"
  ],
  "related": [],
  "from": "forms-word-grammar",
  "capSplit": true,
  "effort": "high",
  "size": 8,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Split from `forms-word-grammar` on 2026-12-19, cut by the user at its eighth phase: that story landed the generated word grammar (`forms-word-grammar.md#definition-of-done`), and this one makes the drill report every spelling set row-driven and brings it into `npm test`, as `forms-from-rows.md#the-drill` and `forms-from-rows.md#word-grammar` design it. It waits on `forms-code-table`, so each set it opens is a row of that table rather than a code function, a shape, a slot part and a spelling call written again.

The role letters (`parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS`, `parser.WORD_PLURAL_CONSTRUCTIONS`) moved to `forms-role-letters` on 2026-12-19 by the user's decision 1, once the trade that made the drill throw was fixed: the engines read and write them by letter, which needs about four phases of its own.

## Where it stands

At the cut the drill reports row-driven every hook set, every series set, `parser.ENDINGS` and `parser.RESPECTIVELY_ENDINGS`, the act, stance, linker and channel sets, and the sets of the drill's first baseline; `parser.SPAN_VOWELS` reports `no-trade` (made of nothing a word part shows). Four groups are left, each landable on its own (each set fixed is a whole change):

1. **The ending constructions.** `parser.WORD_ENDING_CONSTRUCTIONS`: 840 of 8346 texts differed before the drill's two skip rules (a text with a word the respeller cannot read, and one the trade respells onto an act, stance or polar word). Its trade cycles `l, ln, m, n, r, rl, rm, rn, rth`, so it spells **-l** as `ln`: most differences are `parse accept -> reject` (`vehohel` as `vehoheln`), then `realize gap noRule edge:force` (`yom vowuroln.`) and `slot:dependent` (`varn` as `varth`). Decide first whether the trade is sound: the set holds composed endings (`rl` is **-r** then **-l**), and a cycle that maps a one-letter ending onto a composed one may be no trade an inventory can make; if not, the drill trades the set within its one-letter members, or the composed ones as composed, a row naming why. Files: `src/forms/drill-sets.ts` (`tradedInventory`, `cycleOf`), `src/forms/drill.ts`.
2. **The role letters.** `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS`, `parser.WORD_PLURAL_CONSTRUCTIONS`. The full drill throws on the first two: `form tables: closed.linker.next (xevewom) does not start with form.roleLetter.joiner (z)` from `movedFormInventory` (`src/forms/inventory.ts`), since `parser.LINKER_ENGLISH` cuts `form.roleLetter.joiner` off each `closed.linker` word and the data words do not move with the letter. A role letter is the first letter of every closed word on it, so a trade of role letters moves the data words that start with it, or the drill holds back the letters a closed set spells with, a row naming why. Read `JOIN_BY_POS` in `src/parse/tokens.ts`.
3. **The number markers.** `parser.SPAN_ENDPOINT_KIND` (1016 of 1400 texts differed, first at `realize`, `slot marker`): `src/parse/hook-jobs.ts`, `src/parse/number-marker.ts`, `src/parse/gloss-leaf-number-label.ts` (literal `"ye"` and `"ya"`), and `bodyEnds` in `src/parse/word-shape.ts`, which parses number stems with the default word parser (`parseNumberStem(text, parser?)` takes one).
4. **The drill in `npm test`.** `src/forms/drill.test.ts` runs the drill on a sample of sets (the hook sets, `parser.KIND_SERIES`, `parser.SEQUENCE_SERIES`) but takes about 45 s for its 12 tests, over the budget of `docs/meta/testing.md#test-cost`: share one drill context across tests, trim the corpora, or give the file a row in `scripts/lib/test-cost-allow.tsv` naming what only it covers. `scripts/forms.ts`'s help text and the forms-drill paragraph of `docs/meta/grammar-tables.md` still say a `parser.*` set's members are read by their letters; the paragraph also gains a bullet for a set the rows place after role letters (`placedAfter`) and one for a construction group traded through the set that spells it (`hostSet`). Save `src/forms/drill-baseline.json` with `npm run forms -- --drill --save` last, committed alone.

Each fix opens its set as a row of the table `forms-code-table` builds: the word parser gives every part it reads through a generated block as its code, and the row gives the code reader, the slot reader and the spelling the realizer writes (`spellCode`). A set whose shape the table cannot state gains a column, or stays code with a doc comment that names what the table lacks. `tmp/scratch/survey.ts SET…` in that story's run grouped a set's differences by stage and first differing token; `drillSet(set, ctx, true)` (`src/forms/drill.ts`) gives every difference.

## Definition of Done

- `npm run forms -- --drill` reports every spelling set as row-driven but the three role-letter sets `forms-role-letters` takes, and each member it holds back is named with its row.
- Each set this story opens is read and spelled through the table of `forms-code-table`, by a row and no other code, unless the table cannot state its shape and the code names why.
- `npm test` runs the drill on a sample of sets within the test cost budget, and the full drill stays a command.
- [Grammar tables](../../meta/grammar-tables.md) describes the drill as it reads the sets (by code, `placedAfter`, `hostSet`).
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.

## Open decisions

1. **The phase cap: split the role letters off, or raise the cap.** The map forecasts 8 phases against the default `phaseCap` of 6. The role letters are read and written by letter across the engines, not in the drill alone, so C4 alone needs about 4 phases.
   - (a) Split: a new story takes C4 (D1a and D2a, the role letters through the engines) and runs after this one. This story keeps C2 (ending constructions), C3 (number markers) and C5 (drill test, docs, baseline), and it lands with every set row-driven except the three role-letter sets, saving the baseline with those three still differing.
   - (b) Raise `phaseCap` to 8 or more and keep the story whole.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Each story then ends where a branch merges, at about 4 phases each. The stories of `design-search.md` that wait on this one can also be told whether they need the role letters, which a single 9-phase branch would hold back.

   **User decision (2026-12-19):** (a). Each story then ends where a branch merges, at about 4 phases each. The stories of `design-search.md` that wait on this one can also be told whether they need the role letters, which a single 9-phase branch would hold back.
