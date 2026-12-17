# design-search-cost handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 `--cost` prints each term for the whole language and per family, the four ranked terms in order and the two reported apart: C1 (terms), C2 (CLI). Open.
- D2 given a candidate, each term before and after and the verdict (improvement or trade): C1 (apply, compare), C2 (flag). Open.
- D3 the exceptions term is the `grammar-exceptions` list plus trait differences and unpredicted cells, with a test holding the first part to that list: C1. Open.
- D4 a set row counts once under rules: C1. Open.
- D5 a family whose dimensions nothing states is *not searchable*, its cells under rules and inventory only: C1. Open.
- D6 the counter moved with `git mv`, `metrics.md` names its new path: C1. Open.
- D7 no weight and no summed score: C1, C2 (checked by a test). Open.
- D8 `docs/meta/design-search.md` states the terms, their order, improvement and trade; `AGENTS.md` has its row and the command's: C3. Open.
- D9 `npm run verify -- --changed` passes: every cluster. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 the counter and the terms.** `git mv docs/backlog/ideas/grammar-simplification/count-rows.ts scripts/lib/design-search/count-rows.ts` (its imports become `../../../src/…`; its report keeps running when the file is run directly); new `scripts/lib/design-search/cost.ts` (the design read from the tree, a candidate applied to it, the terms per family and whole, the verdict) and `scripts/lib/design-search/cost.test.ts`; the path literals to the counter in `docs/backlog/ideas/grammar-simplification/metrics.md:3`, `docs/backlog/ideas/grammar-simplification.md:147`, `docs/backlog/epics/trait-tables.md:42`. Settles D3, D4, D5, D6, D7 and D9 for its files, and D1 and D2's counting.
2. **C2 the command.** New `scripts/design-search.ts` (`defineCli`, `--cost`, `--family NAME…`, `--candidate FILE`, `--json`), `package.json` script `design-search`, a CLI case in `scripts/lib/design-search/cost.test.ts` or a test of its own. Settles D1, D2, D9.
3. **C3 the docs.** New `docs/meta/design-search.md` (engine page: the terms, their order, improvement and trade, *not searchable*, the candidate file); `AGENTS.md` Editor notes row and a Tools bullet for `npm run design-search`. Settles D8, D9.

## Open files

None.

## Facts

- Inputs the terms read: `GRAMMAR_FILES` (`src/grammar/index.ts`), `expandRows` (`src/grammar/expand.ts`), `familyOf` (`src/grammar/render-reserved.ts`), `grammarExceptions(files)` (exported by `scripts/grammar-exceptions.ts`, entries `{ kind, row, what, site, file }`), `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`), `FORM_TABLES` and `formsByJob` (`src/forms/tables.ts`), `DATA_FORMS` (`src/grammar/data-forms.generated.ts`, the data sets' spellings by job), `GRAMMAR_SETS` (`src/grammar/sets.generated.ts`), the trait fields `FamilyRow.traits` and `MemberRow.traits` (`src/grammar/types.ts`, `src/grammar/traits.ts`), the set-row fields `eachMember`, `reads.toByMember`, and a row written under a member row's id replacing the generated one (`expandRows`), and the letter cheat sheets' tables through `loadParadigmBlocks` (`src/english-helper/load.ts`, sheets `cheat-sheets/vowels.md` and `cheat-sheets/consonants.md`).
- `scripts/lib/build-job-reads.json` lists the counter's old path; only a person reruns `scripts/build-job-reads.ts`, so the story leaves it.

## Decisions settled

1. **How each term is counted** (review later, medium; ledger `design-search-cost-1`). The design names each term's source but not its unit; later stories (holes, moves, audit) build on the units, so the class is review later.
   - **Exceptions:** every `grammarExceptions(GRAMMAR_FILES)` entry; one per trait key where a `MemberRow.traits` value differs from its `FamilyRow.traits` value; one per unpredicted cell, a cell being a member of a set row: a member row written out by hand under its member id (it replaces the generated one), or a member the row gives its own `reads.toByMember` value.
   - **Rules:** the construction rows as written whose status is `allowed` or `unruled` (a set row is one, its written-out member rows one each), plus each word rule, plus each distinct predicate function an allowed row names. Reservation rows (`open`, `closed`) teach no rule and are not counted.
   - **Inventory:** each closed word (a member of a `closed.*` data set), plus each member (spelling with its job) of every other inventory set (the `overlay.*` data sets and every form table but the `form.*` parts) whose spelling is not a form a letter cheat sheet (`vowels.md`, `consonants.md`) lists, since those pairings are already taught there.
   - **Speaker cost:** the syllables (one per vowel letter, one per syllabic `l`) of each inventory member's spelling, each counted once (frequency 1) until `design-search-frequency` lands.
   - **Listener cost (reported):** pairs of members of one set whose spellings are one letter apart (`th` one letter), the set standing for the position until the form-space story gives cells their positions.
   - **Singability (reported):** consonant clusters (two consonant letters in a row) in the members' spellings, the one measure of the singability word-shape table a spelling alone shows.
   - **Per family:** a set's members count under each family whose rows name the set; the whole-language line counts each set once, so the family lines need not sum to it.
   - **Not searchable:** a family with no set row, no `traits` on its frame families, and no row whose slot names an inventory set (today `compounds`, `endings`, `numeric-prefixes` and the families with no rows); its exceptions term counts the `grammar-exceptions` entries only.
2. **The candidate file** (review later, medium; ledger `design-search-cost-2`). `--candidate FILE` reads JSON `{ "name": "…", "trade": { "<set>": { "<job>": "<spelling>" } }, "rows": { "remove": ["<row id>"], "add": [{ "file": "<grammar file name>", "row": { … } }] } }`, every key but `name` optional: the trade respells inventory members by job (the form the moves story will write), and the row change removes written rows by id and adds rows to a named file. Both are scored as the base is, by the same function. A JSON file, not a TS module, so the Clingo search can write one.
3. **The verdict** (autonomous, high): terms compared in order exceptions, rules, inventory, speaker; the first term that differs decides: lower is an *improvement*, higher with some later term lower is a *trade*, higher with none lower is *worse*, none differing is *same*. An improvement is ranked by that term, then by how much it drops; the design's rule, with no weight.
