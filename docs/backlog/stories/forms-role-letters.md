---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-drill"
  ],
  "related": [],
  "from": "forms-word-drill",
  "effort": "high",
  "size": 4,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Split from `forms-word-drill` on 2026-12-19 by the user's decision at its phase 1 map: the role letters are read and written by letter across the engines, not in the drill alone, so this story takes them and `forms-word-drill` lands every other set row-driven. It makes the drill report the three role-letter sets row-driven, as `forms-from-rows.md#drill` and `forms-from-rows.md#word-grammar` design it, each opened as a row of the table `forms-code-table` built: the row gives the code reader, the slot reader and the spelling the realizer writes (`spellCode`), and a shape the table cannot state gains a column or stays code with a doc comment naming what the table lacks.

## Where it stands

`forms-word-drill` C1 made a trade of role letters move every closed word that starts with a traded letter, the rest kept (`movedFormInventory`'s `also` and `closedWordMoves` in `src/forms/drill-sets.ts`), so the full drill of the three sets runs to its end (about 70 s): `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS`.

- **The sets.** `form.roleLetter` holds `z d b v g w h th x y`; `parser.JOIN_BY_POS` names nine through `same` (all but `y`), `parser.STACKED_JOIN_R_POS` eight (not `th`, `y`), `parser.WORD_PLURAL_CONSTRUCTIONS` eight (not `w`, `h`). The drill cycles them in covered order (for `JOIN_BY_POS`, `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→x`, `x→z`). Closed words on a role letter: the nine `closed.linker` words on `x`; `closed.polar`, `closed.stance`, `closed.turn` on `y`.
- **The survey** (`parser.JOIN_BY_POS`, 6991 of 8052 texts differ): 4893 first at `realize` (realized → gap: the realizer writes the code letter, which the traded parser reads as another role), 1312 `parse accept -> reject` (`zazozon zalazun zol wenam b_#22,7 gamahum.`), 50 and more `realize` with the code word written (`bazozon` → `zazozon`), 31 `parse reject -> accept`, 28 `read` link differences, 27 `parse g-role-agent-teach -> g-role-outcome-teach` (`gwozeduyol` as `hwozeduyol`: the role compound reads its letter), then groups of 5 to 21 (clause joins, `blListItem`, `zoneKind` on `hw`, cite spans). `parser.STACKED_JOIN_R_POS` 6946 of 7991, `parser.WORD_PLURAL_CONSTRUCTIONS` 7103 of 8158, the same first texts. `drillSet(set, ctx, true)` (`src/forms/drill.ts`) gives every difference.
- **The sites.** The realizer and the glossers write each word's role letter as its code (`${pos}…`): about 105 template sites over about 40 files, most in `src/realize/terms.ts` (16), `src/realize/terms-pronoun.ts` (8), `src/realize/built.ts` (5), `src/realize/words.ts` (4), `src/realize/frames-stance.ts` (4), `src/parse/gloss-leaf-resume.ts` (4), then one to three each in `src/realize/terms-*.ts`, `frames-*.ts`, `details-*.ts`, `claim.ts`, `lists.ts`, `numbers.ts`, `tags.ts`, `src/parse/word-shape.ts`, `scope.ts`, `gloss-numbers.ts`, `enforce-rows.ts`, `src/interpret/reply.ts`, `match.ts`. List them with `grep -rnE '\$\{(pos|role|letter|roleLetter)[^}]*\}' src/realize src/parse src/interpret src/round-trip --include='*.ts'`. The parse-side readers behind the 1312 rejects are not yet surveyed; `JOIN_BY_POS` is in `src/parse/tokens.ts`.
- **The table.** The code table (`src/parse/code-table.ts`) gains a part for the role letter, or `spellCode` a role-letter case, by the table's rule that a set read by code is a row. Take the realizer sites as one cluster and the parser and interpreter readers as the next.

## Definition of Done

- `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` reports each set as row-driven, and each member it holds back is named with its row.
- The three role-letter sets are read and spelled through the table of `forms-code-table`, by a row and no other code, unless the table cannot state their shape and the code names why.
- `src/forms/drill-baseline.json` is saved with `npm run forms -- --drill --save` once the three sets are row-driven, committed alone.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
