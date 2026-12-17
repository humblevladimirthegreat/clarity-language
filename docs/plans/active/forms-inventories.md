# forms-inventories handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 ended after the preflight (the map and the decisions); no cluster started.

Story `forms-inventories.md`, epic `forms-from-rows.md#inventories`. Docs-only it is not: it changes data, code and (through `grammar-rows --render --write`) grammar pages.

## Work map

- D1: every row of `data/closed-words.csv` and `data/lexicon-overlays.csv` has a job. Cluster C1.
- D2: `npm run grammar-sets` fails a member of a spelling set with no job. Cluster C2.
- D3: each `parser.*` set listed in the phase report with its verdict. Cluster C2 (the verdicts are under Facts now).
- D4: each set of spellings is a form table under `src/grammar/forms/`, literals only, a job on each member. Cluster C2.
- D5: each such set's parser export reads its table, no second copy in the parser. Cluster C3.
- D6: a set sharing a part with another states the part. Clusters C2 (the tables) and C3 (the exports).
- D7: `data/sound-names.csv` digit syllables checked against the digit form table. Cluster C4.
- D8: `src/grammar/sets.generated.ts` regenerated, members as before. Cluster C2.
- D9: grammar tables section on inventories and form tables; `AGENTS.md` row. Cluster C5.
- D10: `npm run engine-diff -- --diff` zero. Every cluster; checked at each phase end.
- D11: `npm run verify -- --changed` passes. Every cluster.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, jobs in the data files (D1).** `data/closed-words.csv` (44 rows lack a job), `data/lexicon-overlays.csv` (about 230 rows lack one), `scripts/inventory-jobs.ts` (it throws on a job outside `discourse-hook` / `join_relation`: `scripts/inventory-jobs.ts:42` and `:51`; filter by kind instead, `src/interpret/inventory-jobs.generated.ts` unchanged). Write the jobs with one script under `tmp/scratch/` that lists each (kind, form) with its gloss, camelCases the gloss, and appends the job to each line that ends in an empty `job` cell; settle the collisions by hand (`abam` / `abal` are both *before*, `enam` / `enar` both *as-of.ledger*), and keep the 36 jobs that are there, then `npm run grammar-rows -- --render --write` (row blocks on about 34 grammar pages print `job X` for each inventory form, `src/grammar/render.ts` `formLines`), and `npm run build`. Tests that read the data: `src/closed-words.test.ts`, `src/lexicon-search.test.ts`, `scripts/inventory-jobs` tests if any.
2. **C2, the form tables and grammar-sets (D2, D3, D4, D6, D8).** `src/grammar/types.ts` (the `FormMember` / `FormTable` types), new `src/grammar/forms/*.ts` (one per set, plus the `form.*` parts), new `src/forms/tables.ts` (the resolver and the table list, browser-safe), new `src/grammar/data-forms.generated.ts`, `scripts/grammar-sets.ts` and `scripts/grammar-sets.test.ts`, `src/grammar/sets.generated.ts` (regenerated). A test that each table resolves to exactly the members, in order, of today's parser export. `grammar-sets` imports the parser modules it still reads (the 18 sets left alone) dynamically, after writing the data-forms file; `collectSets` becomes async and its one test caller (`scripts/grammar-sets.test.ts:102`) awaits it; `scripts/grammar-rows.ts:37` imports only `camelKind`.
3. **C3, the parser exports read the tables (D5, D6).** `src/parse/series.ts`, `src/parse/construction-sets.ts`, `src/parse/morph-gloss-tables.ts` (`JOIN_JOB_STANDALONE`, `HOOK_IN_CLAUSE`, `EXTRA_NOUN`, `HOOK_EXTRA_NOUN`), `src/parse/hook-compounds.ts` (`EXTRA_NOUN_HOOKS`), `src/parse/hook-jobs.ts` (`SPAN_ENDPOINT_KIND`, `SPAN_VOWELS`), `src/parse/linkers.ts`, `src/parse/tokens.ts` (`JOIN_BY_POS`), `src/parse/enforce-structure.ts` (`*_CHANNELS`, `DIRECTIVE_ACTS`), `src/parse/gloss-inverse.ts` (`ENDINGS`), `src/parse/gloss-numbers.ts` (`DIGIT_SYLLABLE`). Keep each export's order and type.
4. **C4, digits (D7).** `src/sound-names.test.ts`: check the `digits` rows against `form.digit`.
5. **C5, docs and the last checks (D9, D10, D11).** `docs/meta/grammar-tables.md` (a section on inventories and form tables; the tools list names the data-forms file), `AGENTS.md` (a Data-like row for `src/grammar/forms/`). Then the zero `engine-diff -- --diff` and `verify -- --changed` over the whole story.

## Open files

none.

## Facts

