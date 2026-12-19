# forms-words-spelled-once: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster built yet).

## Work map

- D1 (inventory from a `FormInventory`, its test): C1, open.
- D2 (glosser's index and realizer builders in codes, one respell step; sites listed here): C2 (glosser), C3 (realizer), open.
- D3 (no `spellCode` / `spellFront` for a part of a built word in `src/parse/`, `src/realize/`): C2, C3, open.
- D4 (letter readers read the coded form: `gloss-leaf-holder.ts` in C2, `frames-stance.ts` in C3): C2, C3, open.
- D5 (`forms -- --drill --compare` no set worse than `drill-baseline.json`): C4, open.
- D6 (`src/parse/word.test.ts` passes unchanged): C4, open.
- D7 (`engine-diff -- --diff` zero): C4, open.
- D8 (`verify -- --changed` passes): C4, open.
- D9 (`grammar-tables.md#forms-drill`, `realizer.md` say where a built word is spelled): C5, open.

- C1 (D1): landable (new functions and their test; nothing calls them yet).
- C2 (D2, D3, D4): landable when the traded-table tests pass with the realizer's lookups still taking spelled surfaces (kept in their old form until C3 moves the callers).
- C3 (D2, D3, D4): landable.
- C4 (D5, D6, D7, D8): landable (checks; fixes go into the file of the cluster that needs them).
- C5 (D9): landable.

Forecast: C1 ~42k, C2 ~70k, C3 ~70k (call-site ranges), C4 ~30k, C5 ~15k, plus this map: 2 phases (C1 and C2 in phase 1; C3, C4, C5 in phase 2). Matches `size` 2, so no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1). New `src/forms/code-respell.ts` (browser-safe): the respeller `Inventory` derived from a `FormInventory` by `CODE_TABLE`'s parts, cached per inventory; the code tables of a `ClassifyTables` (same lexicon, default inventory, overlay rows with their sense forms read back to codes); and the one step that respells a word built in codes under the tables' inventory (identity when the inventory is the default). Test `src/forms/code-respell.test.ts`: per code-table part, a traded inventory, a word built in codes respelled. Reads `src/forms/respell.ts:1-130`, `src/parse/code-table.ts`, `src/forms/map.ts:218-258`, `src/forms/drill-sets.ts:333-346`, `src/parse/classify.ts:70-90`, `src/parse/classify.ts:424-497`, `src/parse/word-codes.ts`. Check that the respeller's imports (`src/find/rewrite.ts`, `src/forms/parts.ts`) use no Node API ([browser entries](../../meta/code-layout.md#browser-entries)).
2. **C2** (D2, D3, D4). The glosser: `src/parse/gloss-inverse.ts` (index built and glossed under the code tables, forms held as codes), `src/parse/gloss-leaf.ts` (`leafCandidates` respells each candidate once; the families call a code-form variant), the leaf families `src/parse/gloss-leaf-ability.ts`, `gloss-leaf-digitless.ts`, `gloss-leaf-fraction.ts`, `gloss-leaf-greeting-special.ts`, `gloss-leaf-greeting.ts`, `gloss-leaf-holder.ts`, `gloss-leaf-lateral.ts`, `gloss-leaf-name.ts`, `gloss-leaf-number-label.ts`, `gloss-leaf-resume.ts`, `gloss-leaf-sake.ts`, `gloss-leaf-scale.ts`, `gloss-leaf-tag.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-assemble.ts`, and their tests.
3. **C3** (D2, D3, D4). The realizer builders: `src/realize/acts.ts`, `body-stand-in.ts`, `frames-ability.ts`, `frames-sake.ts`, `frames-say.ts`, `frames-stance.ts`, `lists.ts`, `terms-blank.ts`, `terms-special.ts`, `terms-stand-in.ts`, `terms.ts`, `words.ts`, and `src/realize/role-letters.test.ts`, `src/realize/meaning.test.ts`.
4. **C4** (D5 to D8 by id: D5, D6, D7, D8). `npm run forms -- --drill --compare`, `npm test -- src/parse/word.test.ts`, `npm run engine-diff -- --diff`, `npm run verify -- --changed`.
5. **C5** (D9). `docs/meta/grammar-tables.md#forms-drill` (lines 217-230), `docs/meta/realizer.md`.

## Open files

none.

## Facts

- Readers, not builders, keep their `spellCode` / `spellFront` (outside D3): `src/parse/morph-gloss.ts:551` (a hooked join's hook label), `src/parse/resolve.ts:230-234` (`wholeStem` cuts a spelled word), `src/parse/slot-match.ts:60` (a slot compares a spelled part). `src/english-helper/analyze.ts` has its own `spellRole` and is outside `src/parse/` and `src/realize/`.
- Glosses do not depend on the inventory: labels are read by job (`hookedJoinHookLabel`, `src/parse/morph-gloss-labels.ts:113`), so an index glossed under the code tables gives the glosses the traded tables give.
- Overlay rows under traded tables keep `pos` as the role letter's code and spell `senseForm` as the inventory does (`movedOverlayRows`, `src/forms/drill.ts:292`); `readCode(overlaySetOf(kind), senseForm, inventory)` reads the code back.
- Approach check: preflight, the work list is cases of one recipe (a part spelled at each builder): kept, this story is the general change itself.

## Decisions settled

none yet.
