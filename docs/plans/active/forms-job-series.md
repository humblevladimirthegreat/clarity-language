**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

The series and series-ending sets read by job, in two stages as `forms-fixed-codes` did for the endings: stage A names every series a word's `family.series` holds through the lookups of `src/parse/series-jobs.ts`, whose values are still the letters, so it changes nothing; the flip (C6) then makes the values jobs, types the field, and respells the ids, keys, rows and atoms that hold a series letter.

## Work map

- D1 (no engine code, row, reader or data file reads a series member by its letters; typed field; a trade moves no reading): C1, C2, C3, C4 (stage A), C6 (the flip), C7 (test expectations), C10 (docs). Open.
- D2 (a test commits a trade of two members of each set in memory and holds the readings): C8. Open.
- D3 (messages, morph glosses and cues spell a member with the tree's spelling): C6 (the spelling sites), C9 (messages, glosses, cues). Open.
- D4 (`engine-diff -- --diff` reports no reading changed on the untraded tree): C6, checked at C7 and at the close. Open.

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

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the lookups** (owner). `src/parse/series-jobs.ts` (new), `src/parse/series-jobs.test.ts` (new), and `src/realize/meaning.test.ts` (`REALIZE_IMPORTS` gains the module, decision 4). Stage A values (the letters).
2. **C2, `src/parse` stage A** (leaf): `src/parse/ast-walk.ts`, `carry.ts`, `classify.ts`, `construction-trace.ts`, `enforce-structure.ts`, `enforce-word.ts`, `enforce.ts`, `hook-jobs.ts`, `linkers.ts`, `mark-context.ts`, `morph-gloss-labels.ts`, `resolve-pointers.ts`, `resolve.ts`, `scope.ts`, `sentence-build.ts`, `verbless.ts`, `construction-sets.ts` (the letter-keyed records `POLAR_GROUP`, `RESTRICTOR_GROUP`, `RESTRICTOR_BLANK_GROUP`). About 70 sites, ~76k by `outline --cluster` on ±8-line ranges.
3. **C3, `src/interpret` stage A** (leaf): `actions.ts`, `equal.ts`, `host.ts`, `kinds.ts`, `match.ts`, `normalize.ts`, `read-clauses.ts`, `read-context.ts`, `read-never.ts`, `read-reply.ts`, `read-terms.ts`, `read.ts`, `reply-clause.ts`, `self-answer.ts`, `solve-say.ts`, `solve.ts`, `standing.ts`, `steps.ts`, `translate-body.ts`, `translate-climate.ts`, `translate-conditions.ts`, `translate-helpers.ts`, `translate-links.ts`, `translate-sake.ts`, `translate-say.ts`, `translate.ts`, `value.ts`, `view-told.ts` (all under `src/interpret/`). About 80 sites, ~88k.
4. **C4, the other engines stage A** (leaf): `src/realize/acts.ts`, `claim.ts`, `frames-binder.ts`, `frames-stance.ts`, `lists.ts`, `replies.ts`, `terms.ts`; `src/spec/check-evidence.ts`, `check-frames.ts`; `src/game/host.ts`; `src/agent/permissions/question.ts`; `src/grammar/check.ts`, `render.ts`, `expand.ts`; `scripts/class-row.ts`; `src/round-trip/fields.ts`; and to check only (likely no series): `src/english-helper/analyze.ts`, `scripts/english-helper-wordnet.ts`, `scripts/lib/token-report-misses.ts`, `src/vowel-pitch.ts`. ~35k.
5. **C6, the flip** (owner). `src/parse/series-jobs.ts` values to jobs; `src/parse/types.ts` (`family.series: Series` on `joinMarker`, about line 142); the word grammar's series parts (`src/grammar/shape-rows.ts` 229-269, `"family.series": { code: "series" }` to a job as `ending: { job: "ending" }` does, and the generator that reads it, then the generated `src/parse/word.peggy`); `src/parse/classify.ts` (the restrictor and act codes at about 110-135 and 800-830, `joinFenceGloss` 179, the series sets 156-220); `src/parse/slot-match.ts` (79-86, 194-229); `src/parse/word-codes.ts` (64-151, `actCodeJob`); `src/parse/series.ts` (`joinSeriesOf` keyed by job, the `formSet` series sets as sets of series jobs); `src/parse/construction-sets.ts` (ids from jobs, the records keyed by job); `src/parse/construction-trace.ts` (141-153 ids, 507, 535); `src/interpret/classes.ts` (the `joinSeries:` keys); every row's slot `root` of a series set and `sharedAfter.root` (by one script over `src/grammar/`); every id and class key holding a series letter (`join.<s>`, `force.<s>`, `standIn.<s>`, `standInBack.<s>`, `joinSeries:<s>`, by one script over `src`, `scripts`, `data/job-frequency.csv`, `data/design-search-backtest.json`, `src/round-trip/round-trip-ratchet.json`, `src/round-trip/variant-ratchet.json`, `src/game/quests.ts`, `src/spec/fixtures/lending.findings.md`); solver atoms and row `program` text that hold a series letter (`sa(ao, …)`, `values.series`); the parser messages and morph glosses that show a series, spelled by `seriesSpelling`. Then `grammar-sets`, `grammar-rows -- --render --write`, `page-readers --write`. Decision 3's commit and ledger line land here.
6. **C7, the test expectations** (owner, or leaves by folder once the flip compiles): about 53 letter sites in 18 test files, and the ids and keys in tests (`scripts/lib/class-row.test.ts`, `src/parse/scope.test.ts`, `src/interpret/read.test.ts`, `scripts/solve-rows.test.ts`, `scripts/lib/sweep.test.ts`, `src/interpret/read-audit.test.ts`, and the rest a grep of `joinSeries:|"(join|standIn|standInBack|force)\.[aeiou]` finds), the expand-rows golden (`UPDATE_GOLDEN=1`), solver goldens. Then `npm run engine-diff -- --diff` (D4).
7. **C8, the trade test** (D2): a new `src/forms/series-trade.test.ts` on the model of `src/forms/ending-trade.test.ts` (and `builtWordParser` in `src/parse/word-grammar.ts`): trades two members of `parser.JOIN_SERIES` (which `KIND_SERIES`, `RANK_SERIES` and `STAND_IN_CONSTRUCTIONS` follow by `same`, so a pair inside each, such as `ua`/`ue` for kinds, `o`/`uo` for ranks, `a`/`e` for stand-ins) and two of `parser.TIME_JOINS` (`al`/`ual`), and holds the doc examples using them read as untraded.
8. **C9, what a learner sees** (D3): parser messages in `src/parse/word.peggy` and the parser that name a series by letters, morph glosses (`src/parse/morph-gloss-labels.ts`, after C2), `data/claritish-flows.json` and `data/claritish-triggers.csv` (a grep found no series cell in the flows on 2026-12-21: confirm and note).
9. **C10, the docs** (D1): `docs/meta/grammar-tables.md#code-table` and the head comment of `src/parse/code-table.ts` say the series sets are read by job, with the lookups and the trade test.

## Open files

none.

## Facts

- Forecast: 3 phases. Phase 1: preflight, C1, C2 to C4 as three leaves. Phase 2: C6 and C7. Phase 3: C8 to C10, `engine-diff -- --diff`, the close (the story changes grammar rows). `forms-fixed-codes` (the same recipe for the endings, about 370 sites) forecast 5 and ran 3; this story has about 250 sites and keys. The size stays 2 (3 is not far from it by the trigger).
- The sets: `parser.JOIN_SERIES` (`src/grammar/forms/join-series.ts`, jobs `and`, `rank/more`, `in-order`, `not`, `everything-but`, `rank/less`, `or-exactly-one`, `and/or`, `equal-rank`, `anything-but`, spelled `a o ao u ua uo e ae oe ue`), and the sets whose members are `same:` it: `parser.JOIN_SERIES_CONSTRUCTIONS` (camelCase jobs `and rankMore inOrder not everythingBut rankLess orExactlyOne andOr equalRank anythingBut`), `parser.KIND_SERIES` (`everythingBut anythingBut`), `parser.RANK_SERIES` (`rankMore inOrder rankLess equalRank`), `parser.STAND_IN_CONSTRUCTIONS` (`that`=a, `to`=o, `whether`=e, `lest`=u), and also `parser.BAR_SERIES`, `parser.SCALE_SERIES`, `parser.BINDER_SERIES`, `parser.SEQUENCE_SERIES`, `parser.STACKED_R_EXEMPT_VOWELS`, `parser.JOIN_JOB_STANDALONE`, `form.forceVowel` (`and rankMore orExactlyOne not`). `parser.TIME_JOINS` (`src/grammar/forms/time-joins.ts`): `never`=al, `neverAsFarAsKnown`=am, `always`=ual, `usually`=uam, `sometimes`=ar, `anytime`=er, `someOtherTime`=ur, `preferredTime`=or; its ending part is read as a job already.
- The lookups (C1, `src/parse/series-jobs.ts`), modelled on `src/parse/ending-jobs.ts`: `SERIES_SET = "parser.JOIN_SERIES_CONSTRUCTIONS"`; `type SeriesJob = ParserJoinSeriesConstructionsJob`; `type Series` (stage A: `string`, the letters; the flip: `SeriesJob`); `SERIES: { readonly [J in SeriesJob]: Series }` (stage A `{ and: "a", rankMore: "o", … }`; the flip `{ and: "and", … }`); `isSeries(value)`; `seriesCode(series): string`, the default inventory's letters, for a code or key built from parts (stage A identity); `seriesOfCode(code): Series` (stage A identity, throws on a non-member); `seriesSpelling(series, inventory): string`, what a learner sees.
- Stage A rule for a leaf: every test, record key, set member or switch case that reads a value from a join word's `family.series` (any role letter: a `/y/` act word's vowels, a stand-in's, a hooked join's, a restrictor's) names it as `SERIES.<job>`; where such a value is used as letters (built into a code, a key, a gloss, a message), it is wrapped in `seriesCode(…)` or, for a learner, `seriesSpelling(…, inventory)`. A vowel read from anything else (a hook's vowels, a seam's, a tag's, a say word's answer, a pointer's or reach vowel, a sake stance) is another set's and stays. Id and class-key strings (`join.a`, `joinSeries:a`), grammar rows' `root` letters and solver atoms stay for the flip's scripts. A site whose set the leaf cannot tell is reported, not guessed.
- `forms-fixed-codes` built the same for `parser.WORD_ENDING_CONSTRUCTIONS`: `ENDING`, `endingCode`, `endingOfCode`, `endingSpelling` in `src/parse/ending-jobs.ts`; a word's `ending` is its job; the word grammar's `{ job: "ending" }` field.
- Approach check: the sets as cases of one recipe: kept, the user's decision 1 (b) of `forms-fixed-codes.md#open-decisions` builds jobs set by set in the epic's stories, and this story's sets are flipped by one change (one field, `family.series`), not case by case.