- **The 52 `parser.*` sets** (`PARSER_INVENTORIES`, `scripts/grammar-sets.ts:74`). Spelling sets, 34, each becomes a form table: `BAR_SERIES`, `BINDER_SERIES`, `CLEARING_LINKERS`, `DIRECTIVE_ACTS`, `ENDINGS`, `EXTRA_NOUN_HOOKS`, `FORCE_CONSTRUCTIONS` (its four vowels; `soft` is an id the export adds), `HOOK_EXTRA_NOUN`, `HOOK_FORM_CONSTRUCTIONS`, `HOOK_IN_CLAUSE`, `JOIN_BY_POS`, `JOIN_JOB_STANDALONE`, `JOIN_SERIES`, `JOIN_SERIES_CONSTRUCTIONS`, `KIND_SERIES`, `LINKER_ENGLISH`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`, `POINT_BACK_HOOKS`, `RANGE_MEMBER_CONSTRUCTIONS`, `RANK_SERIES`, `RESPECTIVELY_ENDINGS`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `SPAN_ENDPOINT_KIND`, `SPAN_VOWELS`, `STACKED_JOIN_R_POS`, `STACKED_R_EXEMPT_VOWELS`, `STAND_IN_CONSTRUCTIONS`, `TIME_HOOKS`, `TIME_JOINS`, `WORD_ENDING_CONSTRUCTIONS`, `WORD_PLURAL_CONSTRUCTIONS`. Not inventories, 18, left alone: `CLOSED_ENTRIES` (emoji names), `ENFORCE_TIME_HINGES`, `RESOLVE_TIME_HINGES`, `SCOPE_TIME_HINGES`, `READ_TIME_HINGES` (English hinge names and overlay keys), `GRADED_STANCE_KINDS`, `HOLDER_HOST_KINDS`, `NESTED_KINDS`, `HOOK_JOBS` (kinds), `JOIN_PLURAL_CONSTRUCTIONS`, `NUMBER_FEATURE_CONSTRUCTIONS`, `POLAR_CONSTRUCTIONS`, `RESTRICTOR_CONSTRUCTIONS`, `SAKE_FEATURE_CONSTRUCTIONS` (construction ids; the sake ids embed a series and an ending, for story `forms-by-id`), `WORD_FAMILY_CONSTRUCTIONS` (family kinds; its `x` is a kind name), `WORD_READING_CONSTRUCTIONS`, `WORD_XFAMILY_CONSTRUCTIONS`, `PAIRING_JOINS` (token names).
- **Shared parts, from the drill's made-of** (`src/forms/drill-baseline.json`, `madeOf`). Series: every vowel-series set states its members as `parser.JOIN_SERIES` members. Hooks: `parser.HOOK_EXTRA_NOUN` is the part of the other hook sets; it states its 16 discourse-hook forms as `closed.discourseHook` members and `aer` `aor` `uer` as `closed.pointBackHook` members, and spells the other 18 itself; `RANGE_MEMBER_CONSTRUCTIONS` spells `oer` `uar` `uor` itself. Endings: `parser.WORD_ENDING_CONSTRUCTIONS` is the part of `ENDINGS` and `RESPECTIVELY_ENDINGS`. Role letters: a part table `form.roleLetter` (`z d b v g w h th x y`) for `JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`. Channels: `overlay.evidential` members. `DIRECTIVE_ACTS`: `closed.turn` (`yol` `yul`) and `closed.stance` (`yom` `yor` `yum` `yur`) members. `LINKER_ENGLISH`: `closed.linker` members less their role letter; `CLEARING_LINKERS`: `LINKER_ENGLISH` members. Digits: `form.digit` (`DIGIT_SYLLABLE`, `src/parse/gloss-numbers.ts:6`). `SPAN_ENDPOINT_KIND` spells its 13 markers itself.
- **Order matters.** Each export keeps its members' order (`EXTRA_NOUN_HOOKS` tries stacked vowels first; record key order is iteration order), so a table lists its members in today's order.
- **Who reads a job.** The reader reads only the discourse-hook and join-relation jobs, through `src/interpret/inventory-jobs.generated.ts` (`MEMBER_JOBS`, `src/interpret/read-rows.ts:16`), so new jobs change no reading. `scripts/grammar-rows.ts:566-568` passes each row's job to the page blocks (`src/grammar/render.ts:323-341` prints `job X`). Stamps hash the rows, not the block, so no stamp moves. No cheat sheet or flashcard loader reads the column.
- **The grammar-literals lint** (`src/lint/grammar-literals.ts`) covers every file of a folder under `src/grammar/`: type imports and `export const NAME = <literal> satisfies <Type>` only, so the types sit in `src/grammar/types.ts` and the resolver outside the folder.
- Existing jobs: 16 closed (`closed.discourseHook`), 20 overlay sense forms (`overlay.joinRelation`, one job per sense form, shared by `g` and `h`).

## Decisions settled

- **What "contains the spelling" means** (Autonomous, following the epic): a job contains a spelling when one of its camelCase words, lowercased, equals it (`addToEarlier` does not contain `ar`). A substring test fails nearly every job of a one- or two-letter form, and the reader's existing jobs cannot be renamed without an engine change.
- **One job per overlay sense form within its kind** (Autonomous, following the epic): the rows of one sense form on several letters share it, as the join-relations do; the set's members are sense forms.
- **The form table format** (Review later, medium; later stories build on it; ledger line `forms-inventories-1`): a table is `{ name, members }`, a member `{ job, form }` (this table spells it) or `{ job, same: "<set>.<job>" }` (the member of another set or data file that spells it), with `drop: "<set>.<job>"` where the member is that spelling less a part (the linkers less the role letter). A table named `parser.*` is emitted as that set; one named `form.*` is a part no row names, checked but not emitted, so the generated sets stay as they were. Data members resolve through `src/grammar/data-forms.generated.ts` (job to member, per data set), which `grammar-sets` writes from the CSVs before it imports any parser module.
- **Rendered blocks show the new jobs** (Autonomous): `formLines` already prints a job where a row has one.

## Decisions for the user

none.
