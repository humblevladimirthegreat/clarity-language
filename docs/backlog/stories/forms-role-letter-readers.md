---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-role-letters"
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
Split from `forms-role-letters` on 2026-12-19 by the user, before that story started. That story made every site that writes a role letter by its code spell it through the code table (`src/parse/code-table.ts`: the `roleLetter` part, `spellFront`, `spellRole`). This story brings the three role-letter sets row-driven in the drill, as `forms-from-rows.md#drill` and `forms-from-rows.md#word-grammar` design it. Every site that **reads** a role letter by its letter is to read it through the table (`readCode` on the `roleLetter` part). Every role letter that a word builder still writes as written inside a word is to be spelled through the table too.

## Where it stands

Measured 2026-12-19, after `forms-role-letters` landed. `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` (about 70 s) reports none of the three row-driven: `JOIN_BY_POS` 2619 of 8030 texts differ, `STACKED_JOIN_R_POS` 2151 of 7969, `WORD_PLURAL_CONSTRUCTIONS` 2848 of 8140. Each holds back `x` (`parser.LINKER_ENGLISH` cuts `form.roleLetter.joiner` off the start of closed words). For `JOIN_BY_POS`, `--all` puts every difference in `tmp/logs/forms-drill.log`: 1750 are first at `parse`, 820 at `realize` and 49 at `read`. The counts equal those at the end of `forms-role-letters`, so what is left is readers and letters inside words.

- **The parse readers** (trade `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→x`, `x→z`). The rejections across the differing texts, with the first text of each:
  - `SentenceParseError` (481): `zual vezuvel el blohahal.` → `bual wezuvel el dlohahal.`
  - `joinlessRun` (431): `zazozon zalazun zol wenam b_#22,7 gamahum.`
  - `blNoHost` (166): `zexual blohahal vezuvel.`
  - `WordParseError` (103): `hwuvom` → `thwuvom`, the role-part letters of a say word.
  - Smaller groups: `shortReplyNoSentence` (46), `pointerUnbound` (31), `leftFence` (20), `spanSlot`, `glNoNoun`, `roleCompoundSlot` and `joinDetail`.
  - Another reading accepted (`zazozon vowurol vul.`), and the role compound reading its letter (`gwozeduyol` as `hwozeduyol`).
- **The realize gaps** are mostly letters written as written inside a word:
  - `noSpell slot:newMember` (243): `zobewom guwathamam.`
  - `noSpell lexReading:sake` (192): `thudathumum.`, the seam `th` of a sake word.
  - `noRule lexReading:restrictor` (95), `noSpell xFamily:holder` (78): `theyomazozon`.
  - `noSpell claim` (54), `edge:force` (49).
  - Smaller groups: the `th` overlays (`may`, `evidential`, `mirative`), `hookJob:zone`, `slot:tag` and `lexReading:standIn`.
- **Sites known.** The readers of the sets: `src/parse/tokens.ts` (`JOIN_BY_POS`), `src/parse/series.ts`, `src/parse/construction-sets.ts`, `src/grammar/plurality.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/joins/lists.ts`, and the code compared at `src/realize/frames.ts:91`. The letters that `forms-role-letters` left as written inside a word: the role-part letters of say words (`indexSayForms`, `src/parse/gloss-inverse.ts`), those of role compounds (`PART_BY_LABEL`, `src/parse/gloss-leaf-resume.ts`), and the seam `th` of sake and lateral words. Phase 1's map lists the rest from the drill's groups, the role compound's reader and the interpreter's readers, and resizes the story from it.
- **The approach for letters inside words.** The root-cause idea `surface-words-spelled-once.md` sketches one place that spells a whole word built from codes, the respeller's word step (`src/forms/respell.ts`), in place of a `spellFront` at each builder. Phase 1 weighs it against fixing each builder, as its approach check.

## Definition of Done

- Every site that reads a role letter by its letter, in the parser, the glossers and the interpreter, reads it through the code table, by a row and no other code, unless the table cannot state its shape and the code names why. The handoff lists the sites.
- Every role letter that the realizer or a glosser writes inside a word (a say word's role parts, a role compound's parts, the seam `th` of sake and lateral words) is spelled through the code table, unless the table cannot state its shape and the code names why. The handoff lists the sites.
- `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` reports each set as row-driven, and each member it holds back is named with its row.
- `src/forms/drill-baseline.json` is saved with `npm run forms -- --drill --save` once the three sets are row-driven, committed alone.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Letters inside words: case by case, or one place that spells a built word.** After C1, which moved the parse, resolver and respeller readers (landed on the branch, landable), every drill difference left is `realize`: 1351 of 8034 texts on `parser.JOIN_BY_POS`, 876 on `parser.STACKED_JOIN_R_POS`, 1691 on `parser.WORD_PLURAL_CONSTRUCTIONS`. Nearly all are `gap noSpell`, where the glosser's index (`src/parse/gloss-inverse.ts` and about ten `gloss-leaf-*` and `src/realize/` files) writes a role part, a seam `th` or an inner role letter as its code. Fixing them is the fourth round of one recipe (endings, hooks and pronouns, front role letters, now inner letters), each round a `spellCode` / `spellFront` at every builder. The general change is the root-cause idea `surface-words-spelled-once.md`: build and gloss every candidate in codes, then respell each form under the tables' inventory in one step (the respeller's word step), with a browser-safe respeller inventory taken from the `FormInventory`, which does not exist yet. Case by case is about one phase. The general change is a story of about two phases.
   - (a) carry on case by case: C2 spells each letter at its builder.
   - (b) stop for the general change: cut this story at C1 (`npm run backlog -- cut forms-role-letter-readers`), write the general change as a story from `surface-words-spelled-once.md`, and let a new story take C2 and C3 after it.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). The epic's goal is that a spelling move is a data edit, and that holds only when a newly traded part needs no edit at any builder. C1 lands under either answer. (a) is still defensible: it is smaller now, and (b) first needs a browser-safe inventory map.

   **User decision (2026-12-19):** (b). The epic's goal is that a spelling move is a data edit, and that holds only when a newly traded part needs no edit at any builder. C1 lands under either answer. (a) is still defensible: it is smaller now, and (b) first needs a browser-safe inventory map.
