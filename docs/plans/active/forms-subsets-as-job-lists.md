# Handoff: the subset form tables as lists of jobs

**Status:** IN PROGRESS, 2026-12-23, phase 1: mapped at preflight and parked on one decision, before any edit.
**Landable cut:** none (no cluster has started)

## Work map

Done items, in the order of the story's `## Definition of Done`:

- D1, each table under *Subsets* is a list of jobs or a filter, with no codes and no drill entry: C1 (D1a: join series, endings), C2 (D1b: hooks), C3 (D1c: evidential channels, linkers, act words, role letters). Open.
- D2, `grammar-sets` fails a table that is only another set's members under the same jobs, with a test: C4. Open.
- D3, `cutStartMembers` is gone: C3. Open.
- D4, `docs/meta/grammar-tables.md` states the list, the filter and when a member is `same`: C1 writes the statement, C4 brings the rest in line. Open.
- D5, `forms -- --drill --compare` passes and the baseline changes only as the story allows: C1, C2 and C3 each for their own sets, C4 in full. Open; decision 1 bears on it.
- D6, `engine-diff -- --diff` reports no reading changed: every cluster, checked last in C4. Open.

Clusters:

- C1 (D1a, D4, D5): landable. The list type and its readers, then the join series and the endings.
- C2 (D1b, D5): landable. The hooks, the first filters on a part.
- C3 (D1c, D3, D5): landable. The channels, the linkers, the act words and the role letters. Waits on decision 1.
- C4 (D2, D4, D5, D6): landable. The `grammar-sets` check, the meta page, the full drill and the engine diff.

A table that has not been converted keeps working beside the lists, so the tests pass after each cluster.

**Forecast:** 2 more phases: C1 and C2 (about 114k together with the resolver files), then C3 and C4 (about 116k with the drill files). With this one that is 3 against a size of 2, which is not far by the trigger, so no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

**C1** (D1a, D4, D5)

- `src/grammar/types.ts:1346-1372`: the type `JobList` beside `FormTable`.
- `src/grammar/forms/`: `bar-series.ts`, `binder-series.ts`, `kind-series.ts`, `rank-series.ts`, `scale-series.ts`, `sequence-series.ts`, `stacked-r-exempt-vowels.ts`, `force-vowel.ts`, `endings.ts`, `respectively-endings.ts`, each whole.
- `src/forms/tables.ts:1-121`: take the lists out of `FORM_TABLES`.
- `src/forms/set-jobs.ts:79-88`: `isMemberIn` and `membersIn`, which read a subset's codes today.
- `scripts/grammar-sets.ts:240-290`, `:333-415`: `collectSets`, `renderSets`, `renderJobs`; tests in `scripts/grammar-sets.test.ts`.
- `src/forms/code-table.ts:119-122`: the `KIND_SERIES` and `RANK_SERIES` rows go.
- `src/grammar/expand.ts:22-43`: `SERIES_SETS` and `KEYED_BY_JOB` are built from the code table, so a list must be keyed as its base set is.
- `src/parse/slot-match.ts:117-169`: `SET_PARTS`, `memberRootJob` and `readsSet` must read a list through its base set.
- `src/forms/drill-sets.ts:156`: `measureSets` skips lists. `scripts/forms.ts:319`: so does the list of sets to drill.
- `scripts/lib/design-search/form-space.ts:84-125`: `setsNamed` must give a list's base set, since `searchedSets` reads the inventory, which no longer holds the list.
- Readers of the series and endings: `src/mind-map/build.ts:95`, `src/parse/mark-context.ts:172` and `:696`, `src/parse/resolve.ts:250-252`, `src/parse/sentence-build.ts:443`, `src/parse/scope.ts:667-679`, `src/parse/enforce-structure.ts:80` and `:108`, `src/parse/gloss-built.ts:133`, `src/parse/gloss-leaf-ability.ts:36`, `src/parse/gloss-leaf-lateral.ts:26`, `src/parse/gloss-inverse.ts:798`, `:841` and `:909`, `src/parse/construction-sets.ts:46`, `src/forms/drill.ts:386-398` (`hostSet`, whose comment names `form.forceVowel`), `src/interpret/labels.ts:54-64` (comments).
- Fragment tags: `form.forceVowel.<job>`, `parser.RANK_SERIES.<job>` and `parser.ENDINGS.<job>` on grammar pages become the base set's member, by one script. The pages with a tag of any subset set are `advanced/special-values.md`, `beginner/questions.md`, `beginner/restrictors.md`, `cheat-sheets/numbers.md`, `cheat-sheets/talking.md`, `english.md`, `intermediate/comparative-arity.md`, `intermediate/polar-inventory.md`, `say-amounts.md` and `say-people-places.md`.
- Tests that use these sets as sample tables: `src/forms/retie.test.ts`, `src/forms/fragments.test.ts`, `src/forms/tag-fragments.test.ts`, `src/forms/form-tag.test.ts`, `src/forms/map.test.ts`, `src/forms/spelling.test.ts:80-89`, `src/forms/set-jobs.test.ts:73-75`, `src/grammar/check.test.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/slot-match.test.ts`, `scripts/lib/design-search/cost.test.ts:97-106`, `scripts/lib/design-search/program.test.ts:53-61`, `scripts/design-search.test.ts:33-40`, `scripts/lib/meta-docs-identifiers.test.ts`.
- `docs/meta/grammar-tables.md:176`: the list and the filter, beside the form tables.

**C2** (D1b, D5)

