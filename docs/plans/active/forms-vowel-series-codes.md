# Handoff: forms-vowel-series-codes

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (the map, and C2: the solver's part)

**Landable cut:** C2: D3b holds through it.

## Work map

- D1 (`form.vowelSeries` has a code table row, is in `src/grammar/sets.generated.ts`, and the drill trades it): C3, open.
- D2a (the word tree's seam vowels are typed as `form.vowelSeries` jobs, and no parser code compares one with a letter): C1, open.
- D2b1 (the solver's atoms hold the vowel's job, and no solver code compares one with a letter): C2, holds.
- D2b2 (no reader, realizer or round-trip code compares a seam vowel in a reading's values with a letter): C5, open.
- D3a (the rows' slots and the construction ids name a seam vowel by job, and their witnesses read as before): C1, open.
- D3b (the solver's program rows and the `say.clash.*` ids name it by job): C2, holds.
- D4 (the follow-up of 2026-12-22 is deleted): C4, open.
- D5 (`npm run forms -- --drill form.vowelSeries` reports the set row-driven): C3, open.
- D6 (`npm run forms -- --drill --compare` passes, the baseline changed only by the new set's line): C4, open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C4, open; 0 differences after C2; run it after C1 and after C5 too.

Clusters:

- C1 (D2a, D3a): landable. The parser flips to jobs; the reader still takes text, by `memberText` where it copies a word's vowel into a reading's values.
- C2 (D2b1, D3b): landable, committed.
- C5 (D2b2): landable. A reading's values hold the job, not text.
- C3 (D1, D5): landable.
- C4 (D4, D6, D7): landable.

Forecast: 3 phases, as the story's size says: phase 2 takes C1 (over 100k with its tests, no seam inside it), phase 3 C5, C3 and C4.

## Done items that hold

- D2b1: phase 1, `src/interpret/translate*.test.ts`, `solve*.test.ts` and the golden programs, whose 1,874 changed lines differ only by a vowel becoming its job.
- D3b: phase 1, `src/grammar/every-program.test.ts` and `grammar-rows -- --check`.

## Closed files

- `src/forms/vowel-parts.ts`
- `src/grammar/every-program.ts`
- `src/grammar/intention/ability.ts`
- `src/interpret/solve.ts`
- `src/interpret/solve-say.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-ability.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate-types.ts`
- `src/spec/check-solve.ts`
- `docs/meta/solver.md`

## Clusters left

1. **C1, the parser by job** (D2a, D3a). Types: `src/parse/types.ts` (`PointerVowel`, `ReachVowel`, `SayAnswer`, `TagVowel`, `locus`). Word grammar: `src/grammar/shape-rows.ts` (`tagWord.1`, `sayWord.1`, `RolePointer.1`, `SeamVowel.1`, `ValueCompound.1`, `AbilityCompound.1`), `src/forms/word-shape-rules.ts`, `src/forms/word.peggy` (generated), `src/forms/parts.ts`, `src/forms/word-codes.ts` (`tailRoot`), a new `src/forms/vowel-parts.ts`. Parser: `resolve-pointers.ts`, `resolve.ts`, `construction-trace.ts`, `morph-gloss-tables.ts`, `morph-gloss-labels.ts`, `morph-gloss.ts`, `gloss-leaf-sake.ts`, `gloss-leaf-ability.ts`, `gloss-leaf-greeting.ts`, `gloss-leaf-greeting-special.ts`, `classify.ts`, `inspect.ts`, `mark-context.ts`, `slot-match.ts`, `enforce-structure.ts`, `enforce-word.ts` (all `src/parse/`). Rows: `src/grammar/render.ts`, `check.ts`, `pronouns/pointers.ts`, `roles/core.ts`, `roles/parts.ts`, `predication/reach.ts`, `sakes/core.ts`, `sakes/stances.ts`, `feelings/core.ts`, `agent-rulings.tsv`, `fixtures/expand-rows.jsonl`, and the generated blocks of the pages that cite them. Readers of the word tree outside the engines: `src/find/query.ts`, `src/find/rewrite.ts`, `src/game/host.ts`, `src/flashcards-letters.ts`, `src/round-trip/fields.ts`, and the copies in `src/interpret/read-context.ts` and `read-terms.ts`. Tests beside each.
2. **C5, the reader and the realizer by job** (D2b2). `src/interpret/`: the writers `read-context.ts` and `read-terms.ts`, then the letter tests: `actions.ts:147` (`isTag`), `equal.ts:247` and `:645`, `in-force.ts:57` (the opposed answers), `read-context.ts:301` (`STAKE_URGES`), `read.ts:958` (`DEPARTURE_VOWELS`), `steps.ts:191-192`, `view-told.ts:52`, `labels.ts:78-86`, `match.ts:166` and `:182`, `normalize.ts:137-211`, `translate-bid.ts:37-49`, and `translate-helpers.ts` (`seamVowelOf`). `src/spec/check-frames.ts:56`, `src/agent/permissions/question.ts:19`. `src/realize/`: `built.ts` (`ROLE_REACH`), `words.ts:153`, `acts.ts` (`TALK_LENGTH`), `terms.ts:533-554`, `terms-pronoun.ts:44-64` (`POINTER_VOWEL`), `tags.ts:18`, `frames-sake.ts:26-97`, `frames-ability.ts`. Tests beside each.
3. **C3, the set in the code table and the drill** (D1, D5). `src/forms/code-table.ts`, `word-codes.ts`, `code-respell.ts`, `respell.ts` (`slotSpelledAs`), `drill-sets.ts`, `drill.ts`, `inventory.ts` (`movedFormInventory`), `boundary.test.ts`, `src/parse/slot-match.ts` (`SET_PARTS`), `scripts/grammar-sets.ts`, a committed-trade test beside `src/forms/series-trade.test.ts`.
4. **C4, the docs and the full checks** (D4, D6, D7). `docs/meta/grammar-tables.md` (the code table, the drill), `docs/backlog/follow-ups.md` (delete the item of phase 3 of `forms-opaque-codes`, and turn round the one from `fragment-tags-same-form-pass`, leaf R7: once C1 lands, the word grammar reads a pointer's, an ability word's and a say answer's vowel from `form.vowelSeries`, so the stage pages' `form.letter.*` tags on them are the ones to correct), `src/forms/drill-baseline.json`.

## Open files

- `src/interpret/translate-helpers.ts`: `seamVowelOf` (after `str`) reads a value's text with `memberOfTextIn`; when C5 makes the values jobs, it takes the job with `isMemberJob`, and no caller changes.
- `scripts/grammar-sets.ts`: `VOWEL` is in `JOB_CONSTANTS`; C3 adds `form.vowelSeries` to `collectSets`.
- `src/grammar/sakes/core.ts`, `src/grammar/sakes/stances.ts`: their program text is by job; C1 renames the ids `sake.stance.*` and `sake.ending.*.*` and the slots.

## Facts

- The jobs of `form.vowelSeries`: `open` a, `front` e, `back` o, `close` u, `openBack` ao, `openFront` ae, `backFront` oe, `closeOpen` ua, `closeFront` ue, `closeBack` uo. A two-vowel job names its vowels in written order.
- `formatReadings` (`src/interpret/cli.ts`) prints no seam vowel value, so values that move from text to jobs leave `engine-diff` at zero.
- The role letters already trade two slots by one map: `slotSpelledAs` (`src/forms/respell.ts`) sends `part` to `pos`. The seam vowels' slots (`stance`, `reach`, `pointer`, `locus`, `answer`, `tag`) can share one map the same way.
- `form.*` tables are not in `sets.generated.ts` today (`collectSets`, `scripts/grammar-sets.ts`): the role letters are traded through the `parser.*` sets that name them.
- `measureOne` (`src/forms/drill-sets.ts`) would place `form.vowelSeries` in the `series` slot, which holds the same ten spellings, so its slot must come from its code table row.
- The four single vowels name `form.letter` members by `same`, and the roots are spelled with those letters.

- `VOWEL` (`src/grammar/jobs.generated.ts`) holds the ten jobs: compare with `VOWEL.close`, never `"u"`.
- `src/forms/vowel-parts.ts` exports `VowelJob`, `SingleVowelJob` (the four), `VOWEL_PARTS` (each job's vowels in written order, what a tag's `vowels` and a count of letters need) and `hasVowel(vowel, part)`.
- In the shape rows, a field `{ job: "<part>" }` gives a set part's job and `{ text }` its letters. `SeamVowel.1` gives text to `reach` and `stance` (`{ given }`), `tagWord.1` splits letters (`{ letters: "vowels" }`, `shapeLetters`), and `word-shape-rules.test.ts:53` tests that split.
- `construction-trace.ts` builds the ids from the vowel (`scope.vowel.${...}`), so they become job ids when the types flip, and the rows must flip in the same commit.
- A letter test on a split atom's argument or a label table's key passes the type check. Find them with `grep -nE '(=== |!== |\\[|has\\()"(a|e|o|u|ae|ao|oe|ua|ue|uo)"'`; four such tests in `solve.ts` showed only as a wrong clash.

## Decisions settled

- **A trade of the vowel series moves the series' own spellings, not `form.letter`'s.** Autonomous, code shape. Following `same` to `form.letter` would respell every root, and no drill trades roots.
- **The pointer, ability and say-answer vowels name `form.vowelSeries` jobs in the shape rows, not `form.letter` ones.** Autonomous, code shape. The story types those fields as the series' jobs, and `src/grammar/knowing/say.ts` already names a say word's answer so.
- **The generated sets take `form.vowelSeries` alone of the `form.*` tables.** Autonomous, code shape. D6 lets the baseline gain only its line, and the role letters are traded already.
- **The solver's atoms hold the vowel's job.** Autonomous, following `grammar-tables.md#code-table`, which says the atoms name a set's job.
