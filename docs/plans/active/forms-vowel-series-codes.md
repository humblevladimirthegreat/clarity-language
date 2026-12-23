# Handoff: forms-vowel-series-codes

**Status:** IN PROGRESS, 2026-12-22, phase 1, preflight (the map; no code changed yet)

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`form.vowelSeries` has a code table row, is in `src/grammar/sets.generated.ts`, and the drill trades it): C3, open.
- D2a (the word tree's seam vowels are typed as `form.vowelSeries` jobs, and no parser code compares one with a letter): C1, open.
- D2b (no reader, solver, realizer or round-trip code compares one with a letter, in a reading's values or an atom): C2, open.
- D3a (the rows' slots and the construction ids name a seam vowel by job, and their witnesses read as before): C1, open.
- D3b (the solver's program rows and the `say.clash.*` ids name it by job): C2, open.
- D4 (the follow-up of 2026-12-22 is deleted): C4, open.
- D5 (`npm run forms -- --drill form.vowelSeries` reports the set row-driven): C3, open.
- D6 (`npm run forms -- --drill --compare` passes, the baseline changed only by the new set's line): C4, open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C4, open; also run after C1 and after C2.

Clusters:

- C1 (D2a, D3a): landable. The parser flips to jobs; the reader still takes text, by `memberText` where it copies a word's vowel into a reading's values.
- C2 (D2b, D3b): landable. A reading's values and the solver's atoms hold the job.
- C3 (D1, D5): landable.
- C4 (D4, D6, D7): landable.

Forecast: 3 phases, as the story's size says: C1 (over 100k with its tests), C2 (about as large), then C3 with C4.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the parser by job** (D2a, D3a). Types: `src/parse/types.ts` (`PointerVowel`, `ReachVowel`, `SayAnswer`, `TagVowel`, `locus`). Word grammar: `src/grammar/shape-rows.ts` (`tagWord.1`, `sayWord.1`, `RolePointer.1`, `SeamVowel.1`, `ValueCompound.1`, `AbilityCompound.1`), `src/forms/word-shape-rules.ts`, `src/forms/word.peggy` (generated), `src/forms/parts.ts`, `src/forms/word-codes.ts` (`tailRoot`), a new `src/forms/vowel-parts.ts`. Parser: `resolve-pointers.ts`, `resolve.ts`, `construction-trace.ts`, `morph-gloss-tables.ts`, `morph-gloss-labels.ts`, `morph-gloss.ts`, `gloss-leaf-sake.ts`, `gloss-leaf-ability.ts`, `gloss-leaf-greeting.ts`, `gloss-leaf-greeting-special.ts`, `classify.ts`, `inspect.ts`, `mark-context.ts`, `slot-match.ts`, `enforce-structure.ts`, `enforce-word.ts` (all `src/parse/`). Rows: `src/grammar/render.ts`, `check.ts`, `pronouns/pointers.ts`, `roles/core.ts`, `roles/parts.ts`, `predication/reach.ts`, `sakes/core.ts`, `sakes/stances.ts`, `feelings/core.ts`, `agent-rulings.tsv`, `fixtures/expand-rows.jsonl`, and the generated blocks of the pages that cite them. Readers of the word tree outside the engines: `src/find/query.ts`, `src/find/rewrite.ts`, `src/game/host.ts`, `src/flashcards-letters.ts`, `src/round-trip/fields.ts`, and the copies in `src/interpret/read-context.ts` and `read-terms.ts`. Tests beside each.
2. **C2, the reader, the solver and the realizer by job** (D2b, D3b). `src/interpret/`: `read-context.ts`, `read-terms.ts`, `read.ts`, `labels.ts`, `equal.ts`, `match.ts`, `normalize.ts`, `solve.ts`, `solve-say.ts`, `actions.ts`, `translate.ts`, `translate-body.ts`, `translate-helpers.ts`, `translate-say.ts`, `translate-sake.ts`, `translate-ability.ts`, `translate-bid.ts`, the `fixtures/*.lp` that hold `say(`, `able(` or `sake(`. `src/realize/`: `built.ts`, `words.ts`, `acts.ts`, `terms.ts`, `terms-pronoun.ts`, `tags.ts`, `frames-sake.ts`, `frames-ability.ts`. Rows: `src/grammar/every-program.ts`, `intention/ability.ts`, `sakes/core.ts`, `sakes/stances.ts` (their program text). `docs/meta/solver.md` (rows 5 to 9).
3. **C3, the set in the code table and the drill** (D1, D5). `src/forms/code-table.ts`, `word-codes.ts`, `code-respell.ts`, `respell.ts` (`slotSpelledAs`), `drill-sets.ts`, `drill.ts`, `inventory.ts` (`movedFormInventory`), `boundary.test.ts`, `src/parse/slot-match.ts` (`SET_PARTS`), `scripts/grammar-sets.ts`, a committed-trade test beside `src/forms/series-trade.test.ts`.
4. **C4, the docs and the full checks** (D4, D6, D7). `docs/meta/grammar-tables.md` (the code table, the drill), `docs/backlog/follow-ups.md`, `src/forms/drill-baseline.json`.

## Open files

none yet.

## Facts

- The jobs of `form.vowelSeries`: `open` a, `front` e, `back` o, `close` u, `openBack` ao, `openFront` ae, `backFront` oe, `closeOpen` ua, `closeFront` ue, `closeBack` uo. A two-vowel job names its vowels in written order.
- `formatReadings` (`src/interpret/cli.ts`) prints no seam vowel value, so values that move from text to jobs leave `engine-diff` at zero.
- The role letters already trade two slots by one map: `slotSpelledAs` (`src/forms/respell.ts`) sends `part` to `pos`. The seam vowels' slots (`stance`, `reach`, `pointer`, `locus`, `answer`, `tag`) can share one map the same way.
- `form.*` tables are not in `sets.generated.ts` today (`collectSets`, `scripts/grammar-sets.ts`): the role letters are traded through the `parser.*` sets that name them.
- `measureOne` (`src/forms/drill-sets.ts`) would place `form.vowelSeries` in the `series` slot, which holds the same ten spellings, so its slot must come from its code table row.
- The four single vowels name `form.letter` members by `same`, and the roots are spelled with those letters.

## Decisions settled

- **A trade of the vowel series moves the series' own spellings, not `form.letter`'s.** Autonomous, code shape. Following `same` to `form.letter` would respell every root, and no drill trades roots.
- **The pointer, ability and say-answer vowels name `form.vowelSeries` jobs in the shape rows, not `form.letter` ones.** Autonomous, code shape. The story types those fields as the series' jobs, and `src/grammar/knowing/say.ts` already names a say word's answer so.
- **The generated sets take `form.vowelSeries` alone of the `form.*` tables.** Autonomous, code shape. D6 lets the baseline gain only its line, and the role letters are traded already.
- **The solver's atoms hold the vowel's job.** Autonomous, following `grammar-tables.md#code-table`, which says the atoms name a set's job.
