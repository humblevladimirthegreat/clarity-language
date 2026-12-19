# forms-words-spelled-once: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 done (C1).
**Landable cut:** C1: D1 holds through it.

## Work map

- D1 (inventory from a `FormInventory`, its test): C1, holds.
- D2 (glosser's index and realizer builders in codes, one respell step; sites listed here): C2 (glosser), C3 (realizer), open.
- D3 (no `spellCode` / `spellFront` for a part of a built word in `src/parse/`, `src/realize/`): C2, C3, open.
- D4 (letter readers read the coded form: `gloss-leaf-holder.ts` in C2, `frames-stance.ts` in C3): C2, C3, open.
- D5 (`forms -- --drill --compare` no set worse than `drill-baseline.json`): C4, open.
- D6 (`src/parse/word.test.ts` passes unchanged): C4, open.
- D7 (`engine-diff -- --diff` zero): C4, open.
- D8 (`verify -- --changed` passes): C4, open.
- D9 (`grammar-tables.md#forms-drill`, `realizer.md` say where a built word is spelled): C5, open.

- C1 (D1): landable (new functions and their test; nothing calls them yet).
- C2 (D2, D3, D4): not landable (the realizer reads the index's forms by spelled surface until C3 builds its surfaces in codes, so traded-table realizer tests fail between them); take C2 and C3 in one phase.
- C3 (D2, D3, D4): landable.
- C4 (D5, D6, D7, D8): landable (checks; fixes go into the file of the cluster that needs them).
- C5 (D9): landable.

## Done items that hold

- D1: phase 1, `src/forms/code-respell.test.ts` (one traded set per code table part, plus `spellBuilt` and `codeTables`).

## Closed files

- `src/forms/code-respell.ts`
- `src/forms/code-respell.test.ts`

## Clusters left

1. **C2** (D2, D3, D4). The glosser, ~70k: `src/parse/gloss-inverse.ts` (index built and glossed under `codeTables(tables)`, forms held as codes), `src/parse/gloss-leaf.ts` (`leafCandidates` respells each candidate once with `spellBuilt`; the families that call it inside, `gloss-leaf-holder.ts:27` and `gloss-leaf-lateral.ts:21`, call a code-form variant), the leaf families `src/parse/gloss-leaf-ability.ts`, `gloss-leaf-digitless.ts`, `gloss-leaf-fraction.ts`, `gloss-leaf-greeting-special.ts`, `gloss-leaf-greeting.ts`, `gloss-leaf-holder.ts`, `gloss-leaf-lateral.ts`, `gloss-leaf-name.ts`, `gloss-leaf-number-label.ts`, `gloss-leaf-resume.ts`, `gloss-leaf-sake.ts`, `gloss-leaf-scale.ts`, `gloss-leaf-tag.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-assemble.ts`, and their tests. The sites, by `grep -nE 'spellCode\(|spellFront\(|spellRole\(' src/parse/gloss*.ts`: `gloss-inverse.ts` 440-442 (`indexPronounForms`), 451-455 (`writtenSense`), 474-476 (`indexOverlayForms`), 491 (`indexSeriesForms`), 516-522 (`indexHookedJoinForms`), 538 (`indexSayForms`), 553-555 (`listedCompoundForm`), 566-569 (`indexRootForms`), 605, 653, 665 (`glossCollisions`, `builtFrontClashes`), and every leaf family's line the grep names.
2. **C3** (D2, D3, D4). The realizer builders, ~70k by call-site ranges: `src/realize/acts.ts` (32, 54, 69), `body-stand-in.ts` (24, 119, 126), `frames-ability.ts` (21), `frames-sake.ts` (93-95), `frames-say.ts` (33), `frames-stance.ts` (170, 185, and its `word.slice(2)` reader), `lists.ts` (119), `terms-blank.ts` (41-42), `terms-special.ts` (22), `terms-stand-in.ts` (18, 30), `terms.ts` (380, 507, 520-529), `words.ts` (53-57, 96, 102-107, 123-128), and the traded-table tests `src/realize/role-letters.test.ts`, `src/realize/meaning.test.ts`, `src/realize/act-and-denial.test.ts`.
3. **C4** (D5, D6, D7, D8). `npm run forms -- --drill --compare`, `npm test -- src/parse/word.test.ts`, `npm run engine-diff -- --diff`, `npm run verify -- --changed`.
4. **C5** (D9). `docs/meta/grammar-tables.md#forms-drill` (lines 217-230), `docs/meta/realizer.md`.

## Open files

none.

## Facts

- `src/forms/code-respell.ts` (browser-safe) exports:
  - `respellerInventory(inventory: FormInventory, overlays: Iterable<OverlayRow> = []): Inventory`: by each `CODE_TABLE` row without `same`, each member whose written form differs from its code: `word` to `words`; `hook` to `words` and `slots.hook`; `sense` to `senses` keyed `pos + code` for each role letter an overlay row of `overlays` puts it after (`gl` / `bl` as `g` / `b`); `rootEnding` to `senses` on every role letter; `seriesEnding` to `senses` on each `after` letter; `series`, `ending` to their slots, `roleLetter` to `slots.pos`. A `sense` / `rootEnding` member's written form is `spellCode(set, code, inventory)` (ending spelled). Two sets moving one code apart throw.
  - `codeTables(tables: ClassifyTables): ClassifyTables`: `tables` when `tables.inventory === defaultFormInventory()`, else the same published and compound rows under the default inventory, each overlay row's `senseForm` read back to its code; cached per tables object.
  - `spellBuilt(word: string, tables: ClassifyTables): string`: the word built in codes as `tables.inventory` spells it, by `respellWord(word, DEFAULT_INVENTORY, respellerInventory(tables.inventory, codeTables(tables).overlays.values()))`; identity when that inventory moves nothing; cached per tables; a word the default parser rejects comes back as it is.
- `GlossIndex` holds `inventory`, not the tables: `leafCandidates(text, index, named)` needs the tables (or a spell function) on the index to call `spellBuilt`; add the field in C2.
- The index's surface lookups `fillAskGloss`, `restrictorGloss`, `sakeGloss`, `seamGloss` (`gloss-inverse.ts:94-123`) gloss a surface with `glossOne` under the tables they are given; in C2 they keep spelled surfaces, and C3 turns them to code surfaces under `codeTables(tables)` with their callers. The realizer's readers of the index's forms by surface: `words.ts:102-107` (`formsOf`), `body-stand-in.ts:24`, `terms-stand-in.ts:18`, `acts.ts:32`.
- Number markers and digit syllables have no code table row (`code-table.ts:76-82`), so `respellerInventory` does not trade them; `parser.SPAN_ENDPOINT_KIND` is row-driven at 0 differing texts in `drill-baseline.json`. A number family (`gloss-numbers.ts`, `gloss-leaf-number-label.ts`, `gloss-leaf-digitless.ts`, `gloss-leaf-fraction.ts`, `gloss-leaf-scale.ts`) that builds its marker in codes needs a `marker` slot from `form.numberMarker` in `respellerInventory` (a closed file, reopened as an incident), or keeps spelling it by the inventory with a comment naming why.
- `respellWord`'s sense rule (`respell.ts:91-97`) keeps the role letter as written; a role-letter trade and a sense trade at once would leave the letter unspelled. The drill trades one set at a time.
- Readers, not builders, keep their `spellCode` / `spellFront` (outside D3): `src/parse/morph-gloss.ts:551` (a hooked join's hook label), `src/parse/resolve.ts:230-234` (`wholeStem` cuts a spelled word), `src/parse/slot-match.ts:60` (a slot compares a spelled part). `src/english-helper/analyze.ts` has its own `spellRole` and is outside `src/parse/` and `src/realize/`.
- Glosses do not depend on the inventory: labels are read by job (`hookedJoinHookLabel`, `src/parse/morph-gloss-labels.ts:113`), so an index glossed under the code tables gives the glosses the traded tables give.
- Overlay rows under traded tables keep `pos` as the role letter's code and spell `senseForm` as the inventory does (`movedOverlayRows`, `src/forms/drill.ts:292`).
- Approach check: preflight, the work list is cases of one recipe (a part spelled at each builder): kept, this story is the general change itself.

## Decisions settled

- Overlay roles for the sense rule come from the code tables' overlay rows, passed to `respellerInventory`, not from every role letter: a sense keyed on every letter would respell a content word whose root and ending spell an overlay's sense form. Autonomous, code shape.
- A hook member goes to both the whole-word rule and the `hook` slot, so a hook prefix (`gemx…`) is respelled as the builders spelled it through `spellCode(codeSets("hook"), …)`. Autonomous, code shape.
