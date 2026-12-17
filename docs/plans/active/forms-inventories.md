# forms-inventories handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 ended after C1, the core of C2, C4 and C5; the parser form tables and exports (C3) are left.

Story `forms-inventories.md`, epic `forms-from-rows.md#inventories`. Docs-only it is not: it changes data, code and (through `grammar-rows --render --write`) grammar pages.

## Work map

- D1: every row of `data/closed-words.csv` and `data/lexicon-overlays.csv` has a job. Cluster C1, holds.
- D2: `npm run grammar-sets` fails a member of a spelling set with no job. Cluster C2, holds.
- D3: each `parser.*` set listed in the phase report with its verdict. The landing phase's report, from the verdicts under Facts.
- D4: each set of spellings is a form table under `src/grammar/forms/`, literals only, a job on each member. Cluster C3 (the two parts exist).
- D5: each such set's parser export reads its table, no second copy in the parser. Cluster C3.
- D6: a set sharing a part with another states the part. Cluster C3.
- D7: `data/sound-names.csv` digit syllables checked against the digit form table. Cluster C4, holds.
- D8: `src/grammar/sets.generated.ts` regenerated, members as before. Regenerated in C1 and C2 with the same members; C3 regenerates it again and checks.
- D9: grammar tables section on inventories and form tables; `AGENTS.md` row. Cluster C5, holds.
- D10: `npm run engine-diff -- --diff` zero. Zero at the end of phase 2; checked again after C3.
- D11: `npm run verify -- --changed` passes. Passed for each phase 2 commit, and the full verify passed; checked again after C3.

## Done items that hold

- D1: phase 2, C1; `scripts/grammar-sets.test.ts` (*every set and table passes*) checks it.
- D2: phase 2, C2; `jobErrors` in `scripts/grammar-sets.ts`, tested in `scripts/grammar-sets.test.ts`.
- D7: phase 2, C4; `src/sound-names.test.ts` (*spells each digit as the digit form table does*).
- D9: phase 2, C5; `docs/meta/grammar-tables.md#inventories`, and the `src/grammar/forms/` row in `AGENTS.md`.

## Closed files

- `data/closed-words.csv`, `data/lexicon-overlays.csv`
- `scripts/inventory-jobs.ts`, `scripts/inventory-jobs.test.ts`
- `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`
- `src/grammar/types.ts`
- `src/forms/tables.test.ts`
- `src/grammar/forms/role-letter.ts`, `src/grammar/forms/digit.ts`
- `src/sound-names.test.ts`
- `docs/meta/grammar-tables.md`, `AGENTS.md`, `scripts/lib/meta-docs-identifiers.ts`
- the 32 grammar pages `grammar-rows --render --write` rewrote in C1 (generated; a later `--render --write` may touch them again)

## Clusters left

1. **C3, the parser form tables and exports (D3, D4, D5, D6, D8, D10, D11).** About 136k by `outline --cluster`, so run it as two leaves, one after the other, since C3b's hook sets name C3a's `parser.HOOK_EXTRA_NOUN` members and both add imports to `src/forms/tables.ts` (merge C3a before C3b starts, and no conflict arises).
   - **C3a, hooks, linkers, channels, acts:** `src/parse/morph-gloss-tables.ts` (`JOIN_JOB_STANDALONE`, `HOOK_IN_CLAUSE`, `HOOK_EXTRA_NOUN`), `src/parse/hook-compounds.ts` (`EXTRA_NOUN_HOOKS`), `src/parse/hook-jobs.ts` (`SPAN_ENDPOINT_KIND`, `SPAN_VOWELS`), `src/parse/linkers.ts` (`LINKER_ENGLISH`, `CLEARING_LINKERS`), `src/parse/enforce-structure.ts` (`LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`, `DIRECTIVE_ACTS`; read only their ranges, the file is ~16k), new tables under `src/grammar/forms/`, `src/forms/tables.ts`.
   - **C3b, series, constructions, endings, role letters, digits:** `src/parse/series.ts` (the vowel series, `POINT_BACK_HOOKS`, `TIME_HOOKS`, `TIME_JOINS`, `RESPECTIVELY_ENDINGS`, `STACKED_JOIN_R_POS`, `STACKED_R_EXEMPT_VOWELS`), `src/parse/construction-sets.ts` (`FORCE_CONSTRUCTIONS`, `HOOK_FORM_CONSTRUCTIONS`, `JOIN_SERIES_CONSTRUCTIONS`, `RANGE_MEMBER_CONSTRUCTIONS`, `STAND_IN_CONSTRUCTIONS`, `WORD_ENDING_CONSTRUCTIONS`, `WORD_PLURAL_CONSTRUCTIONS`), `src/parse/gloss-inverse.ts` (`ENDINGS`), `src/parse/gloss-numbers.ts` (`DIGIT_SYLLABLE` reads `form.digit`), `src/parse/tokens.ts` (`JOIN_BY_POS`), new tables, `src/forms/tables.ts`.
   - After both: `npm run grammar-sets -- --write` (its run fails on any table that differs from its export or breaks a job rule), check that every set's `members` line in `src/grammar/sets.generated.ts` is unchanged against `main` (only `Job` unions and `jobs` lines may be added), `npm run engine-diff -- --diff` at zero, the full verify, and the phase report listing the 52 verdicts (D3) when the story lands.

