---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-words-spelled-once"
  ],
  "related": [],
  "from": "forms-role-letter-readers",
  "capSplit": true,
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Split from `forms-role-letter-readers` on 2026-12-19, cut by the user at its second phase (decision 1 (b) of `forms-role-letter-readers.md#open-decisions`). That story landed the parse, resolver and respeller readers of role letters (`forms-role-letter-readers.md#definition-of-done`). This one brings the glossers' readers and the role letters written inside words through the code table, and the three role-letter sets row-driven in the drill, as `forms-from-rows.md#drill` and `forms-from-rows.md#word-grammar` design it. It waits on `forms-words-spelled-once`, the general change: one step spells a word built from codes, so what is left here is only what that step does not reach.

## Where it stands

At the cut every drill difference left on the three sets is first at `realize`: `parser.JOIN_BY_POS` 1351 of 8034 texts, `parser.STACKED_JOIN_R_POS` 876 of 7973, `parser.WORD_PLURAL_CONSTRUCTIONS` 1691 of 8144, nearly all `gap noSpell`. The glosser's index (`src/parse/gloss-inverse.ts`) builds each candidate word with a role part, a seam or an inner role letter written as its code and glosses it under the traded parser, so the gloss the realizer asks for has no form. Run the drill again after `forms-words-spelled-once` lands, and build the site list from what it still reports.

1. **The glossers** (D1, D2). Groups on `parser.JOIN_BY_POS` before the cut (count, first text): `slot:newMember` 73 (`zobewom guwathamam.`), `lexReading:sake` 68 (`thudathumum.`), `lexReading:restrictor` 51 (`noRule`), `claim` 42 (`zanaxalazun vezuyol.`), `anaphor:pointer` 33 (`zwuzer`), `wordFamily:say` 27 (`hwuvul`), `xFamily:holder` 27 (`theyomazozon`), `shared:scale` 25, `edge:force` 23, `shared:equative` 11, `joinSeries:ua` / `uo` 17, `slot:dependent` 8 (`noParse`), the `th` overlays (`may`, `evidential`, `notional`, `mirative`) about 20, `slot:tag` 6, `hookJob:zone` 5. Files at the cut:
   - `src/parse/gloss-inverse.ts`: `indexSayForms`, `indexHookedJoinForms`, `indexRootForms`, the `POS` list, and the `parseWords(surface, tables.wordParser)` call, which is to pass `tables.inventory` as the third argument, so a span's front is found as the inventory spells it.
   - `src/parse/gloss-leaf-resume.ts` (`PART_BY_LABEL`), `src/parse/gloss-leaf-holder.ts` (`form.startsWith("th")`, `form.startsWith("z")`, `holder.slice(1)`: readers by letter of spelled forms), `src/parse/gloss-leaf-lateral.ts`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-built.ts`, `src/realize/frames-stance.ts` (`word.slice(2)`), `src/realize/words.ts`.
   - `src/forms/drill.test.ts` uses `zazozon vowurol. zwuzer vehohel.` as a text that differs four times (a pointer's part written as its code); once it is spelled, pick another text that still differs, or none when every set is row-driven.
2. **The drill and the close** (D3, D4). `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` until each is row-driven; `x` stays held back by `parser.LINKER_ENGLISH` (`dropStart`), already named with its row. Then `npm run forms -- --drill --save`, committed alone. Files: `src/forms/drill-baseline.json`, and `src/forms/drill.ts`, `src/forms/drill-sets.ts` only if a held-back member needs naming.

What the parse side gives at the cut: the word parser reads every role letter as its code; `spellRole(pos, inventory)` and `spellFront(front, inventory)` (`src/parse/word-codes.ts`) write a code as an inventory spells it, and `readCode(codeSets("roleLetter"), form, inventory)` reads a written letter back to its code. The drill's trade for `parser.JOIN_BY_POS` cycles `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→z`, with `x` held back; a test of a traded role letter is in `src/parse/role-letter-readers.test.ts`.

## Definition of Done

- Every site in the glossers that reads a role letter by its letter reads it through the code table, by a row and no other code, unless the table cannot state its shape and the code names why. The handoff lists the sites.
- Every role letter that the realizer or a glosser writes inside a word (a say word's role parts, a role compound's parts, the seam `th` of sake and lateral words) is spelled through the code table, unless the table cannot state its shape and the code names why. The handoff lists the sites.
- `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` reports each set as row-driven, and each member it holds back is named with its row.
- `src/forms/drill-baseline.json` is saved with `npm run forms -- --drill --save` once the three sets are row-driven, committed alone.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
