# Handoff: forms-vowel-series-codes

**Status:** IN PROGRESS, 2026-12-22, phase 3 done (C5: the reader, the solver's bids and the realizer)

**Landable cut:** C5: D2a, D2b1, D2b2, D3a and D3b hold through it.

## Work map

- D1 (`form.vowelSeries` has a code table row, is in `src/grammar/sets.generated.ts`, and the drill trades it): C3, open.
- D2a (the word tree's seam vowels are typed as `form.vowelSeries` jobs, and no parser code compares one with a letter): C1, holds.
- D2b1 (the solver's atoms hold the vowel's job, and no solver code compares one with a letter): C2, holds.
- D2b2 (no reader, realizer or round-trip code compares a seam vowel in a reading's values with a letter): C5, holds.
- D3a (the rows' slots and the construction ids name a seam vowel by job, and their witnesses read as before): C1, holds.
- D3b (the solver's program rows and the `say.clash.*` ids name it by job): C2, holds.
- D4 (the follow-up of 2026-12-22 is deleted): C4, open.
- D5 (`npm run forms -- --drill form.vowelSeries` reports the set row-driven): C3, open.
- D6 (`npm run forms -- --drill --compare` passes, the baseline changed only by the new set's line): C4, open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C4, open; 0 differences after C2, C1 and C5; run it after C3 too.

Clusters:

- C1 (D2a, D3a): landable, committed.
- C2 (D2b1, D3b): landable, committed.
- C5 (D2b2): landable, committed.
- C3 (D1, D5): landable.
- C4 (D4, D6, D7): landable.

Forecast: phase 4 takes C3 and C4. C3 is about 162k by `outline --cluster` with its files whole, so read them by the anchors under **Clusters left**.

## Done items that hold

- D2a: phase 2, the type check (a letter compared with a seam vowel does not compile), the tests of `src/parse`, `src/find`, `src/forms` and `src/game`, and 0 differences in `engine-diff`.
- D2b1: phase 1, `src/interpret/translate*.test.ts`, `solve*.test.ts` and the golden programs.
- D2b2: phase 3, the tests of `src/interpret`, `src/realize`, `src/spec`, `src/agent` and `src/generic-ui`, the full `verify`, and 0 differences in `engine-diff`.
- D3a: phase 2, `grammar-rows -- --check --render --prose`, and `src/grammar/fixtures/expand-rows.jsonl`, whose changed rows differ only by a vowel becoming its job.
- D3b: phase 1, `src/grammar/every-program.test.ts` and `grammar-rows -- --check`.

## Closed files

- `src/forms/vowel-parts.ts`
- `src/forms/parts.ts`
- `src/forms/word-shape-rules.ts`
- `src/forms/word.peggy`
- `src/grammar/every-program.ts`
- `src/grammar/shape-rows.ts`
- `src/grammar/types.ts`
- `src/grammar/render.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/predication/reach.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/roles/parts.ts`
- `src/grammar/sakes/core.ts`
- `src/grammar/sakes/stances.ts`
- `src/grammar/feelings/core.ts`
- `src/parse/types.ts`
- `src/parse/classify.ts`
- `src/parse/construction-sets.ts`
- `src/parse/construction-trace.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/enforce-word.ts`
- `src/parse/gloss-built.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/gloss-labels.ts`
- `src/parse/gloss-leaf-ability.ts`
- `src/parse/gloss-leaf-greeting.ts`
- `src/parse/gloss-leaf-greeting-special.ts`
- `src/parse/gloss-leaf-resume.ts`
- `src/parse/gloss-leaf-sake.ts`
- `src/parse/gloss-leaf-tag.ts`
- `src/parse/inspect.ts`
- `src/parse/mark-context.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/resolve-pointers.ts`
- `src/find/query.ts`
- `src/find/rewrite.ts`
- `src/flashcards-letters.ts`
- `src/game/host.ts`
- `src/round-trip/fields.ts`
- `src/interpret/labels.ts`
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
- `src/interpret/actions.ts`
- `src/interpret/equal.ts`
- `src/interpret/in-force.ts`
- `src/interpret/match.ts`
- `src/interpret/read.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate-bid.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/view-told.ts`
- `src/realize/acts.ts`
- `src/realize/built.ts`
- `src/realize/frames-sake.ts`
- `src/realize/frames-say.ts`
- `src/realize/meaning.test.ts`
- `src/realize/tags.ts`
- `src/realize/terms.ts`
- `src/realize/terms-pronoun.ts`
- `src/realize/words.ts`
- `src/spec/check-frames.ts`
- `src/agent/permissions/question.ts`
- `src/agent/permissions/readback.ts`
- `src/grammar/compounds.ts`
- `docs/meta/realizer.md`

## Clusters left

1. **C3, the set in the code table and the drill** (D1, D5).
   - `src/forms/code-table.ts:95-123` (`CODE_TABLE`): the set's row. Its `part` is new, since a seam vowel stands in the slots `stance`, `reach`, `pointer`, `locus`, `answer` and `tag`, and none of them is `series`.
   - `src/forms/respell.ts:72` (`slotSpelledAs`): send those six slots to one shared map, as `part` goes to `pos`.
   - `src/forms/drill-sets.ts:76` (the slots) and `measureOne`, `src/forms/drill.ts`, `src/forms/code-respell.ts`, `src/forms/word-codes.ts:213` (`tailRoot`), `src/forms/inventory.ts` (`movedFormInventory`).
   - `src/forms/built.ts:60` (`vowelPart`): a `codePart` once the set has its row.
   - `src/parse/slot-match.ts:128` (`SET_PARTS`): it takes every code table row whose `slot` is not `false` on its own, so check what `codeJobReader` gives for the new `part`.
   - `scripts/grammar-sets.ts:250-270` (`collectSets`): line 261 keeps only the `parser.*` tables, so `form.vowelSeries` needs a way in. Then `npm run grammar-sets -- --write`.
   - `src/forms/boundary.test.ts`, and a committed-trade test beside `src/forms/series-trade.test.ts`.
   - Then `npm run forms -- --drill form.vowelSeries`, and fix each site it names that still reads a traded vowel by its old letter.
2. **C4, the docs and the full checks** (D4, D6, D7). `docs/meta/grammar-tables.md` (the code table, the drill), `docs/backlog/follow-ups.md` (delete the item of phase 3 of `forms-opaque-codes`, and turn round the one from `fragment-tags-same-form-pass`, leaf R7: the word grammar now reads a pointer's, an ability word's and a say answer's vowel from `form.vowelSeries`, so the stage pages' `form.letter.*` tags on them are the ones to correct), `src/forms/drill-baseline.json`.

## Open files

- `src/forms/built.ts`: line 60, `vowelPart` becomes a `codePart` in C3; nothing else is left there.
- `src/forms/word-codes.ts`: `tailRoot` takes jobs; C3 has its own edits there.
- `src/parse/slot-match.ts`: its vowel slots compare jobs; C3 adds the set to `SET_PARTS`.
- `scripts/grammar-sets.ts`: `VOWEL` is in `JOB_CONSTANTS`; C3 adds `form.vowelSeries` to `collectSets`.
- `docs/meta/grammar-tables.md`: the shape values paragraph is done; C4 edits the code table and the drill sections.

## Facts

- The jobs of `form.vowelSeries`: `open` a, `front` e, `back` o, `close` u, `openBack` ao, `openFront` ae, `backFront` oe, `closeOpen` ua, `closeFront` ue, `closeBack` uo. A two-vowel job names its vowels in written order.
- `VOWEL` (`src/grammar/jobs.generated.ts`) holds the ten jobs: compare with `VOWEL.close`, never `"u"`.
- `src/forms/vowel-parts.ts` exports `VowelJob`, `SingleVowelJob` (the four), `VOWEL_PARTS` (each job's vowels in written order), `hasVowel(vowel, part)`, `isSingleVowel(vowel | undefined)` (a type guard) and `vowelOfParts(parts)` (a tag's vowels to their series member).
- `src/forms/built.ts` exports `vowelPart(slot, vowel)`, the one place a builder spells a seam vowel; it is a `part` of `memberText` today, so C3 can make it a `codePart` there once the set has its code table row.
- `src/parse/morph-gloss-tables.ts`: `ABILITY_STANCE`, `SAY_ANSWER`, `SAKE_STANCE`, `SAKE_GRAIN`, `GREETING_STANCE`, `POINTER_VOWEL` and `TAG_NAME` (a tag's letter name) are keyed by `SingleVowelJob`, `REACH_VOWEL` and `EMOTION_URGE` by `VowelJob`; `jobsByLabel(table)` reads one backward as a `Map`. The realizer reads these same tables; it has no copies of its own.
- `src/find/query.ts` exports `vowelLetters(vowel)` and `answerValue(word)`: `find` and the round trip's fields (`src/round-trip/fields.ts`) show the vowels as letters, from the word tree.
- A reading's `values` hold the job under `stanceVowel`, `reach`, `answer`, `locus`, `pointer` and `tag` (a stacked tag's is the stack's, `openBack` for A+O). A hinge's MAY frame also uses `reach`, for `link` and `expectation`, which are no vowels.
- `seamVowelOf(frame, key)` (`src/interpret/translate-helpers.ts`) gives a frame's vowel job, or undefined. `viewVowelText(value)` (`src/realize/words.ts`) gives its letters for a gap's text.
- The bid's scale is the `token.greeting` row's `reads.values.scale`, `open>back>front>close`, and the solver's atoms are `bid(Who,open,4)` and `limit(front)`.
- `plainWords` (`src/interpret/match.ts:160`) cuts an ability vowel out of a word's `raw` by the vowel's `memberText`. That is the one place in C5 that still matches a vowel's text against a written word, so look there first if a trade changes a match on `guzemexal`.
- The realizer's import allowlist (`src/realize/meaning.test.ts:155-185`) names `VOWEL`, `VOWEL_PARTS`, `vowelPart` and the glosser's vowel tables.
- In the shape rows, `{ job: "<part>" }` gives a set part's job, `{ text }` its letters, and `{ vowels: "<part>" }` the jobs of the vowels a series member is made of (`tagWord.1`); `{ letters }` is no value any more. `HookPrefixVowels.1` still gives text, since a hook's vowels are `forms-composed-members`'s.
- The construction ids are `sake.stance.<job>`, `sake.ending.<job>.<ending>`, `role.scope.<job>`, `scope.vowel.<job>`, `pointer.vowel.<job>` and `pointer.scope.close`; `parser.SAKE_FEATURE_CONSTRUCTIONS` lists them as `stance.<job>` and `ending.<job>.<ending>`.
- A row's `spell` positions (`pointers.ts:21`) stay letters, as the role letters beside them do: they are the written template.
- `equal.ts:277` compares a range's `series`, not a seam vowel: it stays for `forms-composed-members`.
- A letter test on a reading's value, a split atom's argument or a label table's key passes the type check, since the values are strings. Find them with `grep -nE '(=== |!== |\[|has\(|includes\()"(a|e|o|u|ae|ao|oe|ua|ue|uo)"'`, and the tables with `grep -nE '\b(a|e|o|u|ae|ao|oe|ua|ue|uo): "'`. `Object.keys` of a table turned into a `Map` passes it too, and gave an empty label pattern in C1.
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
- **A row's text on a page, the inspector and `find` show a seam vowel as its letter.** Autonomous, code shape. The role letters and endings are shown that way (`render.ts`), and only what the engines compare is a job.