## Open files

- `src/forms/tables.ts`: add each new table's import to `FORM_TABLES` (line 16, `[DIGIT_FORMS, ROLE_LETTER_FORMS]`); nothing else changes.

## Facts

- **The 52 `parser.*` sets** (`parserInventories()`, `scripts/grammar-sets.ts`). Spelling sets, 34, each becomes a form table: `BAR_SERIES`, `BINDER_SERIES`, `CLEARING_LINKERS`, `DIRECTIVE_ACTS`, `ENDINGS`, `EXTRA_NOUN_HOOKS`, `FORCE_CONSTRUCTIONS` (its four vowels; `soft` is an id the export adds), `HOOK_EXTRA_NOUN`, `HOOK_FORM_CONSTRUCTIONS`, `HOOK_IN_CLAUSE`, `JOIN_BY_POS`, `JOIN_JOB_STANDALONE`, `JOIN_SERIES`, `JOIN_SERIES_CONSTRUCTIONS`, `KIND_SERIES`, `LINKER_ENGLISH`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`, `POINT_BACK_HOOKS`, `RANGE_MEMBER_CONSTRUCTIONS`, `RANK_SERIES`, `RESPECTIVELY_ENDINGS`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `SPAN_ENDPOINT_KIND`, `SPAN_VOWELS`, `STACKED_JOIN_R_POS`, `STACKED_R_EXEMPT_VOWELS`, `STAND_IN_CONSTRUCTIONS`, `TIME_HOOKS`, `TIME_JOINS`, `WORD_ENDING_CONSTRUCTIONS`, `WORD_PLURAL_CONSTRUCTIONS`. Not inventories, 18, left alone: `CLOSED_ENTRIES` (emoji names), `ENFORCE_TIME_HINGES`, `RESOLVE_TIME_HINGES`, `SCOPE_TIME_HINGES`, `READ_TIME_HINGES` (English hinge names and overlay keys), `GRADED_STANCE_KINDS`, `HOLDER_HOST_KINDS`, `NESTED_KINDS`, `HOOK_JOBS` (kinds), `JOIN_PLURAL_CONSTRUCTIONS`, `NUMBER_FEATURE_CONSTRUCTIONS`, `POLAR_CONSTRUCTIONS`, `RESTRICTOR_CONSTRUCTIONS`, `SAKE_FEATURE_CONSTRUCTIONS` (construction ids; the sake ids embed a series and an ending, for story `forms-by-id`), `WORD_FAMILY_CONSTRUCTIONS` (family kinds; its `x` is a kind name), `WORD_READING_CONSTRUCTIONS`, `WORD_XFAMILY_CONSTRUCTIONS`, `PAIRING_JOINS` (token names).
- **Shared parts, from the drill's made-of** (`src/forms/drill-baseline.json`, `madeOf`). Series: every vowel-series set states its members as `parser.JOIN_SERIES` members. Hooks: `parser.HOOK_EXTRA_NOUN` is the part of the other hook sets; it states its 16 discourse-hook forms as `closed.discourseHook` members and `aer` `aor` `uer` as `closed.pointBackHook` members, and spells the other 18 itself; `RANGE_MEMBER_CONSTRUCTIONS` spells `oer` `uar` `uor` itself. Endings: `parser.WORD_ENDING_CONSTRUCTIONS` is the part of `ENDINGS` and `RESPECTIVELY_ENDINGS`. Role letters: `form.roleLetter` for `JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`. Channels: `overlay.evidential` members. `DIRECTIVE_ACTS`: `closed.turn` and `closed.stance` members. `LINKER_ENGLISH`: `closed.linker` members (check whether its keys are the whole linker or the linker less its ending before using `drop`); `CLEARING_LINKERS`: `LINKER_ENGLISH` members. Digits: `form.digit`. `SPAN_ENDPOINT_KIND` spells its 13 markers itself.
- **Order matters.** Each export keeps its members' order and type (`EXTRA_NOUN_HOOKS` tries stacked vowels first; record key order is iteration order), so a table lists its members in today's order. `grammar-sets` fails a `parser.*` table whose spellings, in order, differ from its export's iteration order (a set's or array's values, an object element's `name`, a record's keys).
- **The format** (`src/grammar/types.ts`): `FormTable = { name: \`parser.${string}\` | \`form.${string}\`; members: FormMember[] }`; `FormMember = { job, form } | { job, same: "<set>.<job>", drop?: "<set>.<job>" }` (`drop` cuts the part's spelling off the end). A table file is `src/grammar/forms/<kebab-name>.ts` (`role-letter.ts`), a comment line, `import type { FormTable } from "../types.js";`, and `export const <NAME>_FORMS = { name, members: [...] } satisfies FormTable;`; `npm run grammar-rows -- --lint` checks the folder. A record export (`JOIN_SERIES`, `SPAN_ENDPOINT_KIND`) is built in the parser from its table's spellings and the export's own per-job values; a table's jobs for `JOIN_SERIES` should be the records' `job` fields, so its `ParserJoinSeriesJob` union stays as it is.
- **The resolver** (`src/forms/tables.ts`, no Node API): `FORM_TABLES`; `formsOf(table, data?)` (spellings in order), `formsByJob(table, data?)` (job to spelling), `formOf(ref, data?)` (`"<set>.<job>"` to spelling, a table's or a data set's), `memberForm(member, data?)`; each throws on a missing set or job, a loop, or a `drop` the spelling does not end in. `data` defaults to `DATA_FORMS` from `src/grammar/data-forms.generated.ts` (set to job to spelling, written by `grammar-sets` from the CSVs before it imports any parser module).
- **The part tables' jobs.** `form.roleLetter`: `subject` z, `object` d, `extraNoun` b, `verb` v, `adjective` g, `nextDescriber` w, `adverb` h, `stance` th, `joiner` x, `act` y. `form.digit`: `zero` to `nine` (`mo ba do ge hu za vo re lu na`).
- **The data jobs** are in `src/grammar/data-forms.generated.ts`, by set: `closed.turn` `statement` `question` `command` `prohibition`; `closed.stance` `forWhatItsWorth` `please` `pleaseDont` `asThingsStand` `justChecking` `untilToldOtherwise` `holdOff`; `closed.pointBackHook` `onIt` `withIt` `throughThere`; `closed.linker` `therefore` `itFollows` `however` `nevertheless` `meanwhile` `next` `but` `onTheContrary` `byTheWay`; `overlay.evidential` `memory`, `memoryStrong`, `memoryWeak`, and the same for `live`, `pattern`, `clues`, `deduced`, `reported`, `intuition`.
- **Who reads a job.** The reader reads only the discourse-hook and join-relation jobs, through `src/interpret/inventory-jobs.generated.ts`; `scripts/inventory-jobs.ts` now skips other kinds instead of throwing. `scripts/grammar-rows.ts:566-568` passes each row's job to the page blocks. No cheat sheet or flashcard loader reads the column.

## Decisions settled

- **What "contains the spelling" means** (Autonomous, following the epic): a job contains a spelling when one of its camelCase words, lowercased, equals it (`addToEarlier` does not contain `ar`). A substring test fails nearly every job of a one- or two-letter form, and the reader's existing jobs cannot be renamed without an engine change.
- **One job per overlay sense form within its kind** (Autonomous, following the epic): the rows of one sense form on several letters share it, as the join-relations do; the set's members are sense forms.
- **The form table format** (Review later, medium; later stories build on it; ledger line `forms-inventories-1`): as under Facts. A table named `parser.*` is emitted as that set; one named `form.*` is a part no row names, checked but not emitted, so the generated sets stay as they were.
- **Rendered blocks show the new jobs** (Autonomous): `formLines` already prints a job where a row has one.
- **The jobs' wording** (Autonomous): each overlay job is its gloss in camelCase (`MEMORY.strong` to `memoryStrong`), by its `g`, `th`, `w`, `h`, `v` or `cite` gloss in that order, with these by hand where two rows share a gloss or the gloss is a code: `enar` `asOfLedgerResume`, `unor` `asOfBookmarkResume`, `abal` `sameRoleBefore`, `alal` `sameRoleAfter`, `ahom` `soResult`, `ezem` `although`, `udam` `anySake`, `odam` `ability`, list verb `en` `chooses`. Closed jobs are English names of the reading (`yaol` `yes`). Jobs are ids and may be renamed later at no cost to the engine but the two read kinds.
- **The equality check lives in `grammar-sets`** (Autonomous): a `parser.*` table is compared with its export at each run, rather than in a one-off test, so the check stays after the exports read the tables.

## Decisions for the user

none.
