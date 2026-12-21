**Status:** IN PROGRESS, 2026-12-21, phase 1 done (C1 to C4, stage A); phase 2 starts at C6, the flip.
**Landable cut:** C4: no Done item holds yet (stage A is neutral: `engine-diff -- --diff` 0 differences, full `verify` PASS), but the branch through C4 merges with nothing half made.

The series and series-ending sets read by job, in two stages as `forms-fixed-codes` did for the endings. Stage A is done: every engine test of a join word's series names it through the lookups of `src/parse/series-jobs.ts`, whose values are still the letters, so nothing changed. The flip (C6) makes the values jobs, types the field, and respells the ids, keys, rows and atoms that hold a series letter; the compiler then shows what stage A missed.

## Work map

- D1 (no engine code, row, reader or data file reads a series member by its letters; typed field; a trade moves no reading): C1, C2, C3, C4 done (stage A); C6 (the flip), C7 (test expectations), C10 (docs) open.
- D2 (a test commits a trade of two members of each set in memory and holds the readings): C8. Open.
- D3 (messages, morph glosses and cues spell a member with the tree's spelling): C6 (the spelling sites), C9 (messages, glosses, cues). Open.
- D4 (`engine-diff -- --diff` reports no reading changed on the untraded tree): C6, checked at C7 and at the close. Open (0 differences through C4).

- C1 (D1): landable.
- C2 (D1): landable (stage A, neutral).
- C3 (D1): landable (stage A, neutral).
- C4 (D1): landable (stage A, neutral).
- C6 (D1, D3, D4): not landable (the flip without its test expectations, C7).
- C7 (D1, D4): landable (the flip with its tests).
- C8 (D2): landable.
- C9 (D3): landable.
- C10 (D1): landable.

## Done items that hold

none yet (D1's stage A holds through C4: phase 1's full `verify` PASS and `engine-diff -- --diff` 0 differences).

## Closed files

- `src/realize/meaning.test.ts`
- `src/parse/series-jobs.test.ts`

## Clusters left

1. **C6, the flip** (owner; size it with `outline --cluster` on the ranges below before starting, and start it in a fresh phase). In this order:
   - `src/parse/series-jobs.ts`: `type Series = SeriesJob`, `SERIES` values to their jobs (`{ and: "and", … }`); the functions need no other change (they go through `JOB_OF` and the inventory).
   - `src/parse/types.ts` about line 142: `{ kind: "joinMarker"; series: Series; hook?: string }`.
   - The word grammar: `src/grammar/shape-rows.ts` 229-269, each `"family.series": { code: "series" }` to a job field as `ending: { job: "ending" }` is (the series part's `set` is `parser.JOIN_SERIES` or `parser.STAND_IN_CONSTRUCTIONS`, whose jobs are not the `SERIES` jobs: the field must give the `parser.JOIN_SERIES_CONSTRUCTIONS` job, so the generator either maps through `same` or the part names `parser.JOIN_SERIES_CONSTRUCTIONS`); find how the generator writes `{ job: … }` (the `({"l":"concrete",…})[ending]` maps in `src/parse/word.peggy` 403-420), then `generate:word` (a `POST_MERGE_GENERATORS` step).
   - `src/parse/classify.ts`: the `seriesCode` / `seriesOfCode` sites at 116, 135, 183, 813, 815, 830 (restrictor and act codes, `joinFenceGloss`); `actCodeJob` (`src/parse/word-codes.ts` 150) takes letters, so its callers wrap (`src/realize/acts.ts` `actForm`, `actJob`).
   - `src/parse/slot-match.ts` 79-86 (`spelled("series", …)`, `seriesEnding` built as `family.series + endingCode(…)`: use `seriesCode`), 194-229 (a slot's `root` against `family.series`: rows' roots become jobs, so the test stays a plain compare).
   - `src/parse/word-codes.ts` 64-151.
   - `src/parse/series.ts`: `joinSeriesOf` (keyed by spelling; key it by series job, or have callers pass `seriesCode`), and the `formSet` series sets (`rankSeries`, `barSeries`, `scaleSeries`, `kindSeries`, `binderSeries`, `sequenceSeries`, `stackedRExemptVowels`, `timeJoins`): each caller that tests a series against one needs a set of series jobs (a `seriesSet(set)` built from the members' `same`), while a caller that tests letters keeps `formSet`.
   - `src/parse/construction-sets.ts`: the id lists take jobs (decision 3): `JOIN_SERIES_CONSTRUCTIONS` from the table's jobs, `STAND_IN_CONSTRUCTIONS` (`that to whether lest`), `FORCE_CONSTRUCTIONS` (`form.forceVowel` jobs plus `soft`); the regenerated `Parser…Member` types follow. `POLAR_GROUP`, `RESTRICTOR_GROUP`, `RESTRICTOR_BLANK_GROUP` are now `{ [SERIES.x]: … } satisfies (Partial<)Record<Series, …> as Record<JoinSeries, …>`: key them by `SeriesJob` with a full `Record<SeriesJob, …>` and update `src/parse/construction-sets.test.ts`, which holds letter keys.
   - `src/parse/construction-trace.ts` 141-153: `standIn.<STAND_IN job>` (map the series through the table's `same`), `standInBack.<series job>`, `force.<forceVowel job>`, `join.<series job>`; `polar.` by `Object.hasOwn(POLAR_GROUP, …)` (152).
   - Class keys built from a series (`joinSeries:<job>`): `src/interpret/classes.ts` (the literal keys, about 103-112), `src/interpret/read-context.ts:59`, `self-answer.ts:40`, `translate-body.ts:52`, `translate-conditions.ts:438` (also `join.${series}`), `src/realize/frames-binder.ts:87,90,201`, `src/realize/lists.ts:128,140`, `src/realize/frames-stance.ts:313`, `src/round-trip/fields.ts:269` (`tokens.has(value)` compares field values with key tokens).
   - One script respells every id and class-key string that holds a series letter (`join.<s>`, `force.<s>`, `standIn.<s>`, `standInBack.<s>`, `joinSeries:<s>` with its `:standalone` and `:kind` tails) over `src`, `scripts`, `data/job-frequency.csv`, `data/design-search-backtest.json`, `src/round-trip/round-trip-ratchet.json`, `src/round-trip/variant-ratchet.json`, `src/game/quests.ts`, `src/spec/fixtures/lending.findings.md`, tests included; committed alone. Decision 3's commit and ledger line go with it.
   - One script turns each grammar row's slot `root` of a series set (`set: "parser.JOIN_SERIES"`, `KIND_SERIES`, `RANK_SERIES`, `STAND_IN_CONSTRUCTIONS`, and the other series sets of **Facts**) and each `sharedAfter.root` into the series job; a `root` on a hook set (`src/grammar/hooks/discourse.ts` and the rest) stays. The readers of a row's series `root`: `src/grammar/check.ts` 246, 360, 394-402; `src/grammar/render.ts` 104, 325-331, 400 (render must spell a series root with `seriesSpelling` where a page shows it); `src/grammar/expand.ts` 86, 155-156, 250; `scripts/cheat-sheet-blocks.ts` 433, 438 (a word built as `c.series + ending`); `scripts/grammar-exceptions.ts` 118 (shown to a reader); `scripts/lib/grammar-rows-impact-cells.ts` 124.
   - Solver atoms and row `program` text that hold a series letter (`sa(ao, cl(T))` in `src/grammar/dependents/stand-in-vowels.ts`, `values.series`): an atom takes the job, as the ending flip's atoms did.
   - What a learner sees: `src/parse/inspect.ts` 304, 330, 423, 475, 477, 562 (word cards show `family.series`: `seriesSpelling`); `morph-gloss-labels.ts` 122 `seriesKey` (feeds 128, 187, 245, 275); gloss error messages print `${series}` (the job after the flip: spell them); `src/interpret/match.ts:747` and `src/realize/acts.ts:57` messages.
   - Then `npm run grammar-sets -- --write`, `grammar-rows -- --render --write`, `--confirm` for each section whose stamp changed only by the flip, `page-readers --write`, each committed alone.
2. **C7, the test expectations** (owner, or leaves by folder once the flip compiles): about 53 letter sites in 18 test files and the ids and keys in tests (the respell script of C6 takes the id and key strings); the expand-rows golden (`UPDATE_GOLDEN=1`), solver goldens; `src/parse/morph-gloss-labels.test.ts:42` expects a bad series `qq` to throw the gloss error. Then `npm run engine-diff -- --diff` (D4).
3. **C8, the trade test** (D2): a new `src/forms/series-trade.test.ts` on the model of `src/forms/ending-trade.test.ts` (and `builtWordParser` in `src/parse/word-grammar.ts`): trades two members of `parser.JOIN_SERIES` (which the other series sets follow by `same`, so pick a pair inside each: `ua`/`ue` for kinds, `o`/`uo` for ranks, `a`/`e` for stand-ins) and two of `parser.TIME_JOINS` (`al`/`ual`), and holds the doc examples using them read as untraded.
4. **C9, what a learner sees** (D3): parser messages in `src/parse/word.peggy` and the parser that name a series by letters, morph glosses, `data/claritish-flows.json` and `data/claritish-triggers.csv` (a grep found no series cell in the flows on 2026-12-21: confirm and note).
5. **C10, the docs** (D1): `docs/meta/grammar-tables.md#code-table` and the head comment of `src/parse/code-table.ts` say the series sets are read by job, with the lookups and the trade test.

## Open files

- `src/parse/series-jobs.ts`: the flip's two edits (C6, first bullet).
- `src/parse/construction-sets.ts`: the three group records' cast (C6).
- `src/interpret/value.ts` 248-260 (`inRange`): `range.hook` holds a range word's raw letters (ending stripped), compared with `oe`, `ao`, `ue`, `uo`, `ua`, so a series cut from letters, left as it was; C3 recommends that `numberRange` carry the hook word's `family.series` and ending in `Range` (medium). Settle in C6.

## Facts

- Forecast: 3 phases. Phase 2: C6 and C7. Phase 3: C8 to C10, `engine-diff -- --diff`, the close (the story changes grammar rows). The size stays 2 (3 is not far from it by the trigger).
- The sets: `parser.JOIN_SERIES` (`src/grammar/forms/join-series.ts`, jobs `and`, `rank/more`, `in-order`, `not`, `everything-but`, `rank/less`, `or-exactly-one`, `and/or`, `equal-rank`, `anything-but`, spelled `a o ao u ua uo e ae oe ue`), and the sets whose members are `same:` it: `parser.JOIN_SERIES_CONSTRUCTIONS` (camelCase jobs `and rankMore inOrder not everythingBut rankLess orExactlyOne andOr equalRank anythingBut`), `parser.KIND_SERIES` (`everythingBut anythingBut`), `parser.RANK_SERIES` (`rankMore inOrder rankLess equalRank`), `parser.STAND_IN_CONSTRUCTIONS` (`that`=a, `to`=o, `whether`=e, `lest`=u), `parser.BAR_SERIES`, `parser.SCALE_SERIES`, `parser.BINDER_SERIES`, `parser.SEQUENCE_SERIES`, `parser.STACKED_R_EXEMPT_VOWELS`, `parser.JOIN_JOB_STANDALONE`, `form.forceVowel` (`and rankMore orExactlyOne not`). `parser.TIME_JOINS` (`src/grammar/forms/time-joins.ts`): `never`=al, `neverAsFarAsKnown`=am, `always`=ual, `usually`=uam, `sometimes`=ar, `anytime`=er, `someOtherTime`=ur, `preferredTime`=or; its ending part is read as a job already.
- The lookups (`src/parse/series-jobs.ts`): `SERIES_SET = "parser.JOIN_SERIES_CONSTRUCTIONS"`; `type SeriesJob = ParserJoinSeriesConstructionsJob`; `type Series` (now `string`); `SERIES: { readonly [J in SeriesJob]: Series }` (now `{ and: "a", rankMore: "o", inOrder: "ao", not: "u", everythingBut: "ua", rankLess: "uo", orExactlyOne: "e", andOr: "ae", equalRank: "oe", anythingBut: "ue" }`); `isSeries(value)`; `seriesJob(series): SeriesJob` (throws on a non-series); `seriesCode(series): string` (the default inventory's letters); `seriesOfCode(code): Series` (throws on a non-member); `seriesSpelling(series, inventory): string`. `REALIZE_IMPORTS` allows `SERIES`, `seriesCode`, `isSeries` and the type `Series`.
- Names stage A added: `STAND_IN_SERIES` (exported from `src/parse/classify.ts`, the one-vowel series, used for each former `.length === 1`: `classify.ts` 210, `morph-gloss-labels.ts` 240, `tokens.ts` 495, 500); `STACKED_SERIES` (`src/parse/resolve.ts`, two vowels, 820); `UNSPECIFIED_MEMBER_SERIES` (`src/parse/scope.ts` 397); `joinSeriesCode(token)` (`src/parse/mark-context.ts`); `seriesKey` (`morph-gloss-labels.ts` 122); `ONE_VOWEL_SERIES` (`src/realize/frames-binder.ts`); `actForm` (`src/realize/acts.ts`); `enforce-structure.ts`'s `series()` returns `Series | undefined`; `RESUME_RESTRICTOR_SERIES` (`classify.ts`) holds `SERIES.*`.
- The `seriesCode` sites stage A wrapped, each to check at the flip: `src/parse/classify.ts` 116, 183, 813; `enforce-structure.ts` 103, 459; `mark-context.ts` 114; `resolve.ts` 299, 301; `scope.ts` 619, 631; `sentence-build.ts` 436; `src/realize/terms.ts` 385, `words.ts` 121, `body-stand-in.ts` 120, 127, `terms-blank.ts` 41, `terms-stand-in.ts` 36, `acts.ts` (`actForm`, `actJob`). `seriesOfCode`: `classify.ts` 135, 815, 830.
- Left as another set's in stage A (not this story's): pointer vowels (`src/parse/resolve-pointers.ts`), say answers and parts (`src/interpret/solve-say.ts`, `solve.ts` 133-155, `translate-body.ts:276`, `translate.ts:950`, `in-force.ts:57`, `src/spec/check-frames.ts:56`, `src/agent/permissions/question.ts:19`), stance vowels, reach vowels, sake stances (`translate-sake.ts`), urge loci (`STAKE_URGES`), bid vowels (`read.ts:968`), step letters, digitless exponents, ability vowels (`solve.ts` 163-164, `translate-ability.ts:25`), action tags, the reserved atom `"o"` (`translate-helpers.ts:18`), hook vowels (`hook-jobs.ts:142`). A hook's `values.series` (set by `src/interpret/read-context.ts:203` from the hook's form, read in `src/realize/terms.ts:468` `termHook`, `details.ts` 130, 213, `details-relation.ts` 51) holds hook vowels in the same field as a join's series: at the flip a hook's must stay letters or move to its own field, so check every reader of `values.series`.
- `src/english-helper/analyze.ts:357` `M_JOIN_VOWELS = new Set(["a"])` tests letters cut from a `joins.md` table cell, not a word's series: it stays letters.
- `src/parse/mark-context.ts` `isRankNounJoin` (about line 685) takes an `inventory` but reads `codeInventory()`: check whether it should read codes (it then needs no inventory) at the flip.
- Approach check: the sets as cases of one recipe: kept, the user's decision 1 (b) of `forms-fixed-codes.md#open-decisions` builds jobs set by set in the epic's stories, and this story's sets are flipped by one change (one field, `family.series`), not case by case.

## Decisions settled

1. **Stage A, then the flip** (Autonomous, Code shape). The precedent of `forms-fixed-codes`: neutral leaves first, each checked green, then one flip whose compile errors list what is left.
2. **What a series holds after the flip** (Autonomous, Code shape, high). The job of `parser.JOIN_SERIES_CONSTRUCTIONS` (`rankMore`), typed `ParserJoinSeriesConstructionsJob`, as a word's ending holds the job of `parser.WORD_ENDING_CONSTRUCTIONS`: these camelCase jobs are the ones the other series sets name, while `parser.JOIN_SERIES`'s own jobs (`rank/more`) stay its morph gloss names.
3. **Ids and class keys that hold a series take a job** (Review later, high; its commit and ledger line land with C6). `join.<s>` and `joinSeries:<s>` (with their `:standalone`, `:kind` tails) take the `JOIN_SERIES_CONSTRUCTIONS` job, `force.<s>` the `form.forceVowel` job, `standIn.<s>` the `STAND_IN_CONSTRUCTIONS` job (`standIn.that`), and `standInBack.<s>` the series job, as decision `forms-fixed-codes-2` of the ledger did for the endings: the trace builds the ids from the word's series, which is then a job.
4. **The realizer may import the series lookups** (Blocking, Weaker checks, high; accepted, flagged; ledger `forms-job-series-1`). `src/parse/series-jobs.ts` joins `REALIZE_IMPORTS` in `src/realize/meaning.test.ts`, as `ending-jobs.ts` did (`forms-fixed-codes-1`).
5. **Which vowels are this story's** (Autonomous, Following the grammar). Every value read from a join word's `family.series`, and the series part of a `parser.TIME_JOINS` code and of an act word's code; the vowels of hooks, seams, tags, say answers, pointers, reach and sake stances belong to `forms-job-closed-sets` and later stories.
6. **The group records keep their letter keys through stage A** (Autonomous, Code shape). `POLAR_GROUP`, `RESTRICTOR_GROUP` and `RESTRICTOR_BLANK_GROUP` use `SERIES.*` computed keys cast to `Record<JoinSeries, …>`, since `construction-sets.test.ts` holds letter keys; C6 keys them by `SeriesJob` with full records and updates the test.
