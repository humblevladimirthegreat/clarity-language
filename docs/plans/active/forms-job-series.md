**Status:** IN PROGRESS, 2026-12-21, phase 2 done (C6 the flip, C7 its tests); phase 3 starts at C8, the trade test.
**Landable cut:** C7: D1 holds but for its docs (C10) and D4 holds through it (phase 2's full `verify` PASS; `engine-diff -- --diff` differences all the series' representation, checked).

The series and series-ending sets read by job. Stage A (phase 1) routed every series test through the lookups of `src/parse/series-jobs.ts`; the flip (phase 2) made a join word's `family.series` and the reader's `values.series` hold the series job, typed, and respelled the ids, keys, rows and atoms that held a series letter. Left: the trade test, what a learner sees, the docs.

## Work map

- D1 (no engine code, row, reader or data file reads a series member by its letters; typed field; a trade moves no reading): C1 to C4 (stage A), C6 (the flip), C7 (tests) done; C10 (docs) open.
- D2 (a test commits a trade of two members of each set in memory and holds the readings): C8. Open.
- D3 (messages, morph glosses and cues spell a member with the tree's spelling): C6 spelled word cards, gloss messages, find fields and respell; C9 open.
- D4 (`engine-diff -- --diff` reports no reading changed on the untraded tree): C6, C7. Holds (see **Done items that hold**); recheck at the close.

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

- D4: phase 2's `engine-diff -- --diff` against 18fa2dcc reported parse 0, read 112, solve 21, realize 1 (a gap key); a researcher recomputed the 133 read and solve values whole (`recordUnder` with `withWholeValues`, scripts under `tmp/scratch/forms-job-series-d4/`), mapped each job back to its letters, and all 133 match the base record; the realize gap is `joinSeries:ua` → `joinSeries:everythingBut`. So no reading changed; the close reruns the diff and expects the same representational differences only.

## Closed files

- `src/realize/meaning.test.ts`
- `src/parse/series-jobs.test.ts`
- `src/parse/series-jobs.ts` (except a lookup C8 or C9 needs)
- `src/parse/types.ts`, `src/grammar/shape-rows.ts`, `src/parse/word.peggy`
- `src/parse/construction-sets.ts`, `src/parse/construction-sets.test.ts`, `src/parse/construction-trace.ts`
- `src/parse/slot-match.ts`, `src/grammar/expand.ts`, `src/grammar/check.ts`, `src/grammar/check-slots.ts`, `src/grammar/render.ts`
- `src/grammar/joins/arity.ts`, `src/grammar/joins/arity.test.ts`, `src/grammar/types.ts`
- `src/interpret/labels.ts`, `src/interpret/run.ts`, `src/interpret/match.ts`, `src/interpret/kinds.ts`, `src/interpret/equal.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-speech-acts.ts`, `src/interpret/translate.ts`
- `src/realize/words.ts`, `src/realize/terms-blank.ts`, `src/realize/terms-stand-in.ts`, `src/realize/body-stand-in.ts`, `src/realize/frames-binder.ts`, `src/realize/frames-stance.ts`, `src/realize/lists.ts`
- `src/find/query.ts`, `src/find/rewrite.ts`, `src/forms/parts.ts`, `src/tts/plan.ts`, `src/mind-map/build.ts`, `src/flashcards-letters.ts`, `src/highlight/annotate.ts`
- `scripts/cheat-sheet-blocks.ts`

## Clusters left

1. **C8, the trade test** (D2): a new `src/forms/series-trade.test.ts` on the model of `src/forms/ending-trade.test.ts` (and `builtWordParser` in `src/parse/word-grammar.ts`): trades two members of `parser.JOIN_SERIES` (the other series sets follow by `same`; pick a pair inside each: `ua`/`ue` for kinds, `o`/`uo` for ranks, `a`/`e` for stand-ins) and two of `parser.TIME_JOINS` (`al`/`ual`), and holds the doc examples using them read as untraded (readings, row keys, classification keys), each with its traded spelling's job. A trade that breaks a reading is a site still reading letters: fix it there and name it.
2. **C9, what a learner sees** (D3): parser messages in `src/parse/word.peggy` and the parser that name a series by letters; morph glosses; `data/claritish-flows.json` and `data/claritish-triggers.csv` (a grep found no series cell in the flows on 2026-12-21: confirm and note). Also: `src/realize/acts.ts` 58, 64 (its `noRule` details print the job, `yandl`, not the code: use `seriesCode`); `scripts/grammar-exceptions.ts` (the partner describer prints a stand-in partner's root as its job, `standIn root and`, in `docs/meta/grammar-exceptions.md`: spell it with `seriesSpelling`, then `npm run grammar-exceptions -- --write`); `scripts/highlight.ts` 35, 37 print an annotation's `series` (now its spelling, from `annotate.ts`: confirm).
3. **C10, the docs** (D1): `docs/meta/grammar-tables.md#code-table` and the head comment of `src/parse/code-table.ts` say the series sets are read by job, with the lookups, `memberKey` and the trade test.
4. **The close**: `npm run engine-diff -- --diff` (expect only the representational differences of **Done items that hold**), the story's style tail if C9 or C10 touched grammar prose (none expected), and the landing.

## Open files

- `src/interpret/labels.test.ts:78`: a binder fixture still has `series: "a"` (it passes, since the test does not reach the series); turn it into `"and"` with C8 or C9.

## Facts

- Forecast: 3 phases. Phase 3: C8 to C10 and the close. The size stays 2.
- The sets: `parser.JOIN_SERIES` (`src/grammar/forms/join-series.ts`, jobs `and`, `rank/more`, `in-order`, `not`, `everything-but`, `rank/less`, `or-exactly-one`, `and/or`, `equal-rank`, `anything-but`, spelled `a o ao u ua uo e ae oe ue`), and the sets whose members are `same:` it: `parser.JOIN_SERIES_CONSTRUCTIONS` (camelCase jobs `and rankMore inOrder not everythingBut rankLess orExactlyOne andOr equalRank anythingBut`), `parser.KIND_SERIES`, `parser.RANK_SERIES`, `parser.STAND_IN_CONSTRUCTIONS` (`that`=a, `to`=o, `whether`=e, `lest`=u), `parser.BAR_SERIES`, `parser.SCALE_SERIES`, `parser.BINDER_SERIES`, `parser.SEQUENCE_SERIES`, `parser.STACKED_R_EXEMPT_VOWELS`, `parser.JOIN_JOB_STANDALONE`, `form.forceVowel` (`and rankMore orExactlyOne not`). `parser.TIME_JOINS`: `never`=al, `neverAsFarAsKnown`=am, `always`=ual, `usually`=uam, `sometimes`=ar, `anytime`=er, `someOtherTime`=ur, `preferredTime`=or.
- `src/parse/series-jobs.ts` exports: `SERIES_SET`; `type SeriesJob`; `type Series = SeriesJob`; `SERIES` (`{ and: "and", … }`); `isSeries(value)`; `asSeries(value: string): Series` (throws on a non-series); `seriesJob(series: string): SeriesJob` (throws); `seriesCode(series)` (default inventory's letters); `seriesOfCode(code): Series`; `seriesSpelling(series, inventory)`; `jobsBySeries(table: FormTable): ReadonlyMap<Series, string>` (a series set's own jobs by series, through `same`).
- `family.series` (`{ kind: "joinMarker"; series: Series; hook?: string }`) and a join's `values.series` (list terms, force frames, stance lists, stand-in links, restrictor values) hold the job. A hook's `values.series` and a range's `range.hook` (`src/interpret/value.ts` `inRange`, `src/interpret/equal.ts` `isEvenRange`) hold hook vowels and stay letters (decision 5: hooks are `forms-job-closed-sets`'s).
- The word grammar reads the series part from `parser.JOIN_SERIES_CONSTRUCTIONS` (the stand-in rows with `jobs: ["and", "rankMore", "orExactlyOne", "not"]`) as `"family.series": { job: "series" }`.
- Ids and keys: `join.<job>`, `joinSeries.<job>` (`.standalone`), `joinSeries:<job>` (`:standalone`, `:kind`), `force.<job>` (= the `form.forceVowel` jobs), `standIn.<that|to|whether|lest>` (`standIn.whether.blank`), `standInBack.<job>`. `construction-trace.ts` builds them from the series; `STAND_IN_JOBS = jobsBySeries(STAND_IN_CONSTRUCTIONS_FORMS)` there.
- The id lists `JOIN_SERIES_CONSTRUCTIONS` and `STAND_IN_CONSTRUCTIONS` keep the tables' spellings (as `WORD_ENDING_CONSTRUCTIONS` does; the test maps them by job); `FORCE_CONSTRUCTIONS` lists the force jobs plus `soft`. `POLAR_GROUP`, `RESTRICTOR_GROUP`, `RESTRICTOR_BLANK_GROUP` are keyed by series job.
- Rows: a slot `root` on a series set (`parser.JOIN_SERIES`, `KIND_SERIES`, `RANK_SERIES`, `STAND_IN_CONSTRUCTIONS`, `FORCE_CONSTRUCTIONS`, `kind: "standIn"`), a setless join root, `roots` lists, `whenAct`, `sharedAfter.root` and the `memberEntries` of `join.series` and `standInBack` hold the series job. `memberKey(set, member)` (`src/grammar/expand.ts`) names a series member by its job in member row ids, idKeys and roots, and `check.ts`, `check-slots.ts` and `render.ts` compare by it; `{member}` in witness text stays the spelling. The arity grid's `series` is the job; `cheat-sheet-blocks` filters a page's `series=` param by `seriesCode` and spells the word with `seriesSpelling`.
- What a learner sees, spelled: word cards (`inspect.ts` `spellSeries`), gloss messages (`morph-gloss-labels.ts` `seriesShown`), find fields (`find/query.ts` `seriesLetters`, which also takes an older parser's letters for `--from`), respell (`forms/parts.ts`), fence hue (`highlight/annotate.ts`, `seriesSpelling`).
- The solver's `sa(V, …)` atom writes `seriesCode(t.named)` (`translate.ts`), so the program text is unchanged; a content clause's `named` holds the job.
- `src/realize/words.ts` `viewSeriesCode(value: string)`: a view's series value as code letters, throwing on a non-series.
- Approach check: the sets as cases of one recipe: kept, the user's decision 1 (b) of `forms-fixed-codes.md#open-decisions` builds jobs set by set in the epic's stories, and this story's sets were flipped by one change (one field), not case by case.

## Decisions settled

1. **Stage A, then the flip** (Autonomous, Code shape). The precedent of `forms-fixed-codes`.
2. **What a series holds after the flip** (Autonomous, Code shape, high). The job of `parser.JOIN_SERIES_CONSTRUCTIONS` (`rankMore`), typed `ParserJoinSeriesConstructionsJob`.
3. **Ids and class keys that hold a series take a job** (Review later, high; ledger `forms-job-series-2`, commit *forms-job-series: decide series ids and keys by job (agent, high)*).
4. **The realizer may import the series lookups** (Blocking, Weaker checks, high; accepted, flagged; ledger `forms-job-series-1`).
5. **Which vowels are this story's** (Autonomous, Following the grammar). Every value read from a join word's `family.series`, and the series part of a `parser.TIME_JOINS` code and of an act word's code; hooks (including a range's hook and the range vowels of `isEvenRange` and `inRange`), seams, tags, say answers, pointers, reach and sake stances belong to `forms-job-closed-sets` and later stories.
6. **Rows name a series member by its series job, whatever series set the slot names** (Autonomous, Code shape). One key per member (`and`, not `that` on a `parser.STAND_IN_CONSTRUCTIONS` slot), since the word's field holds that job and the slot matcher compares a root with it.
7. **The construction id lists keep the tables' spellings** (Autonomous, Code shape). `JOIN_SERIES_CONSTRUCTIONS` and `STAND_IN_CONSTRUCTIONS` are also form table names, whose members `grammar-sets` reads as spellings, as the ending list's precedent; the ids take the job.