- `src/grammar/forms/`: `hook-form-constructions.ts`, `extra-noun-hooks.ts`, `point-back-hooks.ts`, `time-hooks.ts`, each whole.
- `src/forms/code-table.ts:114-116`; `src/forms/hook-members.ts:55-68` (`SAME_AS_EXTRA_NOUN`) and `:109-113` (`isTimeHook`); `src/forms/hook-compounds.ts:60-126`; `src/forms/word-blocks.ts:50-61`; `src/forms/retie-data.ts:35-36`; `src/parse/gloss-inverse.ts:735`; `src/english-helper/detectors.ts:241-245`; `src/forms/word-shape-fns.ts:132` (a reason that names the hook sets).
- `src/forms/word.peggy:177-206` and `src/generated/word-parser.js` are generated: `npm run grammar-sets -- --write`, then `npm run generate:word`.
- Tests: `src/forms/inventory.test.ts:58-70`, `src/forms/boundary.test.ts:92`, `src/forms/drill.test.ts`, `src/forms/retie-data.test.ts:112`, `src/forms/word-shape.test.ts:58`, `scripts/lib/whole-members.test.ts`.

**C3** (D1c, D3, D5)

- `src/grammar/forms/`: `live-channels.ts`, `memory-channels.ts`, `reported-channels.ts`, `clearing-linkers.ts`, `directive-acts.ts`, `join-by-pos.ts`, `stacked-join-r-pos.ts`, `word-plural-constructions.ts`, each whole.
- `src/forms/code-table.ts:104-106`; `src/parse/slot-match.ts:138-142`; `src/parse/linkers.ts:27` and `:69` (through `rootEndingJob`); `src/parse/enforce-structure.ts:800`; `src/parse/tokens.ts:445-446` (a comment; the export `JOIN_BY_POS` there is a token table of its own).
- `src/forms/drill-sets.ts:192-199`, `:248-282`: `cutStartMembers` goes. `:447-472`: `closedWordMoves`, by decision 1. `scripts/grammar-sets.ts:66-70`: `FORM_SETS`, by decision 1.
- Tests: `src/forms/drill.test.ts:29-35` and `:364-373`, `src/forms/inventory.test.ts:97-111`, `src/parse/role-letter-readers.test.ts`, `src/parse/slot-match.test.ts:159-168`, `src/parse/enforce-act.test.ts:27`, `scripts/lib/design-search/build.test.ts:27-30`, `scripts/lib/design-search/sweep.test.ts:35-36`, `scripts/lib/design-search/program.test.ts:74`.

**C4** (D2, D4, D5, D6)

- `scripts/grammar-sets.ts:240-277` and `scripts/grammar-sets.test.ts:140-187`: the new failure. It fails a table whose every member is `same`, with no `part`, under the job of the member it names, whether the members name one set or several. It must pass `parser.STAND_IN_CONSTRUCTIONS`, `JOIN_JOB_STANDALONE`, `HOOK_IN_CLAUSE`, `RANGE_MEMBER_CONSTRUCTIONS`, `LINKER_ENGLISH` and `form.numberEndingMark`.
- `docs/meta/grammar-tables.md:170-303`: the code table, the lookups, and what the drill trades and holds back.
- `src/forms/drill-baseline.json`: the full drill, its commit naming each set.

## Open files

None.

## Facts

- Rows name a subset as a slot's `set` (`parser.EXTRA_NOUN_HOOKS`, `parser.BAR_SERIES`, `parser.KIND_SERIES`, `parser.POINT_BACK_HOOKS`, `parser.TIME_HOOKS`, `parser.LIVE_CHANNELS`, `parser.MEMORY_CHANNELS`) or as `sharedAfter.series` (`parser.RANK_SERIES`, `SCALE_SERIES`, `KIND_SERIES`).
- `form.forceVowel` is in no `GRAMMAR_SETS` entry and has no baseline entry today. `parser.FORCE_CONSTRUCTIONS` reads its jobs and is `no-trade`.
- `CONSTRUCTION_ID_PREFIXES` (`src/parse/construction-sets.ts:92-108`) is keyed by the names `HOOK_FORM_CONSTRUCTIONS` and `WORD_PLURAL_CONSTRUCTIONS`, so the lists keep their names.
- The drill (`npm run forms -- --drill`) and the boundary test (`src/forms/boundary.test.ts`, its `SPELLED`) trade the role letters only through `parser.JOIN_BY_POS`, `STACKED_JOIN_R_POS` and `WORD_PLURAL_CONSTRUCTIONS`. Once those are lists neither trades them. `src/forms/role-trade.test.ts` trades `subject` and `object`, and `src/realize/role-trade.test.ts` `extraNoun` and `adjective`.
- `closedWordMoves` returns nothing for `form.roleLetter` itself (`set === ROLE_LETTERS`), so once the three are lists no set reaches its moves.
- Probed 2026-12-23 on a temporary edit, since undone: with that exclusion dropped, `form.roleLetter` drilled as a set of its own is row-driven, 8,343 texts with `x` held back and 8,369 with all ten letters traded, 0 differing.

## Decisions settled

- **How a row names a list** (autonomous, code shape). A list keeps its name in `src/grammar/sets.generated.ts`, its entry marked with its base set, so no row, `SetName` or witness changes. It leaves the inventory, the code table and the drill, and a reader that is given a list's name reads the base set and tests the job. Reason: the story changes how a list is stored, not what a row says.
- **The lists' order of work** (autonomous). By base set, not by reader, since each base set's readers can move alone with the tests passing.

## Decisions for the user

1. **How the drill goes on trading the role letters.** Written out in the phase report. Recommendation (medium): (a), `form.roleLetter` becomes a drilled set of its own, with one new baseline entry.