## Decisions settled

1. **Stage A, then the flip** (Autonomous, Code shape). The precedent of `forms-fixed-codes`: neutral leaves first, each checked green, then one flip whose compile errors list what is left.
2. **What a series holds after the flip** (Autonomous, Code shape, high). The job of `parser.JOIN_SERIES_CONSTRUCTIONS` (`rankMore`), typed `ParserJoinSeriesConstructionsJob`, as a word's ending holds the job of `parser.WORD_ENDING_CONSTRUCTIONS`: these camelCase jobs are the ones the other series sets name, while `parser.JOIN_SERIES`'s own jobs (`rank/more`) stay its morph gloss names.
3. **Ids and class keys that hold a series take a job** (Review later, high; its commit and ledger line land with C6). `join.<s>` and `joinSeries:<s>` (with their `:standalone`, `:kind` tails) take the `JOIN_SERIES_CONSTRUCTIONS` job, `force.<s>` the `form.forceVowel` job, `standIn.<s>` the `STAND_IN_CONSTRUCTIONS` job (`standIn.that`), and `standInBack.<s>` the series job, as decision `forms-fixed-codes-2` of the ledger did for the endings: the trace builds the ids from the word's series, which is then a job.
4. **The realizer may import the series lookups** (Blocking, Weaker checks, high; accepted, flagged). `src/parse/series-jobs.ts` joins `REALIZE_IMPORTS` in `src/realize/meaning.test.ts`, as `ending-jobs.ts` did (`forms-fixed-codes-1`): the realizer tests series in `frames-binder.ts`, `lists.ts` and `frames-stance.ts`, and a copy of the lookups under `src/realize` would state the set twice.
5. **Which vowels are this story's** (Autonomous, Following the grammar). Every value read from a join word's `family.series`, and the series part of a `parser.TIME_JOINS` code and of an act word's code; the vowels of hooks, seams, tags, say answers, pointers, reach and sake stances belong to `forms-job-closed-sets` and later stories.
