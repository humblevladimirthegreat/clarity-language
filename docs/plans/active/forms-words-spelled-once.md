# forms-words-spelled-once: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 2 done (C2, C3, C5; C4 partly).
**Landable cut:** C5: D1, D2, D3, D4, D6, D7, D8 and D9 hold through it.

## Work map

- D1 (inventory from a `FormInventory`, its test): C1, holds.
- D2 (glosser's index and realizer builders in codes, one respell step; sites listed here): C2, C3, holds.
- D3 (no `spellCode` / `spellFront` for a part of a built word in `src/parse/`, `src/realize/`): C2, C3, holds.
- D4 (letter readers read the coded form): C2, C3, holds.
- D5 (`forms -- --drill --compare` no set worse than `drill-baseline.json`): C4, open.
- D6 (`src/parse/word.test.ts` passes unchanged): C4, holds.
- D7 (`engine-diff -- --diff` zero): C4, holds.
- D8 (`verify -- --changed` passes): C4, holds.
- D9 (`grammar-tables.md#forms-drill`, `realizer.md` say where a built word is spelled): C5, holds.

- C1 (D1): landable.
- C2 (D2, D3, D4): landable (committed with C3).
- C3 (D2, D3, D4): landable.
- C4 (D5, D6, D7, D8): landable (checks; fixes go into the file of the cluster that needs them).
- C5 (D9): landable.

## Done items that hold

- D1: phase 1, `src/forms/code-respell.test.ts`.
- D2, D3, D4: phase 2, `src/realize/role-letters.test.ts`, `src/realize/meaning.test.ts` (the realizer may no longer import `spellCode`, `spellFront`, `codeMember`, `codeSets`), `src/parse/gloss-index-lazy.test.ts`.
- D6: phase 2, `npm test -- src/parse/word.test.ts`, the file unchanged.
- D7: phase 2, `npm run engine-diff -- --diff`: 0 differences.
- D8: phase 2, `npm run verify -- --changed` and the full `verify` pass.
- D9: phase 2, commit *C5: grammar-tables.md#forms-drill and realizer.md say where a built word is spelled*.

## Closed files

- `src/forms/code-respell.test.ts`
- `src/forms/drill.test.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/gloss-leaf.ts`
- `src/parse/gloss-assemble.ts`
- `src/parse/gloss-built.ts`
- `src/parse/gloss-numbers.ts`
- `src/parse/gloss-leaf-ability.ts`
- `src/parse/gloss-leaf-built.ts`
- `src/parse/gloss-leaf-digitless.ts`
- `src/parse/gloss-leaf-entry.ts`
- `src/parse/gloss-leaf-fraction.ts`
- `src/parse/gloss-leaf-greeting-special.ts`
- `src/parse/gloss-leaf-greeting.ts`
- `src/parse/gloss-leaf-holder.ts`
- `src/parse/gloss-leaf-indexed.ts`
- `src/parse/gloss-leaf-lateral.ts`
- `src/parse/gloss-leaf-name.ts`
- `src/parse/gloss-leaf-number-label.ts`
- `src/parse/gloss-leaf-numbers.ts`
- `src/parse/gloss-leaf-resume.ts`
- `src/parse/gloss-leaf-sake.ts`
- `src/parse/gloss-leaf-scale.ts`
- `src/parse/gloss-leaf-tag.ts`
- `src/realize/acts.ts`
- `src/realize/body-stand-in.ts`
- `src/realize/frames-ability.ts`
- `src/realize/frames-sake.ts`
- `src/realize/frames-say.ts`
- `src/realize/frames-stance.ts`
- `src/realize/lists.ts`
- `src/realize/terms-blank.ts`
- `src/realize/terms-literal.ts`
- `src/realize/terms-special.ts`
- `src/realize/terms-stand-in.ts`
- `src/realize/terms.ts`
- `src/realize/words.ts`
- `src/realize/meaning.test.ts`
- `src/realize/role-letters.test.ts`
- `src/realize/terms-special.test.ts`
- `docs/meta/grammar-tables.md`
- `docs/meta/realizer.md`

## Clusters left

1. **C4** (D5). Bring every set that the story made worse back to its count at the fork commit, then `npm run forms -- --drill --save` (its own commit) and `--drill --compare`. Files: `src/forms/code-respell.ts` (`respellerInventory`, `spellBuilt`), `src/forms/respell.ts` (`spellHolder`, `respellWordAlone`), and whatever realizer site a case names. Measure a set with `npm run -s forms -- --drill SET --all` and compare its `tmp/logs/forms-drill.log` text list with the same run on a detached worktree of `4db2036ce` (the fork; symlink `node_modules`).

## Open files

- `src/forms/code-respell.ts`: `respellerInventory` (the `sense` branch and the closed-word loop after the code table loop).
- `src/forms/respell.ts`: `spellHolder` (lines 228-240), `respellWordAlone` / `spellAlone` (after `respellWord`).

## Facts

- Drill at the fork commit vs phase 2's end (differing texts): `parser.RESPECTIVELY_ENDINGS` 452 → 561, `parser.ENDINGS` 592 → 594, `closed.linker` and `parser.LINKER_ENGLISH` 0 → 2 (`intermediate/resume-sense.md:109`, `intermediate/sentence-linkers.md:330`); better: `parser.JOIN_BY_POS` 1351 → 143, `parser.STACKED_JOIN_R_POS` 876 → 0, `parser.WORD_PLURAL_CONSTRUCTIONS` 1691 → 0; every other set equal. `drill-baseline.json` is stale against the fork: at the fork `parser.WORD_ENDING_CONSTRUCTIONS` is 716 (baseline 0), `parser.ENDINGS` 592 and `parser.RESPECTIVELY_ENDINGS` 452 (baseline 0), a parse rejection `hookResumeNoun` on `advanced/as-of.md:223` from `main`, not this story; D5 is judged against the fork's counts, and the follow-up names the rest.
- The `RESPECTIVELY_ENDINGS` rise is mostly holder compounds (28 of 44 new texts in `intermediate/holder.md`, `thabemalazun`): `spellAlone` falls back to `spellHolder`, which takes the host from `to.senses`, whose `sense` members `respellerInventory` writes with the ending spelled (`spellCode`); a holder's host keeps its ending as its code (`seamHosts`, classify.ts), so under an ending trade `thabem` becomes `thabel`. Likely fix: a map of host sense forms as the inventory spells the member, its ending not respelled (an optional `hosts` on `Inventory`, read by `spellHolder` before `senses`). The other new texts: `say-reasons.md` 4, `want-and-decide.md` 4, `say-questions.md` 2, `stance-bars.md` 2, one each in `say-tense.md`, `notional.md`, `mirative.md`, `bars.md` (`zazozon thabemalazun zol guzemel`, gap noSpell shared:scale).
- `respellerInventory` also trades each `closed.*` set no code table row reads (only `closed.linker`) by the whole-word rule. Pinning every hook word as itself in `words` did not change the ending sets' counts, so it was dropped.
- `GlossIndex` has `tables` (the tables candidates are spelled for) and `inventory` (theirs, for a number word's marker, digits and number words, which no code table row trades). Its `forms` are codes, glossed under `codeTables(tables)`; `leafCandidates` spells each family's candidate with `spellBuilt(form, index.tables)`; `codeCandidates(text, index, named)` gives them in codes (the holder and lateral families use it). `fillAskGloss`, `restrictorGloss`, `sakeGloss`, `seamGloss` take a surface in codes; `writtenGloss(surface, tables)` glosses a word as written (a cite payload word, `nameLabel` in terms-literal.ts). `indexLineForms` reads its lines in codes. `listedCompoundForm` and `spelledOverlayCode` are deleted.
- Kept spelled with a comment naming why: a span's front (`gloss-assemble.ts`), a number word's marker, digits and number words (the number families), a pronoun's resume stem (`indexPronounForms`).
- `spellBuilt` uses `respellWordAlone` (respell.ts): `spellParts`, else `spellHolder`, else `spellAnchor`; `respelledWords` calls the same `spellAlone`.
- Approach check: preflight, the work list is cases of one recipe: kept, this story is the general change itself.

## Decisions settled

- Overlay roles for the sense rule come from the code tables' overlay rows, passed to `respellerInventory`. Autonomous, code shape.
- A hook member goes to both the whole-word rule and the `hook` slot. Autonomous, code shape.
- The index holds codes and spells at `leafCandidates`, not at index build, so the families that build round other leaves' forms (holder, lateral) read codes. Autonomous, code shape.
- D5 is measured against the fork commit's drill, since `drill-baseline.json` predates changes on `main` that moved three ending sets. Autonomous, measurement.
