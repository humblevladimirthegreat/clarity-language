# Grammar as executable tables

**Status:** IN PROGRESS, 2026-12-02. P1 (measure) done 2026-12-02: the four surveys are `m1-parser.md`, `m2-reader.md`, `m3-solver.md` and `m4-matcher-realizer.md` in the run-state folder. P2 (tools) done 2026-12-02 (`faf773bd` to `9e2f354e`): `src/grammar/types.ts` and `index.ts`, the job ids on the inventory rows, T1 to T3 and J1 ([what P2 built](#what-p2-built)); P3 starts from its beginning. Open decision 1 settled by the user 2026-12-02 (option (d) for the join-relations, (a) for the discourse hooks) and landed in `faf773bd`: 16 `discourse-hook` rows in `closed-words.csv` (no row for `an`, which no page teaches at the front, so it keeps its gloss), and a `job` column on the overlay file's 20 `join_relation` rows. The hooks are in the flashcard deck, not on the closed-words cheat sheet: that sheet shows only the `pronoun` and `linker` kinds (`SHOWN_CLOSED_KINDS`, `cheat-sheet-blocks.ts`), and adding a kind to it is left to the user. For the pilot only (phases P1 to P4). The rest of the migration is not planned: it is planned from what the pilot finds, after the user's sitting that ends P4. Replaces `checkable-section-rules.md`, rejected 2026-12-02 after its phase 1 (pilot and probes only; no page or code changed). Decided 2026-12-02 (user), each stated in the [Design](#design):
- Agent summary blocks are generated, not written by hand.
- The word rules, the rows and their witnesses are plain TypeScript objects, so the compiler checks their fields. The lexicon, closed-word and overlay inventories stay CSV.
- The grammar files hold as little code as possible: literals only. A rule that fits no row is a named function whose code sits with its engine; the row lists it by name. At the end, a refactor moves the common ones into the tables.
- Every decision about meaning lives in the grammar files. As much as possible moves into them from the parser, the reader and the solver, which keep only mechanism.
- Each closed word's inventory row gains a job id, the parser's gloss tables move into those rows, and the reader emits the job, not the spelling.
- A slot template is structured objects in the files, and the generated blocks render it as a dense string. The files sit one per owning grammar page under a new `src/grammar/`. `word-slots.csv` and `constructions.ts` fold into the new rows.
- First fill: a form is *allowed* where the parser accepts it today and the reader gives a real reading, and *open* where it accepts with a bare gloss, no reader job or an `unsettled` reading. The user rules on the *open* ones only, by pattern.
- Learners get no grid. Pages explain the broad rules, people apply them, and tooling checks what a sentence means.
- The solver's translations are data: a pattern and rule templates per row, and the every-program rules as one list. A frame's row states how it wraps what is under it; a pair that does not compose is a listed exception.
- A row carries its anchor and the page sentence it rests on, and the build fails when the page no longer has that sentence.
- Preference is fields where the alternatives are stated, not one field. The realizer keeps its code in the first plan and is checked against the fields.
- A family row, one per frame family, holds what the reader and the matcher decide by family. A construction row gains `compare` and `readsAs`.
- The rules move in batches: a pilot of join-relations, discourse-hooks and holder through all three engines settles the fields, then by engine.
- The classification table and the translation table leave `interpreter.md` and `solver.md`; the rows are the readable copy.

**Related:** [`data/word-slots.csv`](../../../data/word-slots.csv), [`data/closed-words.csv`](../../../data/closed-words.csv), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), [`src/parse/constructions.ts`](../../../src/parse/constructions.ts), [`src/parse/scope.ts`](../../../src/parse/scope.ts), the `enforce*.ts` files under [`src/parse/`](../../../src/parse/), [word slots](../../meta/parser-pipeline.md#word-slots), [`src/interpret/`](../../../src/interpret/), the interpreter's [classification table](../../meta/interpreter.md#classification-table), [scope statements](../../meta/interpreter.md#scope-statements), [reader rules](../../meta/interpreter.md#reader-rules) and [matching](../../meta/interpreter.md#matching), the solver's [translation table](../../meta/solver.md#translation-table), the realizer's [canonical choices](../../meta/realizer.md#canonical-choices), [`scripts/page-readers.ts`](../../../scripts/page-readers.ts), [agent summaries](../../meta/grammar-docs.md#agent-summaries), [design-decisions.md](../../meta/design-decisions.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md); the pilot pages [join-relations.md](../../grammar/intermediate/join-relations.md), [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [holder.md](../../grammar/intermediate/holder.md). Evidence kept from the rejected plan, under `docs/proposals/run-state/checkable-section-rules/`: `pilot-join-relations.md`, `pilot-discourse-hooks.md`, `pilot-holder.md`, `pairings-probe.md`, `sets-probe.md`.

**Depends on:** none.

**Order:** after `newcomer-rewrite-leftovers.md` and `realizer-gaps.md` ([Non-goals](#non-goals)), both merged into `main` on 2026-12-02.

**Design authority:** *none* for the pilot. No form is newly accepted or rejected and no meaning changes: the harness in P2 holds every engine to its output of before. One record changes shape on purpose: the reader gives a discourse hook and a join-relation by its job id, not its spelling (J1). A disagreement the pilot finds between a page and an engine is logged for the user and changes nothing.

## Design

Write the grammar once, as typed tables the engines execute. The tables are the authority for form and for meaning; the parser, the reader and the solver interpret them, so none can disagree with them. Prose teaches and gives reasons, and is checked against the tables.

### The files

Inventories stay CSV. Everything else is TypeScript literals, one file per owning grammar page under `src/grammar/`.

1. **Inventories** (what exists). The lexicon, closed-word and overlay files, plus the sets that now live only in parser constants: join-relations, discourse hooks, endings per part of speech (`sets-probe.md` lists them). Each closed word's row carries its job id and its English; the parser's gloss tables move here. A generated file gives each set's name, members and jobs as types, so a row that names a missing set does not compile.
2. **Word rules** (what one word may carry). One row per feature: the part-of-speech letters and endings it goes on, as `word-slots.csv` states them today (22 rows). The rows are broad rules, not a cell per combination. Whatever no row allows is rejected, with the row's rejection id. Exceptions are listed by name: *open* (no reading yet) or *closed* with its design-decision anchor.
3. **Construction rows** (how words combine, and what that says). Form: id, slot template, partner (required, optional or none; adjacent or not), reach. Meaning: its class and frame family, how its parts compare, and what the solver writes for it. The rows of `constructions.ts`, the classification table and the translation table move here.
4. **Family rows** (what a frame family does), one per family in its owning page's file. How it wraps what is under it, which families it commutes with or orders over, whether it changes what a question asks, what a short reply and a boundary carry of it.
5. **Every-program rules**, one file: the solver rules that belong to no construction (a clash, widening, closed world, [what stands](../../meta/solver.md#what-stands)), as a list of templates.
6. **Witnesses** (proof per row), inline in the row. One minimal accepted sentence and one minimal rejected one, and where the row states a meaning, a pair that must read the same or differently. Run on every build; generated exhaustively for a small closed set.

A construction row, as a schema illustration only:

```ts
{ id: "joinRelation", slots: [{ letters: ["g", "h"], set: "joinRelation" }],
  partner: { letter: "b", required: false, adjacent: true }, reach: "none",
  reads: { class: "link", edge: "joinRel", job: "fromMember" }, compare: "byRoot",
  cite: { anchor: "join-relations.md#join-relations", quote: "…" },
  accept: ["zugedal gan bluwedal."], reject: [] }
```

### What a row states about meaning

- **Jobs.** The reader emits a closed word's job id, not its spelling. Today `al zalazun vowurol.` reads `link discourse edge:hook "al"`, so two members of a set always differ whatever they mean (`pilot-discourse-hooks.md`).
- **Solver translation.** A pattern naming the reading parts the row takes, and the rule templates it writes, such as `holds(if(c(Id), o(Id))) :- on(Id).`, with a closed set of placeholders (`T`, `Id`, `c(Id)`, `T[X]`) the build checks. The templates stay strings in the logic language, unlike slot templates: it is an existing language with its own checker. The solver's unused-parts accounting already leaves a reading that holds more than the pattern takes, so a pattern stays short.
- **Wraps.** A family row states how the frame wraps whatever is under it (gate each rule with `maybe(Id)`; wrap the term in `view(H, …)`; deny it), and the reader's covering order composes the wraps. This replaces a row per pair of frames (the translation table's rows 15 to 21) with the learner's rule, *the earlier word covers the later*, so a pair nobody listed gets the meaning the pages predict. A pair that does not compose, such as MAY over a hinge, is a listed exception with its own templates.
- **Comparing.** `compare` takes one of a short closed list (by root, by referent, exact payload, by value, same kind only). `readsAs` is a pair of templates for an equivalence: `xun` reads as `xan` with `vul` on the next clause; a ratio fits its inverse. The matcher and the solver's `fits` facts read the same fields.
- **Preference**, where several forms mean the same. Three kinds are fields: the default one of the slots a template allows (adverbs right before the verb); a member implied when absent (the statement act; no holder seam is your own claim), which the reader needs to find the two forms equal; one spelling marked among those that share a job. The body's default order is a clause-level row. A choice with a condition (a number spelled out or in shorthand) and a rewrite (a role pointer written as a resume) are named realizer functions a row lists. Each field yields a generated witness that the preferred form and each alternative read the same. *When unsure* is a choice between meanings and stays hand-written.
- **Cites.** A row carries its anchor and the page sentence it rests on, as the scope statements quote them today. The build fails when the page no longer has the sentence, so a page cannot reword a rule away while a row rests on it.

### What stays out of the files

- **Code.** A lint keeps the files pure literals: no computed value and no function. Where no row can state a rule, the row lists a named function by id (a parser predicate, a translator, a realizer rewrite), and the code stays with its engine. The count is reported, and a closing refactor moves the common ones into the tables.
- **How an engine works**, true of every sentence: nesting comes only from the tree, what is not stated stays empty, roles match by letter. `interpreter.md` and `solver.md` keep these as each engine's contract and lose their tables; `class-row` and `sweep` read the rows.
- **The realizer's code**, in the first plan.
- **Usage.** Near misses against English, the when-unsure choice and what a distinction is for stay in a hand-written part of the block and in the prose.

### What follows

- **Closed world.** The default is reject. Every accepted sentence traces to rows, so nothing is grammar by accident.
- **The compiler checks the rows.** A missing or misspelled field, an unknown rejection id, set, job or reading term fails `tsc`.
- **A language change is a table diff.** A few rows, each with a cite. This replaces *parser changes ship with a grammar edit* with *a table change ships with its regenerated views*.
- **Generated views.** The agent summary block under each heading and the cheat sheets come from the rows. A block's generated part is committed in the page between generated markers, so a table change shows as a block diff. Learners get no grid: a page teaches the broad rule, and tooling checks what a sentence means.
- **Prose checks.** An absolute in prose must match a rejection, a closed exception or a witness. A form in the prose that the tables lack is a finding; a form the tables allow that the prose leaves out is not, which is what lets a page stop listing obvious extensions.

Worked example: `zugedal gan.` parses today, while join-relations.md said `gan` always needs its `/b/` word. Under this design the row says the partner is not required, the block renders that, and the prose sentence with *always* fails the build until it is reworded.

### Migration

- **Pilot first** ([implementation plan](#implementation-plan)). join-relations, discourse-hooks and holder go through all three engines: a closed set with jobs, a placement rule, and a frame that covers others. With little code in the files, the fields are the design, and the pilot settles them.
- **Then by engine, in batches** by rule family (word rules, partners, placement, reach; then the reader's rows; then the solver's). Not planned yet.
- **A harness makes a batch safe.** It saves what each engine gives for a fixed set of sentences before a change and compares after: for the parser, the doc examples (4094) and the substituted sentences of `pairings-probe.md` (243,493, in under a minute), by accept, reject, rejection id and gloss; for the reader and the solver, their readings, `npm run sweep -- --diff` and the round trip. A change that moves a record on purpose lands alone, its diff read as the change.
- **First fill.** A form is *allowed* where the parser accepts it today and the reader gives a real reading, and *open* where it accepts with a bare gloss, no reader job or an `unsettled` reading. The user rules on the *open* ones, by pattern.

## Implementation plan

The pilot, in four phases (P1, the surveys, and P2, the tools, are done; P3 and P4 remain), run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9): each wave unit runs at once in its own worktree (`npm run unit-worktree -- add <ID>`). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

Units write what later phases need into the run-state folder, `docs/proposals/run-state/executable-grammar-tables/`, one file per unit. No phase edits a page under `docs/grammar/`, so the plan has no style gate, no recall gate and no checkpoint work.

### Phases

- **P3, rows (wave: R1, R2, R3, R4).** Before the wave, the orchestrator adds four files, each `export const grammar = { page, file } satisfies GrammarFile;` with no rows yet (`join-relations.ts`, `discourse-hooks.ts`, `holder.ts`, `every-program.ts`), and their entries in `GRAMMAR_FILES` (`src/grammar/index.ts`, `import { grammar as joinRelations } from "./join-relations.js";`), saves the harness's output (`npm run engine-diff -- --save`), and commits. Each unit fills one file from its page and its P1 lists, and checks it with T1's tool against the engines as they are. No two units hold the same file. Cut: the engines read the rows as merged.
- **P4, engines and blocks (wave: E1, E2, E3, B1).** E1 makes the parser enforce the three pages' rules from their rows, E2 the scope stage and the reader, E3 the solver, and B1 renders the three pages' blocks. E1 edits `src/parse/enforce*.ts` and the files its brief adds, E2 `src/parse/scope*.ts`, `src/parse/boundaries.ts` and the `src/interpret/read*.ts` files, E3 the `src/interpret/translate*.ts` files, B1 `src/grammar/render.ts`. The orchestrator checks these lists against the code before the briefs (`npm run -s deps -- --importers FILE`); a file two units need moves one of them to a fifth phase with B1. After the merge: `npm run engine-diff -- --diff`, which must show nothing, then the full verify. **The run stops here for the user's sitting** ([open decisions](#open-decisions) 2 to 4), and the rest of the migration is planned from its outcome.

### What P1 found

Each run-state file is surveyed at `bb72fba1` and gives `file:line` for every code entry. Read the sections named here, not whole files.

- **Types.** The P1 sections behind `types.ts` (`m1-parser.md` § Shapes, `m2-reader.md` § 2, `m3-solver.md` § Placeholders and § The wraps, `m4-matcher-realizer.md` § Proposed closed lists) explain its fields; read one only when a row needs the reason for a field.
- **Pair rows need an allow list.** Every pair of frames without a row gives `noRow` today, through about 25 guards (`m3-solver.md` § Pair rows). Composing wraps for every pair would give new pairs a meaning, which the pilot may not do, so a family row also lists the pairs it composes with. This bears on [open decision 2](#open-decisions).
- **Sets that live only in code** and need inventory entries: `POINT_BACK_HOOKS`, `TIME_HOOKS`, `TIME_JOINS`, `HOLDER_HOST_KINDS`, `isBarStance`, `isZoneStance`, `isWarrant`, `rolePronounRoots`, `arrowRoots`, `HOOK_JOB`, `JOIN_RELATION`, the discourse vowel list (`m1-parser.md` § Shape is data). The join-relations are also already data: 20 `join_relation` rows in `lexicon-overlays.csv`.
- **Coverage.** join-relations.md anchors 6 construction ids and 20 `overlay.*` ids and no rejection id: its rejections raise `blNoHost` (anchored at `clause.md#extra-nouns`), and nothing enforces the partner. discourse-hooks.md anchors no id at all: its rules (`sentence.leftEdge.Hook`, `hookDiscourseStack`, the `hook.*` forms, the `sentenceBefore` discourse slot) cite `hooks.md#discourse-hooks`, so T1's `--page discourse-hooks.md` coverage finds nothing to require, and R2 works from `m1-parser.md` § discourse-hooks.md. holder.md anchors `word.xFamily.holder`, `holderSeamW` and `holderSeamSpeaker`.
- **Worklists.** R1 to R3 and E1: `m1-parser.md` § Pilot pages. E2: `m2-reader.md` § 4. E3 and R4: `m3-solver.md` § Pilot worklist (holder 12 entries; discourse hooks rows 37, 41, 42; join-relations none, translated through row 1's hosting predicate) and § Every-program rules. Matcher and realizer entries for the pilot: `m4-matcher-realizer.md` (join-relations m15, rows 66 and 170; discourse hooks m28, rows 53 and 95; holder m31, rows 73, 76, 77, 105 and 115).
- **Code that stays code** (about 14 solver functions, `m3-solver.md`; the holder over its own host word, `scope.ts:199-203`; two tone marks commuting needs both sides to be one member, which `MemberCase` cannot say; the adjacency in `mayRightBefore`).

### What P2 built
<a id="what-p2-built"></a>

Input for P3 and P4; the git log holds the rest.

- **Types.** `src/grammar/types.ts` is the draft of [open decision 2](#open-decisions): `GrammarFile` (`page`, `file`, `wordRules`, `constructions`, `families`, `everyProgram`, `pairExceptions`), `ConstructionRow` (witnesses `accept`, `reject`, `same`, `differ` inline; `status: "allowed" | "open"`; `cite: { anchor, quote }`), `WordRule`, `FamilyRow` (with `wrap`, `composesWith`, `asks`), `SolverField`, `Wrap`, `PairException`, `EveryProgramRule`, `PLACEHOLDERS`. `SetName` and `JobId` come from `src/grammar/sets.generated.ts`.
- **Sets** (T2). `npm run grammar-sets -- --write` (without `--write`: fails when stale). 59 sets named `closed.<camelKind>`, `overlay.<camelKind>`, `parser.<EXPORT_NAME>`; per set a `…Member` and, with jobs, a `…Job` union (`ParserJoinSeriesJob`); `GRAMMAR_SETS` at run time. `JobId` holds the inventory jobs only (`closed.*`, `overlay.*`). Not exported, so not sets yet: `IMPLIED_SUBJECT_SERIES`, `NAMED_STAND_IN_SERIES`, `STAND_IN_SERIES`, `JOIN_ENDINGS`, `HOOK_VOWELS`, `POS`, `CLAUSE_ROLE_POS`, `RESTRICTOR_CORE`, `CLAUSE_ADVERB_KINDS`, `BAR_OVERLAY_KINDS`, `ZONE_OVERLAY_KINDS`. A row unit that needs one of these reports it; exporting it is an orchestrator edit before the wave.
- **Row check** (T1). `npm run grammar-rows -- --check [FILE…]`, `--page PAGE`, `--lint` (the purity lint, `src/lint/grammar-literals.ts`; plain names and spreads of names count as references, not computed values). A plain `reject` text must fail with the row's `rejection`, else its `id` when that is a rejection id, else any error. A quote is compared with whitespace, `*` and `_` removed, inside the anchor's section. Any object with a string `anchor` is checked as a cite. Coverage counts as named: a construction by a row `id`; a rejection by `rejection`, a row `id` or a reject's own `rejection`; a class by `reads.classKey` or a family's `forms[].key`; a pair by a pair exception, a member case's `with` or `composesWith`. Classes come from `CLASSES` and the `interpreter.md` table.
- **Coverage worklist for R1** (`--page join-relations.md`, 29 ids): `sentence.hUnitRule.boundJoinTail`, `sentence.gPackage.boundJoinTail`, `sentence.boundJoinTail.B`, `sentence.boundJoinTail.JoinB`, `token.joinRelationG`, `token.joinRelationH`, the 20 `overlay.{an,on,aon,un,uan,uon,en,aen,oen,uen}.{g,h}`, and the classes `lexReading:joinRelation`, `overlay:join_relation:g`, `overlay:join_relation:h`. R2 and R3 run `--page` for theirs.
- **Harness** (T3). `npm run engine-diff -- --save | --diff [--only parse,sub,read,solve]`; saved to `tmp/state/engine-diff.json`, full list `tmp/logs/engine-diff.txt`; `--diff` exits 1 on any difference and showed 0 on an unchanged tree. 1961 doc examples (`exampleBlocks` over every page, not the 4094 P1 counted) and 161,569 substituted sentences (deduplicated, doc examples dropped). About 90 s each way (parse 6 s, substitutions 66 s, readings 0.5 s, solver 18 s).
- **Jobs** (J1). The reading text shows `job:<id>` after the key: `link discourse edge:hook job:add "al"`, `detail relation lexReading:joinRelation job:against hun of bluwedal`. A hook link with a row carries only `{ job }`; `an` keeps `series`, `ending`, `gloss`. The jobs reach the reader, which must stay free of Node APIs (the docs site bundles it), through `src/interpret/inventory-jobs.generated.ts` (`npm run inventory-jobs -- --write`; a test fails when it is stale) and the lookups in `src/interpret/inventory-jobs.ts`; the realizer reaches them through `src/interpret/read.ts`, the one interpret module on its import allowlist. The solver's hook sets (`translate-links.ts`) go by job. Now duplicated by the rows, for the parser's gloss tables to drop when the migration is planned: all of `JOIN_RELATION` and the 16 `HOOK_JOB` entries other than `an` (`morph-gloss-tables.ts`).
- **Stale meta sentences**, for when the migration is planned: `interpreter.md:280` (the discourse hook carries its `gloss` …; it now carries `job`); `solver.md` rows 37, 41 and 42 (by `gloss`; now by job); `realizer.md:170` (a join relation on `/ɡ/` as its gloss; now its job's overlay-row gloss).
- **For E2:** `src/interpret/read.test.ts` is 1512 lines, past the ceiling; split it before adding to it.

### Units

**R1 Rows: join-relations.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Fill `src/grammar/join-relations.ts` for [join-relations.md](../../grammar/intermediate/join-relations.md): a construction row for each id on the coverage list in `m1-parser.md` for the page, the family row if `m2-reader.md` lists one, each with its cite and witnesses. State what the engines do today, never what the page says where the two differ: a difference is a finding for the report, and `pilot-join-relations.md` lists the known ones. Where a field the types lack is needed, or a rule fits no field, do not invent one: list it under **Fields:** in the report, with the rule and the row. Check with `npm run grammar-rows -- --check src/grammar/join-relations.ts --page join-relations.md` and `npm run grammar-rows -- --lint` until they report no finding you can fix in the file.
**May edit:** `src/grammar/join-relations.ts`.

**R2 Rows: discourse hooks.**
Agent `proposal-worker`, `model: fable`, effort `high`.
As R1, for `src/grammar/discourse-hooks.ts` and [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), with `pilot-discourse-hooks.md`. The page's rules are mostly placement, so this unit is the test of the slot template: where a hook sits, what may come before it, and what a second hook reads as.
**May edit:** `src/grammar/discourse-hooks.ts`.

**R3 Rows: holder.**
Agent `proposal-worker`, `model: fable`, effort `high`.
As R1, for `src/grammar/holder.ts` and [holder.md](../../grammar/intermediate/holder.md), with `pilot-holder.md`. This unit is the test of the family row and the solver fields: what a holder covers and orders over (`m2-reader.md` § 4), its wrap and the translation rows `m3-solver.md` lists for it, as patterns and templates.
**May edit:** `src/grammar/holder.ts`.

**R4 Every-program rules.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Fill `src/grammar/every-program.ts` from `m3-solver.md` § Every-program rules: each rule of every solver program as a template with its cite, and each pair exception `m3-solver.md` lists among the pilot's families. Add a test that the list, joined, equals the generic rules the solver writes today (read from the solver, not copied).
**May edit:** `src/grammar/every-program.ts` and its test.

**E1 Parser reads the rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For the rejection ids on the worklist in `m1-parser.md` for the three pages: the parser enforces each from its row (word rule, partner, slot template) through one generic check per shape, and the hand-coded check is deleted. A rule the rows give as a named predicate keeps its code, registered under the row's id. Do not change what is accepted: where a row and the code differ, stop on that row and report it. Check with `npm run engine-diff -- --diff` (it must show nothing) and `npm test -- src/parse/`. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-binding.ts`, a new `src/parse/enforce-rows.ts`, their tests.

**E2 Scope and reader read the rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For the entries on the worklist in `m2-reader.md` § 4: the pair rows, boundary cells and classification rows of the pilot's families come from their family rows and construction rows, and the entries they replace are deleted from `PAIR_ROWS`, `CLASSES` and the boundary table (the tables keep every other entry, and one loader joins the two sources). Same rule as E1 on a difference, and the same check; also `npm run class-row -- KEY` for two moved keys.
**May edit:** `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/parse/boundaries.ts`, `src/interpret/classes.ts`, the `src/interpret/read*.ts` files, their tests.

**E3 Solver reads the rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For the translation rows on the worklist in `m3-solver.md`: the translator takes the row's pattern and writes its templates through one generic function, the frame's wrap is applied in covering order, and the finding and writing functions they replace are deleted. A row `m3-solver.md` marked as needing a named function keeps it, registered under the row's id. Same rule as E1 on a difference. Check with `npm run engine-diff -- --diff`, `npm run sweep -- --diff` against the orchestrator's saved sweep, and the `translate*.test.ts` files. Report: rows moved, lines deleted, functions kept, and each pair where the composed wraps gave other rules than today's.
**May edit:** the `src/interpret/translate*.ts` files, a new `src/interpret/translate-rows.ts`, their tests.

**B1 Blocks.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/grammar/render.ts` and `npm run grammar-rows -- --render PAGE`: from a page's rows, the generated part of each heading's block: forms with their English and jobs (from the inventory), each slot template as a dense string, partner, reach, what the family covers, the preferred form, and one accepted and one rejected witness. Write the three pages' blocks to the run-state file, each beside the hand-written summary it would replace (`npm run outline -- FILE --summaries`), and list what the summary says that the block does not: that list is what stays hand-written. Edit no page.
**May edit:** `src/grammar/render.ts` and its test, `scripts/grammar-rows.ts` (the `--render` flag), `docs/proposals/run-state/executable-grammar-tables/b1-blocks.md`.

### Rule digest (pasted into every brief)

```
Executable grammar tables, pilot. Tooling only: no form is newly accepted or rejected, no meaning changes.
- The rows state what the engines do TODAY. Where a page and an engine differ, the row follows the engine
  and you report the difference (page sentence, repro line, what printed). You never settle one.
- Files under src/grammar/ are literals: `export const NAME = <literal> satisfies <Type>`. No function,
  no call, no computed value. A rule no field holds is reported under Fields:, not worked around.
- Never invent a field or widen a type in src/grammar/types.ts: it is the orchestrator's. Report the need.
- Tools: npm run grammar-rows -- --check FILE --page PAGE, and --lint; npm run engine-diff -- --diff
  (after the orchestrator's --save). Readings show a hook or join-relation as job:<id>.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' …
  Readings in one probe file: node scripts/reading.mjs probe FILE (cases separated by ---).
  Never trust a form from memory, from this brief or from a run-state file without checking it.
- Read slices: npm run -s outline -- FILE (add --min-tokens 300 on a .ts file), then the ranges you need.
  Never read a whole long file. Grep with -l or -c first.
- Source files: about 800 lines soft, a 1500-line ceiling that warns. A new rule goes in a new file.
- Scripts that can print a lot print a summary and write the rest under tmp/logs/ via tmpPath().
- Code units: run tests with npm test -- FILE, never a bare tsx --test. Check with
  npm run verify -- --changed, each long check in its own Bash call. Never the full verify.
- No prettier. Match the surrounding formatting by hand. Never edit AGENTS.md, files under .claude/,
  docs/meta/, data/, or a page under docs/grammar/: report the exact old and new text.
- Never link to a page under docs/proposals/; name it by filename in backticks.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Report (about 150 words, plus any list a later unit is briefed from):
  done: one line | files: count | verify: the line | differences: page vs engine, with repro |
  Fields: needed and missing | predicates/functions kept: count and why | registry edits for the
  orchestrator | edited beyond the brief | left: | inefficient:
```

### Gates

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its text names.
- **P3:** one full `npm run verify` against the phase's baseline after the merge.
- **P4:** `npm run engine-diff -- --diff` shows nothing, `npm run sweep -- --diff` shows nothing, then one full `npm run verify`, which is the pilot's final gate.
- **Reserved to the orchestrator:** `src/grammar/types.ts`, `src/grammar/index.ts`, `src/grammar/sets.generated.ts`, `src/interpret/inventory-jobs.generated.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `docs/meta/`. The meta notes are not edited in the pilot: `interpreter.md`, `solver.md`, `parser-pipeline.md` and `AGENTS.md` change when the migration is planned, and each unit reports the sentence its change makes stale.

### Commits

One commit per unit after its scoped check, made in its worktree; the orchestrator's files before a wave in one commit; generated output and registry edits alone after the merge; then the consolidated proposal with the run-state files. Expected: P3 about 7, P4 about 6. Messages start `executable-grammar-tables <ID>:` and end `[skip-cd]`.

## Open decisions

2. **The fields** (due at the sitting after P4). `types.ts` from P2 is a draft; R1 to R3 report each field they lacked and each rule that fit none, and E1 to E3 each predicate or function they kept. The sitting settles the list. No recommendation until the reports exist.
3. **Open forms and differences on the three pages** (due at the sitting; blocking, as each changes a page or what an engine accepts). P1 logged these, each with its repro in the run-state file's *Differences* section: `holder.md` says only channels and MAY host a holder, but `HOLDER_HOST_KINDS` (`classify.ts:561`) also admits NOTIONAL; two holders are ordered by `DEFAULT_ROW` text order, with no `self` row; the `hookDiscourseStack` message no longer says what the code rejects; the front of a sentence accepts `aon` and `aen`; a written act word drops the reading (`yal zazozon vowurol.` gives `left noRow edge:force`); *Holders* row 4 of the translation table says the *or* rows run inside a holder's view, but the engine has no row there; MAY rows 15 and 16 differ from the engine (`m3-solver.md`); the matcher ignores a discourse hook, so `al zalazun vowurol.` answers `yel zalazun vowurol.`; logged channel values drop the ending a question keeps; realizer.md's row 141 cites `unpairedSpan`, which no file defines. Each difference a unit reports, with the ones `checkable-section-rules.md` logged under its decision 4 that `newcomer-rewrite-leftovers.md` did not settle, ruled by pattern where they share one.
4. **Whether the rest is planned** (due at the sitting). From P4's counts: the share of rules that fit a row, per engine; the lines deleted against the lines of rows added; whether the composed wraps reproduced the pair rows; and how B1's blocks read beside the summaries. No recommendation until then.

## Later, not planned

Carried from the rejected plan. Still wanted; they read whatever summary or block exists, and none waits on the tables:

- **Summaries for agents:** the multi-page dump, the published agent files (`llms-summaries.txt` plus one file per section), summaries in the English helper prompt, and the paid eval of them (its units A1, A3, A4, A5, with the decisions of 2026-11-24 and 2026-11-25 on its Status line).
- **Retie** respells forms inside summaries and blocks (A2).
- **Telling agents to read them:** the `AGENTS.md` and agent-file lines that say to read a section's summary before its prose (reported by its units A1 and D2). Unlike the rest, these wait: nothing tells an agent to rely on summaries until the build checks their forms against their sections (its decision of 2026-11-24).
- **Checks that need no block:** translation index, fix-it sentences, expected failures, page shape, term order (C1 to C5).

## Background

### Problem

The grammar is stated twice, in page prose and in parser code, and the two disagree.

- **Prose cannot be run.** A page says *always*, *never* or *only*, and nothing checks it. The pilot found 8 new disagreements on 6 teaching H3s, about 1.3 each, so about 450 across the stage pages.
- **Meaning is spread over three engines.** What a form means is decided partly in the parser's gloss tables, partly in the reader's classification table and scope statements, and partly in the solver's translation table. No one place says what a construction means.
- **Code cannot be reviewed as grammar.** A rule in `enforce-structure.ts` (800 lines) is not something the user reads to approve a language change. The parser also accepts what nobody decided: 85.7% of same-letter word swaps parse, and the accepted pairings are about 2.4 times what the doc examples show (`pairings-probe.md`).
- **Neither side is safe as the authority.** Of the pilot's 11 disagreements, the recommendation changed the page in 5 and the parser or reader in 5. So *the parser wins* would bless accidents, and *the page wins* needs a ruling per case.
- **Pages spell out obvious extensions.** Because prose is the authority, a page has to list every role, ending and host a rule reaches, which lengthens the lesson for a learner who needed the rule and two examples.
- **Hand-written agent summaries drift.** Three kept wording their prose had dropped.

### Goals

- One place states each rule of form and of meaning, as data the user can read and the engines execute.
- A language change is a diff of a few rows, each with the page sentence it rests on.
- Nothing is accepted, and nothing means anything, that no row states.
- An agent reads a section's rules from a block generated from the rows.
- A page teaches the broad rule and stops listing what follows from it.

Goals of the pilot: the row and family-row fields, settled on three page families; the share of each engine's rules that fits a row; and three rendered blocks the user can judge against the hand-written summaries.

### Non-goals

- **A grammar change.** The migration moves rules; it decides none. What it finds goes to the user.
- **A grid for learners**, and any change to grammar prose in the pilot.
- **The realizer's code.** It is checked against the preference fields and rewired to read them in a later plan that nobody has written; the idea `reading-realizer.md` holds it as an open question. `realizer-gaps.md` is a separate plan for the realizer's grammar gaps and edits files this one moves (`constructions.ts`, the gloss tables), so it runs first.
- **Claritish and recipe pages.** They add no forms.
