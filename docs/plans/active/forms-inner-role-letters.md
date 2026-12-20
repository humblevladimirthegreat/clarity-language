**Status:** IN PROGRESS, 2026-12-20, phase 1 (landing).

**Landable cut:** C2: D1 to D7 hold through it.

## Work map

The drill run at preflight, after `forms-words-spelled-once` landed: `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS` row-driven; `parser.JOIN_BY_POS` 143 of 8034 differ, all at `realize`, each a text with an `/h/` restrictor or time word. The cause was in the drill, not an engine: its traded tables respelled `parser.TIME_JOINS` (`recomposedPlaced`, `src/forms/drill.ts`) by cutting the role letter off by the code's length, so with `h` written `th` the member `ual` became `hual`.

- D1: C1, holds.
- D2: C1, holds.
- D3: C1, holds.
- D4: C2, holds.
- D5: C2, holds.
- D6: C2, holds.
- D7: C2, holds.

- C1 (D1, D2, D3): landable.
- C2 (D4, D5, D6, D7): landable.

## Done items that hold

- D1, D2: the site audit under **Facts**; each site reads or writes codes, and the drill shows each reading through the code table.
- D3: `npm run forms -- --drill`: the three sets row-driven, `x` held back by `parser.LINKER_ENGLISH` (`dropStart`).
- D4: commit `forms-inner-role-letters C2: npm run forms -- --drill --save`.
- D5: `npm test -- src/parse/word.test.ts` passes, the file unchanged.
- D6: `npm run engine-diff -- --diff`: 0 differences.
- D7: `npm run verify -- --changed` passed for C1; the full `verify` passed at the phase's end.

## Closed files

- src/forms/drill.ts
- src/forms/drill.test.ts
- src/parse/gloss-inverse.ts
- src/forms/drill-baseline.json

## Clusters left

- none.

## Open files

- none.

## Facts

Sites of D1, readers of a role letter in the glossers. Each reads a form in codes (the index's forms, `codeCandidates`, a gloss leaf's front), where a role letter is its code, which the `form.roleLetter` row of the code table (`CODE_TABLE`, `src/parse/code-table.ts`) gives; a written form is read to codes by the word parser and `readCode` through that row before any of them sees it:

- `src/parse/gloss-leaf-holder.ts:21-24`: `form.startsWith("th")`, `form.startsWith("z")`, `holder.slice(1)`, on index forms.
- `src/parse/gloss-leaf-lateral.ts:20`: `form.startsWith("z")`, `form.slice(1)`, on `codeCandidates`.
- `src/parse/gloss-leaf-sake.ts:24`: the leaf's role letter among `th`, `w`, `g`, a gloss front.
- `src/realize/frames-stance.ts:125`, `src/realize/link-linker.ts:34`, `src/realize/terms.ts:191-305`: a gloss leaf's `z-` / `v-` cut off, a code whatever the inventory writes.
- `src/parse/gloss-inverse.ts` `glossOne`: `writtenGloss`'s word, the one written form, now scans its spans under `tables.inventory`.

Sites of D2, role letters written inside a word. Each builds the word in codes, and `spellBuilt` (`src/forms/code-respell.ts`) spells it once under the respeller inventory derived from the code table's parts (the `part` slot traded as `pos`, by the rows `RoleCompound.1` and `sayWord.1`):

- `src/parse/gloss-inverse.ts`: `POS`, `indexRootForms`, `indexSayForms`, `indexHookedJoinForms` (`z`, `d`, `b`, `bl` and `/h/` fronts), `indexOverlayForms`, `indexPronounForms`.
- `src/parse/gloss-leaf-resume.ts:21, 28`: a role pointer's and a role-compound resume's `w`, reach and part (`PART_BY_LABEL`).
- `src/realize/words.ts` `restrictorLeaf`: `${pos}${hook}x${series}${ending}`.
- `src/realize/terms.ts:517, 528` and `src/realize/details-hinge.ts:71`: the `th` / `h` fronts a time word or a written word is tried under.

- Approach check: none called for (one cause, in the drill).

## Decisions settled

- none.
