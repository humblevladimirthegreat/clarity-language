# Grammar as executable tables

**Status:** IN PROGRESS, 2026-12-02. **Pilot finished 2026-12-03; kept as the pilot's record (user, 2026-12-03).** Nothing more is planned in this file and no session resumes it: the next step is the idea `grammar-tables-first-families.md`, and what else is left is in the ideas listed under [later, not planned](#later-not-planned). The Design and the decisions here stand for those ideas, which name this file and its run-state folder as their evidence, so neither is deleted while they need them. P1 (measure) done 2026-12-02: the four surveys are `m1-parser.md`, `m2-reader.md`, `m3-solver.md` and `m4-matcher-realizer.md` in the run-state folder. P2 (tools) done 2026-12-02 (`faf773bd` to `9e2f354e`): `src/grammar/types.ts` and `index.ts`, the job ids on the inventory rows, T1 to T3 and J1 ([what P2 built](#what-p2-built)). P3 (rows) done 2026-12-02 (`5a286123` to `522d2149`): the four grammar files hold 98 rows, and `p3-rows.md` in the run-state folder lists each unit's differences, missing fields and kept code ([what P3 built](#what-p3-built)); P4 (engines and blocks) done 2026-12-02 (`434202ee` to the consolidation): the parser, the scope stage, the reader and the solver take their pilot rules from the rows where a field holds them, with every output unchanged (`engine-diff` 0, `sweep` no change), and `grammar-rows --render` writes the blocks; `p4-engines.md` and `b1-blocks.md` in the run-state folder give the counts, fields, kept functions and differences ([what P4 built](#what-p4-built)). **The pilot is done.** Open decisions 2 to 4 settled by the user at the sitting, 2026-12-02 ([what the sitting decided](#what-the-sitting-decided)): the fields, the rulings on the differences, and that the rest is planned, gate first; recorded only. **P5, the extended pilot, planned 2026-12-02 at the user's request** ([P5](#p5-the-extended-pilot)): four phases, P5a to P5d, ending in a second sitting. P5a (fields and surveys) done 2026-12-03 (`5794f463` to the consolidation): the decision 2 fields, row statuses and set-ranging rows; family rows for say and the hinge; the surveys `m5-numeric-prefixes.md` and `u1-unassigned.md` ([what P5a built](#what-p5a-built)). P5b (rows) done 2026-12-03 (`2fcf4b29` to the consolidation): the join-relation members as two set rows, the left edge as one template, the holder's pairs in scope order with all 43 of its page's ids named, trace ids, and 40 numeric-prefix rows; 157 rows, `engine-diff` 0, `sweep` no change; `p5b-rows.md` answers question 2 ([what P5b built](#what-p5b-built)). P5c (engines and views) done 2026-12-03 (`a0d3642c` to the consolidation): the solver's pair guards read the rows (question 1: 5 pairs composed, 22 exception or no row, 4 kept as code), the parser's suite tests the word grammar against the numeric rows, `npm run unassigned-rows` writes the four families' entries of `unassigned-reserved.md`, `GrammarFile.page` is gone and the row blocks are live on 8 pages; `engine-diff` 0, `sweep` no change ([what P5c built](#what-p5c-built)). Settled by the orchestrator in P5c (autonomous): a cite with no page is an error (66 rewritten); a block is one HTML comment; `composesWith` counts from either side; the numeric reservation rows drop their cites on `unassigned-reserved.md`, as decision 5 lets a note or decision stand in. P5d (one language change) done 2026-12-03 (`a26aa0df` to the consolidation): the decision 3 rulings for discourse-hooks.md and holder.md landed through the rows (2 of 8 as a table diff alone), `npm run grammar-rows -- --prose` reports a page's absolutes, and the cite noise is measured ([what P5d built](#what-p5d-built)). **P5 is done; the run stops here for the user's sitting**: `p5-gate.md` in the run-state folder gives the four answers and the new differences. **Second sitting, 2026-12-03 (user), recorded only:** the prose check stays, with sticky verdicts, and the seven P5d differences are ruled ([what the second sitting decided](#what-the-second-sitting-decided)); so are the P5a and P5b differences the agent had a lean on (more digits and decimals allowed in a numeric prefix; its `-rl`-type endings, the seven open cells and `/th/`…`-n` on a join rejected) and four design points (a position field, the word grammar stays checked, no pointer field, an advice field). The rest of the numeric prefix differences and *if* over a say word were researched and decided by the user the same day, recorded only ([decided after the second sitting](#decided-after-the-second-sitting)): a numeric prefix takes `the`, `yo`, the stacks `ruo` and `rue`, every exponent body a free number has (the bare `+eN` too) and `/th/` as any content word; `yu` and the stacks `rua` and `roe` are rejected; `solver.md:137` is fixed to the engine. No decision is open. **Split 2026-12-03 (user):** the next step, `grammar-tables-first-families.md`, keeps only work that changes no engine output and covers the fields, the positions and the first one or two families; the language changes, the later batches, the realizer, the word grammar and the list carried from the rejected plan are seven more ideas ([later, not planned](#later-not-planned)). Settled by the orchestrator in P5d (autonomous, following the rulings): notional.md drops its holder paragraph and example, with the cheat-sheet row, `realizer.md` row 76, `solver.md` row 45 and five tests; `unassigned-reserved.md` gains a *Holder seams* section for the NOTIONAL reservation row. Decisions 5 to 7 settled by the user 2026-12-02, after the sitting ([decided after the sitting](#decided-after-the-sitting)), recorded only: `unassigned-reserved.md` migrates into the rows and becomes a generated page; the files divide by rule family, not by page, each row naming its own page; and the plan for the rest gains a word-internal family in the gate, rows that range over a set, and a unit for the stale docs. Open decision 1 settled by the user 2026-12-02 (option (d) for the join-relations, (a) for the discourse hooks) and landed in `faf773bd`: 16 `discourse-hook` rows in `closed-words.csv` (no row for `an`, which no page teaches at the front, so it keeps its gloss), and a `job` column on the overlay file's 20 `join_relation` rows. The hooks are in the flashcard deck, not on the closed-words cheat sheet: that sheet shows only the `pronoun` and `linker` kinds (`SHOWN_CLOSED_KINDS`, `cheat-sheet-blocks.ts`), and adding a kind to it is left to the user. **Decided by agent:** 2026-12-03, a numeric prefix the word grammar rejects is a rejection row marked *no word* (an optional field, as `noSpelling` is), not a new `REJECTIONS` id, and E4 tests the word grammar against those rows instead of deleting a check, since `word.peggy` raises no rejection id (M5, option (a)); medium, not flagged; commit `c8705c0b`. Settled by the orchestrator in P5b (autonomous): J1 of `u1-unassigned.md` (`/th/`…`-n`) gets no reservation row, since the parser accepts it (`zazozon than vowurol.` → `th-and.named`): a difference for the sitting, per decision 5. For the pilot (phases P1 to P4) and its extension (P5a to P5d). The rest of the migration is not planned: it is planned from what P5 finds, after the user's sitting that ends P5d. Replaces `checkable-section-rules.md`, rejected 2026-12-02 after its phase 1 (pilot and probes only; no page or code changed). Decided 2026-12-02 (user), each stated in the [Design](#design):
- Agent summary blocks are generated, not written by hand.
- The word rules, the rows and their witnesses are plain TypeScript objects, so the compiler checks their fields. The lexicon, closed-word and overlay inventories stay CSV.
- The grammar files hold as little code as possible: literals only. A rule that fits no row is a named function whose code sits with its engine; the row lists it by name. At the end, a refactor moves the common ones into the tables.
- Every decision about meaning lives in the grammar files. As much as possible moves into them from the parser, the reader and the solver, which keep only mechanism.
- Each closed word's inventory row gains a job id, the parser's gloss tables move into those rows, and the reader emits the job, not the spelling.
- A slot template is structured objects in the files, and the generated blocks render it as a dense string. The files sit under a new `src/grammar/`, one per owning grammar page in the pilot and one per rule family after it ([decision 6](#how-the-files-divide)). `word-slots.csv` and `constructions.ts` fold into the new rows.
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

**Design authority:** *None* now. P5d carried out the rulings of [decision 3](#what-the-sitting-decided) on discourse-hooks.md and holder.md; the rest of decision 3 waits for the plan for the rest.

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

The pilot's four phases are done: P1 (surveys), P2 (tools), P3 (rows), P4 (engines and blocks). [P5, the extended pilot](#p5-the-extended-pilot), the gate of [decision 4](#whether-the-rest-is-planned) with decisions 5 to 7 folded in, is done too. The migration itself is still not planned: it is planned from what P5 found (`p5-gate.md`), at the user's sitting. The evidence is in the run-state folder, `docs/proposals/run-state/executable-grammar-tables/`: `m1-parser.md` to `m4-matcher-realizer.md` (P1, surveyed at `bb72fba1`), `p3-rows.md` (P3), `p4-engines.md` and `b1-blocks.md` (P4).

### P5, the extended pilot
<a id="p5-the-extended-pilot"></a>

Planned 2026-12-02 at the user's request. It answers four questions the full plan depends on:

1. **Does composition hold?** If the composed wraps broadly fail to give today's rules, the solver part becomes a flat translation table.
2. **What share of rules fits a row, and how many rows per page,** once the decision 2 fields and set-ranging rows exist? This sizes the migration.
3. **Can the rows state rules inside the word?** The pilot's three families are all clause-level; numeric prefixes (`numeric-derivation.md`) are the test.
4. **Is a language change a table diff, and how noisy is the cite check?** The decision 3 rulings for the two pilot pages land through the rows, with blocks live on the pages.

Four phases, P5a to P5d, run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit writes what later phases need into the run-state folder, one file per unit. **The run stops after P5d for the user's sitting**; the orchestrator writes `p5-gate.md` there with the four answers.

Not in P5, left for the full plan: the rest of decision 3 (engine work with no ruling, the matcher bugs, the stale meta text, the class keys, the housekeeping), the other 180 or so entries of `unassigned-reserved.md`, moving the pilot files into family files, the stale-docs unit of decision 7, and making the prose check fail the build.

#### Phases

P5a (fields and surveys), P5b (rows), P5c (engines and views) and P5d (one language change) are done; see the *What … built* sections below. The four answers are in `p5-gate.md` (run-state folder). Nothing in P5 is left; the next step is the user's sitting, then the plan for the rest.

### What P1 found

Each run-state file is surveyed at `bb72fba1` and gives `file:line` for every code entry. Read the sections named here, not whole files.

- **Types.** The P1 sections behind `types.ts` (`m1-parser.md` § Shapes, `m2-reader.md` § 2, `m3-solver.md` § Placeholders and § The wraps, `m4-matcher-realizer.md` § Proposed closed lists) explain its fields; read one only when a row needs the reason for a field.
- **Pair rows need an allow list.** Every pair of frames without a row gives `noRow` today, through about 25 guards (`m3-solver.md` § Pair rows). Composing wraps for every pair would give new pairs a meaning, which the pilot may not do, so a family row also lists the pairs it composes with. This bears on [decision 2](#what-the-sitting-decided).
- **Sets that live only in code** and need inventory entries: `POINT_BACK_HOOKS`, `TIME_HOOKS`, `TIME_JOINS`, `HOLDER_HOST_KINDS`, `isBarStance`, `isZoneStance`, `isWarrant`, `rolePronounRoots`, `arrowRoots`, `HOOK_JOB`, `JOIN_RELATION`, the discourse vowel list (`m1-parser.md` § Shape is data). The join-relations are also already data: 20 `join_relation` rows in `lexicon-overlays.csv`.
- **Coverage.** join-relations.md anchors 6 construction ids and 20 `overlay.*` ids and no rejection id: its rejections raise `blNoHost` (anchored at `clause.md#extra-nouns`), and nothing enforces the partner. discourse-hooks.md anchors no id at all: its rules (`sentence.leftEdge.Hook`, `hookDiscourseStack`, the `hook.*` forms, the `sentenceBefore` discourse slot) cite `hooks.md#discourse-hooks`, so T1's `--page discourse-hooks.md` coverage finds nothing to require. holder.md anchors `word.xFamily.holder`, `holderSeamW` and `holderSeamSpeaker`.
- **Code that stays code** (about 14 solver functions, `m3-solver.md`; the holder over its own host word, `scope.ts:199-203`; two tone marks commuting needs both sides to be one member, which `MemberCase` cannot say; the adjacency in `mayRightBefore`).

### What P2 built
<a id="what-p2-built"></a>

Input for P4; the git log holds the rest.

- **Types.** `src/grammar/types.ts` is the draft of [decision 2](#what-the-sitting-decided): `GrammarFile` (`page`, `file`, `wordRules`, `constructions`, `families`, `everyProgram`, `pairExceptions`), `ConstructionRow` (witnesses `accept`, `reject`, `same`, `differ` inline; `status: "allowed" | "open"`; `cite: { anchor, quote }`), `WordRule`, `FamilyRow` (with `wrap`, `composesWith`, `asks`), `SolverField`, `Wrap`, `PairException`, `EveryProgramRule`, `PLACEHOLDERS`. `SetName` and `JobId` come from `src/grammar/sets.generated.ts`.
- **Sets** (T2). `npm run grammar-sets -- --write` (without `--write`: fails when stale). 59 sets named `closed.<camelKind>`, `overlay.<camelKind>`, `parser.<EXPORT_NAME>`; per set a `…Member` and, with jobs, a `…Job` union (`ParserJoinSeriesJob`); `GRAMMAR_SETS` at run time. `JobId` holds the inventory jobs only (`closed.*`, `overlay.*`). Not exported, so not sets yet: `IMPLIED_SUBJECT_SERIES`, `NAMED_STAND_IN_SERIES`, `STAND_IN_SERIES`, `JOIN_ENDINGS`, `HOOK_VOWELS`, `POS`, `CLAUSE_ROLE_POS`, `RESTRICTOR_CORE`, `CLAUSE_ADVERB_KINDS`, `BAR_OVERLAY_KINDS`, `ZONE_OVERLAY_KINDS`. A unit that needs one of these reports it; exporting it is an orchestrator edit before the wave.
- **Row check** (T1). `npm run grammar-rows -- --check [FILE…]`, `--page PAGE`, `--lint` (the purity lint, `src/lint/grammar-literals.ts`; plain names and spreads of names count as references, not computed values). A plain `reject` text must fail with the row's `rejection`, else its `id` when that is a rejection id, else any error. A quote is compared with whitespace, `*` and `_` removed, inside the anchor's section. Any object with a string `anchor` is checked as a cite. Coverage counts as named: a construction by a row `id`; a rejection by `rejection`, a row `id` or a reject's own `rejection`; a class by `reads.classKey` or a family's `forms[].key`; a pair by a pair exception, a member case's `with` or `composesWith`. Classes come from `CLASSES` and the `interpreter.md` table.
- **Harness** (T3). `npm run engine-diff -- --save | --diff [--only parse,sub,read,solve]`; saved to `tmp/state/engine-diff.json`, full list `tmp/logs/engine-diff.txt`; `--diff` exits 1 on any difference and showed 0 on an unchanged tree. 1961 doc examples (`exampleBlocks` over every page, not the 4094 P1 counted) and 161,569 substituted sentences (deduplicated, doc examples dropped). About 90 s each way (parse 6 s, substitutions 66 s, readings 0.5 s, solver 18 s).
- **Jobs** (J1). The reading text shows `job:<id>` after the key: `link discourse edge:hook job:add "al"`, `detail relation lexReading:joinRelation job:against hun of bluwedal`. A hook link with a row carries only `{ job }`; `an` keeps `series`, `ending`, `gloss`. The jobs reach the reader, which must stay free of Node APIs (the docs site bundles it), through `src/interpret/inventory-jobs.generated.ts` (`npm run inventory-jobs -- --write`; a test fails when it is stale) and the lookups in `src/interpret/inventory-jobs.ts`; the realizer reaches them through `src/interpret/read.ts`, the one interpret module on its import allowlist. The solver's hook sets (`translate-links.ts`) go by job. Now duplicated by the rows, for the parser's gloss tables to drop when the migration is planned: all of `JOIN_RELATION` and the 16 `HOOK_JOB` entries other than `an` (`morph-gloss-tables.ts`).
- **Stale meta sentences**, for when the migration is planned: `interpreter.md:280` (the discourse hook carries its `gloss` …; it now carries `job`); `solver.md` rows 37, 41 and 42 (by `gloss`; now by job); `realizer.md:170` (a join relation on `/ɡ/` as its gloss; now its job's overlay-row gloss).

### What P3 built
<a id="what-p3-built"></a>

- **Rows.** `src/grammar/join-relations.ts` (26 construction rows; `--page join-relations.md` names all 29 ids), `discourse-hooks.ts` (26 rows, among them 6 `open` rows for the `-n` hooks), `holder.ts` (3 construction rows, the `holder` family row, 14 pair exceptions; `--page holder.md` names 18 of 43, the 25 left being seam-word pairs no field can name), `every-program.ts` (28 rows, the solver's `GENERIC` block, cited on `solver.md`), all in `GRAMMAR_FILES`. `npm run grammar-rows -- --check`: 98 rows, 0 findings; `--lint`: 0.
- **Per unit**, in `p3-rows.md` (run-state folder): the differences between page and engine, with repros (input for [decision 3](#what-the-sitting-decided)); the fields each row lacked and the rules that fit none (open decision 2); and the code kept as named functions: `hookJob` (`hook-jobs.ts:129`), `excepted` (`translate-links.ts`), `orderPair` and `isHolderSeamW` (`classify.ts`). E1 to E3 read the section for their engine before they start.
- **Tools.** The row check reads a cite on a meta page when no grammar page has the name (`scripts/grammar-rows.ts`, and `scripts/page-readers.ts` for the read-by blocks), so `every-program.ts` has `page: "solver.md"`. `src/grammar/every-program.test.ts` checks the rows against `translate({readings: []}).program` minus `ownProgram`; `GENERIC` (`translate.ts`) is not exported.
- **Pair direction.** A `PairException`'s `over` / `under` follows holder.ts: `stance.may` over `holder` is MAY as the seam word. R4 had written the same pair the other way round; the orchestrator dropped its copy (`53d96c87`).
- **Harness.** `npm run engine-diff -- --save` was taken at `5a286123`, and no engine changed in P3; P4's orchestrator saves it again before its wave if `tmp/state/engine-diff.json` is missing.

### What P4 built
<a id="what-p4-built"></a>

- **Parser** (E1). `src/parse/enforce-rows.ts`: one check per shape (word, slot, partner) and a registry of named predicates; `holderSeamW`, `hookDiscourseStack` and the discourse-slot `sameRoleSides` are raised from their rows (`isHolderSeamW` kept as a predicate).
- **Scope and reader** (E2). `src/parse/scope-rows.ts` and `src/interpret/read-rows.ts` fill `{ fromRows }` markers in `PROFILES`, `FRAME_KEYS` and `CLASSES` from the rows, keeping each table's keys and order, and fail at load when a marker has no row or two rows disagree. Moved: the `holder` profile (so its 43 pair rows), `xFamily:holder`, the three join-relation class rows and their two token keys.
- **Solver** (E3). `src/interpret/translate-rows.ts`: the kept, withdraw and except hook sets from the `hook.*` rows' `solve`; the holder's view wrap and its MAY pair exception from `holder.ts`; `GENERIC`'s view clashes as every-program rows wrapped by the holder family.
- **Blocks** (B1). `src/grammar/render.ts` and `npm run grammar-rows -- --render PAGE` (blocks in `tmp/logs/grammar-rows-render.md`); the three pages' blocks beside their summaries in `b1-blocks.md`. No page carries a block yet.
- **Counts, fields, kept functions, differences, the stale `interpreter.md:927` sentence and follow-ups:** `p4-engines.md`.

### What P5a built
<a id="what-p5a-built"></a>

- **Fields** (F1, `src/grammar/types.ts`, all optional): `SolverRule.trace`; `FamilyRow.boundaryCells`; `PairSide` (`FrameRef` or `{ anyOf, seam? }`) on `PairException.over` / `under`; `FrameRefRow` and `GrammarFile.frameRefs` (type only); `PREFER_SLOTS` for `preferSlot` (`hook`, `first`, `afterFirstPhrase`, `afterRoles`, `beforeVerb`, `afterVerb`, `last`, `beforeHost`, `afterHost`, `onSeam`); `compare` as `Compare | Compare[]`; `Cites` (a cite or a list; the first is where the row sits) on every row type; `GrammarFile.memberEnglish`; `RowStatus` `allowed | unruled | open | closed`, with `note`, `decision` and `noSpelling` (`RejectionStatus`) on construction rows, word rules and `RuleException`; `Reads.attaches` and `Reads.to`, placeholder `@to`; `TemplateItem` combinators (`choice`, `group`, `optional`, `repeat`, `except`); `ConstructionRow.eachMember`. The six `-n` hook rows are `unruled`.
- **Expansion and check** (F1). `src/grammar/expand.ts`: `expandRows` / `expandFiles`, called by the four loaders and the check; jobs come from `MEMBER_JOBS` (`src/interpret/read-rows.ts`), and the parser's loaders pass none, since `src/parse` does not import `src/interpret`. The check's new kinds `status`, `boundary`, `member`: an `open` row needs a note, a `closed` one a `decision` on `design-decisions.md` (a D-id or an anchor); a status row needs a rejected witness or `noSpelling`. `npm run grammar-rows -- --statuses`: 154 of 154 rejection ids carry no status yet (list in `tmp/logs/grammar-rows-statuses.txt`). `expand.ts` is exempt from the literals lint.
- **Family rows** (R9). `say.ts` (the `say` family row, 2 pair exceptions) and `hinge.ts` (the `hinge` row with members `if` and `because`, 3 exceptions), `may.ts` (1 exception, no family row); 106 rows in 7 files, cited mostly on `solver.md`'s translation table. No engine reads them. Per pair: holder × MAY two exceptions (in `holder.ts`); holder × say and holder × hinge compose; MAY over say, MAY over *if* and *because* over MAY compose but cannot be stated (`composesWith` takes families only); say over MAY and say over a hinge are `data`; MAY over *because* (5 rules), *if* over MAY (2), *if* over say (2) are exceptions; *because* over say is `noRow`; MAY inside a condition cannot be stated.
- **Fields missing** after P5a: added before P5b's wave ([what P5b built](#what-p5b-built)).
- **Surveys.** `m5-numeric-prefixes.md`: the rules with `file:line`, the worklist (4 word rules, 11 construction rows, 5 reservation rows, 3 with no row), and differences D1 to D10 (the page allows one digit, `-l -m -n -r` endings and three markers, while the parser takes more digits, decimals, stacked markers, `-rl`-type endings and `/th/`; the 7 open cells of `unassigned-reserved.md` § Numeric prefixes parse; the reader's `xFamily:numeric` row is never reached; the solver drops the number). `u1-unassigned.md`: the three families' entries (J1, J2, H1, H2, K1 to K3, none accepted today) and the census (192 entries: 101 open, 14 unmarked number cells, 77 closed; 93 name a rejection id, 19 give no word, 20 have no spelling; 65 of 154 ids named by no entry).
- **Differences for the sitting** (logged, not settled): M5's D1 to D10; *if* over a say word, where `solver.md` writes the back rule with `a` and the engine uses the say word's own answer (R9; the row follows the engine). The D-56 and pointers-in-a-seam examples now use the host `theyom` (`78b553bf`), since `theyem` is no host and gave `resumeUnbound`.

### What P5b built
<a id="what-p5b-built"></a>

Counts, the share that fits, the fields still missing and the differences for the sitting: `p5b-rows.md`; per unit, `r5-join-relations.md` to `r8-numeric-prefixes.md` (run-state folder).

- **Fields** (`types.ts`, all optional): `noWord` (in `RejectionStatus` and on `RuleException`: the rule gives no word and raises no rejection id; it stands in place of `rejection`; the check holds each plain reject to failing with no id, on a status row or a ruled one); `WordRule.rejection` optional; `ConstructionRow.memberId` (a set row's member id template, `overlay.{member}.g`; `expandRows` fills it); `Slot.body` and `NumberBody` (markers, digit count, tails, decimal, percent, groups); `TemplateScope` `word` with `TemplatePosition.spell`, `root`, `body`; `Reads.values` (a partial record) and `Reads.label`; `PairException.in` (`condition` / `outcome`); `MemberRow.wrap` and `composesWith`; `FamilyRow.composesWith` as `FrameRef[]`; `forms[].inShortReply`; `Wrap.term`. The row check reads a `decision` that is a D-id as a row of the `design-decisions.md` table.
- **Rows.** `join-relations.ts`: two set rows `overlay.joinRelation.g` / `.h` give the 20 member rows; `reads.attaches` (`noun` on `g`, `clause` on `h`); the reservation row `reserved.wJoinRelation` (`noWord`). `discourse-hooks.ts`: the left edge as one combinator template with three cites; `sentence.hookUnit.SecondHook`; the set row `hook` (8 members), 8 members written out with `reads.to: "sentenceBefore"`; `reserved.discourseStackedR`, `reserved.discourseZoneHooks`; the six `unruled` rows unchanged. `holder.ts`: `holder` over `{ anyOf: [stance.may, stance.channel], seam: true }` (scope order; `VIEW_MAY` in `translate-rows.ts` still finds plain `stance.may`), 7 `boundaryCells`, `compare: ["byReferent", "byRoot"]`, 5 `frameRefs` (read by no loader yet), `trace: "Id"` on its holds rules, three seam-pair rows, four reservation rows (K1 to K3). `every-program.ts`: `trace` on its 12 rules with twins; `every-program.test.ts` maps each `fired` / `used` line to its row. `numeric-prefixes.ts`: 10 word rules and 30 construction rows (M5's worklist; ids `word.xFamily.numeric`, `numeric.*`).
- **No loader changed**; the harness was saved at `2fcf4b29` and is unchanged after the merge.

### What P5c built
<a id="what-p5c-built"></a>

Per unit, the reports are in the git log; `u2-unassigned.md` (run-state folder) compares each generated entry with the hand-written one it replaced.

- **Pairs** (C1, question 1). `src/interpret/translate-pairs.ts`: a frame's `FrameRef` from `frameRefs` (now with `say` and `hinge` lines; a hinge by the member its gloss gives), then the pair exception, then `composesWith` from either side, else no row; `conditionRule` reads the `in: "condition"` rows for MAY inside a condition. Composed (5): holder over say, holder over hinge, MAY over say, MAY over *if* / *only if* / *iff*, *because* over MAY. Exception or no row (22), among them the new hinge members `only-if` and `iff`, *only if* over *because* (Because 13), four `in: "condition"` rows, seven hinge rows marked `in: "outcome"`, and seam MAY over a hinge (`noRow`, `holder.ts`). Kept as code (4): say or hinge over the holder (`wrapOf`); guards on three frames at once (MAY + holder + hinge, MAY + *because* + a third, carried MAY, `sayData` / `sayOut` with MAY); *because* under a say wrap (a wrap-shape test). The 23 seam-word pairs were probed and all stand. The new templates match the solver's program dumps; the say-pair templates write `C` / `S` where the solver writes `P`, since `P` is a say field. **Composition holds wherever a row can state it.**
- **Numeric prefixes** (E4, question 3). `src/parse/numeric-rows.test.ts` runs the word grammar against the rows: each accept parses to an `xFamily: "numeric"` word, each plain reject of the 9 `noWord` rows throws `WordParseError`. `numeric.spelledBody`, `numeric.ending` and `numeric.stem` carry `noWord`. No code moved or deleted (the word grammar raises no rejection id); no predicate. Not done, for the full plan: `noWord` on the five rows whose plain rejects are boundary witnesses (`word.xFamily.numeric`, `numeric.approx`, `numeric.body.void`, `numeric.body.zeroExponent`, `numeric.reserved.rankZeroMagnitude`).
- **Unassigned page** (U2). `npm run unassigned-rows -- --render | --write | --check | --taken FORM` (`src/grammar/render-reserved.ts`, `scripts/unassigned-rows.ts`; the build runs `--check`, the scoped check does not): 13 rows in 7 blocks, grouped by family and first cite (else the decision anchor), placed on the page's sections by `PLACEMENT` in `render-reserved.ts`; a row no key places fails. The hand entries they replace are gone, except `zwazuduyexual`, which no row holds. What the rows lose: the shape in words and the advice (*Resume the person instead*); a closed entry shows only its decision link.
- **Blocks** (B2). Rows find their page from their cite; `GrammarFile.page` is gone; a bare cite is an error. `npm run grammar-rows -- --render [PAGE…] [--write]` puts each block, one HTML comment (`<!-- grammar-rows (generated: …)` to `-->`), beside its agent summary: 20 blocks on 8 pages, 11 on no grammar page (meta pages, no cite) counted and not placed. The build runs `grammar rows` (`--check --render`); `changed-scope.ts` counts a stale block as expected when a change touches `src/grammar/` or an inventory CSV and not the page.

### What P5d built
<a id="what-p5d-built"></a>

Counts per ruling, the cite-noise and prose-check figures, and the new differences for the sitting: `p5-gate.md`; the prose findings table: `l1-prose.md` (run-state folder).

- **Discourse hooks** (D1). The six `hook.<v>n` rows are rejection rows (`discourseHookCall`, status `open`) at the front, after a clause join and after a linker; `hookBeforeJoin` rejects a hook right before a clause join (status `allowed`, with a cite); a hook right after a linker is a discourse hook (`afterLinker` in `hook-jobs.ts`); a second hook after a join reads as a discourse link; calls may come before or after the hook (the page loosened). Engine: `enforceHookSlot` loops over `DISCOURSE_CALL_ROWS`, and the `clauseCoord` case checks a clause's last hook through `enforceSlotRow` (`enforce-structure.ts`). Tests: `src/parse/discourse-hook-rulings.test.ts`.
- **Holder** (D2). `holderHost` rejects a seam on a `/th/` overlay stance that is no host (`seamHosts`, `isNonHostSeam` in `classify.ts`, a predicate on the row); `holderTwice` is a partner row read clause-wide (`enforce-rows.ts`, `seam: "x"`; `enforceHolderClause` in `enforce-holder.ts`); `HOLDER_HOST_KINDS` is `evidential`, `may`, and the open reservation row `reserved.holderHostNotional` holds NOTIONAL. Tests: `src/parse/holder-rulings.test.ts`.
- **Prose check** (L1). `npm run grammar-rows -- --prose PAGE…` (`src/lint/grammar-absolutes.ts`), report-only, list in `tmp/logs/grammar-rows-prose.txt`; not in the build.
- **Left for the plan for the rest:** making the prose check fail the build; the code the rulings left unreachable (the reader's no-row hook fallback, the realizer's holder-on-notional path); `holderHostForms` / `holderGrades` reading `HOLDER_HOST_KINDS` (`src/root-tails.ts`, `src/lexicon-place.ts`; D2 suggests every `/th/` overlay form); `src/interpret/read.test.ts` is 11 lines over the 1500-line ceiling and wants a split.

### What the sitting decided
<a id="what-the-sitting-decided"></a>

Decided by the user 2026-12-02, all three recorded only: nothing below is carried out yet. [P5](#p5-the-extended-pilot) carries out the fields, the refit, the composition test and the rulings on the two pilot pages; the plan for the rest ([decision 4](#whether-the-rest-is-planned)), written after P5's sitting, carries out what is left. Repros for every item are in `p3-rows.md` and `p4-engines.md` (*Differences*) and the P1 surveys; recheck each before acting on it.

**Decision 2, the fields.** `types.ts` gains:

- a trace id on `SolverRule`, from which the `fired` / `used` twins are built;
- boundary cells on `FamilyRow` (the 7 cells E2 left in code);
- a wider `PairException`: a side can name an *or* list, the member carrying the seam, or less than a whole family; `over` / `under` follow scope order (this reverses holder.ts's `stance.may` over `holder`, [pair direction](#what-p3-built));
- a frame → `FrameRef` mapping, so the pair guards read `composesWith` and the `noRow` exceptions;
- a closed vocabulary for `preferSlot`;
- `compare` as an ordered list (by referent when both sides resolve, else by root);
- more than one `cite` per row;
- English for parser-set members (the host forms `theyom`, `thebam`, `thomam` in a block);
- a status for rejection rows, in place of `allowed`;
- `Reads` fields for where a `g` / `h` detail attaches and for a discourse link's `to`, with a placeholder for it.

`SlotTemplate` gains a small set of combinators: choice, repeat, optional, group and exclusion, enough for the left edge, and no more. Each job of a construction gets its own row id (the second slot of `sentence.hookUnit.Hook` is its own row). The seam-word pairs (25 on `--page holder.md`) are counted once stance and notional rows exist. Kept as named functions, no field: `isHolderSeamW`, `orderPair`, `hookJob`, `excepted`, `wrapOf`, `holderOf`. Realizer fields (a realizer gap, the `(named)` mark) wait, as the realizer keeps its code in the first plan.

**Decision 3, the differences**, by pattern. Each change to what the parser accepts lands with its page edit and, for a rejection, its `unassigned-reserved.md` entry:

- **Reject, as the page says:** `aon`, `aen`, `an`, `on`, `en`, `un` at the front of a sentence and after a clause join (the six `open` rows become rejection rows); a seam on a non-host (`thagom`, `them`), so the *only* claim gets its reject witness; two holders in one clause; NOTIONAL as a holder host (`HOLDER_HOST_KINDS`), listed *open* in `unassigned-reserved.md` (no reading yet).
- **Loosen the page:** a hook before vocatives and interjections (`al yazozon …`) reads the same as after them, and the page allows both orders.
- **Hooks elsewhere:** after a linker (`xahom al …`) a hook is a discourse hook; before a clause join (`… vowurol al xam …`) it is rejected; a second hook after a clause join is allowed, as at the front.
- **Engine work, no ruling:** solver rows for what the page gives a meaning and the engine leaves `noRow` (holder over a second channel, PLAN, a sake, *although*, an attitude; a later clause's hook; a written act word, `yal zazozon vowurol.`; the *or* rows inside a holder's view).
- **Matcher bugs:** the matcher compares a holder (by root, m31) and a discourse hook, so `al zalazun vowurol.` no longer answers `yel zalazun vowurol.`.
- **Engines follow the pages and meta docs:** a carried holder reads the same as a stated one (a `same` witness); `er al` covers `al er` (`interpreter.md:229`); `-n` on a join-relation does not read as `(named)`; a logged channel value keeps the ending a question keeps; two holders are no longer ordered by `DEFAULT_ROW` text order once they are rejected.
- **Stale text, fixed to the engine:** the `hookDiscourseStack` message; `solver.md` MAY rows 15 and 16 (the `neg` line goes: the choice rule already leaves `T` open), *Holders* row 4 if the *or* rows stay unbuilt; `realizer.md` rows 73 and 141 (`unpairedSpan`); `interpreter.md:927` (new text in `p4-engines.md`), with the P2 stale sentences.
- **Class keys:** where the rows and `constructionKey` disagree (`hookJob:discourse` / `unit:hook`; `edge:hook` / `wordFamily:hook`), the rows win.
- **Housekeeping:** the realizer gains a rule for a join-relation without its partner; the `/th/` → `joinRelationH` path (`tokens.ts:446`) goes, as no overlay row has `th`; the four `boundJoinTail` ids move to the page that teaches them.

<a id="whether-the-rest-is-planned"></a>**Decision 4, the rest is planned**, with a gate before any more pages move:

1. Add the decision 2 fields and refit the pilot rows, then measure again the share of rules that fit a row.
2. Make the pair guards read `composesWith` and the `noRow` exceptions, so every pair is decided by composition (only holder × MAY is tested).
3. If composition broadly fails, the solver part shrinks to a translation table written as data, without composed wraps.

Then the migration by engine and in batches ([Migration](#migration)). Blocks go beside the summaries, not in place of them (37 facts only in the blocks, 68 only in the summaries).

### What the second sitting decided
<a id="what-the-second-sitting-decided"></a>

Decided by the user 2026-12-03, on the agent's recommendations, recorded only: nothing below is carried out yet. The plan for the rest carries it out. Repros are in `p5-gate.md` and `l1-prose.md` (rechecked 2026-12-03); recheck each before acting on it.

**The prose check stays**, and does not fail the build as it is (25 of 42 sentences were noise).

- **Sticky verdicts.** Each sentence with an absolute is judged once: *backed*, *missing row* or *noise*. The verdict is recorded beside the rows. The build then fails only on an absolute with no verdict, that is, a new or reworded sentence. Until that exists, the check is a report run when a page migrates.
- ***no* stays in the word list:** leaving it out drops 13 noise lines and loses two of the six missing rows.
- **It runs the lexicon check,** so a form that parses only as an unlisted compound does not count as accepted.

**The P5d differences:**

- **Hope with `theguyom`** (holder.md:353): no new rule; the page holds. `theguyomazozon` reads as an unlisted compound (`eguyo+m+azozo`), not a holder, and the build refuses that in docs. The sentence's verdict is *backed*, not *disagreement*.
- **`-n` is never a seam** (holder.md:105): the same case (`theyonazozon` is `eyo+n+azozo`); the page holds, and a witness backs the sentence.
- **A hook that ends its clause** (`zazozon vowurol bazozon al.`) is rejected: `hookBeforeJoin` extends to the end of the clause, a hook with nothing on its right. The `-r` exemption stays, since a resume hook points back.
- **`xam ur bazozon …`** is rejected as `hookResumeNoun`, as at the front: the page's rule already says so, and the check did not run after a join (a parser bug, no ruling).
- **A second discourse hook** gets a solver rule, at the front and after a join (engine work, no ruling).
- **`holderHostForms` and `holderGrades`** guard every `/th/` overlay form, as D2 recommends, so no future root collides with `holderHost`.
- **Unreachable code:** the realizer's holder-on-notional path goes; the reader's no-row fallback for a hook becomes a thrown error, so a hook with no row fails loudly.

**Differences of P5a and P5b** (`m5-numeric-prefixes.md` § Differences seen; `p5b-rows.md`; `u1-unassigned.md`):

- **Numeric prefixes, allowed on the page:** more than one digit (D1) and decimals (D2, the decimal part).
- **Numeric prefixes, rejected:** the `-rl`-type endings (D5: the gloss drops them) and the seven open cells of `unassigned-reserved.md` § Numeric prefixes (D6), which stay open there.
- **J1:** `/th/`…`-n` on a join (`zazozon than vowurol.` → `th-and.named`) is rejected, as its `unassigned-reserved.md` entry says; it gets its reservation row.
- **No ruling needed, the plan carries them out:** `uor` raises `stackedHookResume`, not the page's `hookDiscourseStack`; D-56's spelling uses `theyem`, no holder host (`design-decisions.md`, `unassigned-reserved.md`); the hand entry `zwazuduyexual` that no row holds.

**Design points P5 raised:**

- **Where a slot rule runs.** The row types gain a closed vocabulary of positions (the left edge, after a join, after a linker, the end of a clause) and a clause-wide scope: six of the eight P5d rulings needed engine lines for want of it. The plan's first phase surveys every position the parser's enforce rules test, so the list is closed from the code, not guessed.
- **The word grammar.** The rows check `word.peggy` and do not drive it, in this plan: driving it means generating the grammar.
- **What a row does not point to** (a cheat-sheet row, `realizer.md`, `solver.md` and five tests in P5d): no field; the failing build finds them.
- **Reservation rows gain an optional advice field,** so the generated `unassigned-reserved.md` entries keep what the hand entries said (*Resume the person instead*; `u2-unassigned.md`).

## Open decisions

None open.

### Decided after the second sitting
<a id="decided-after-the-second-sitting"></a>

Researched 2026-12-03 at the user's request (one research unit each) and decided by the user the same day, recorded only: nothing below is carried out yet. The user took each recommendation, and ruled on the bare `+eN` (allowed).

### Numeric prefix bodies and role letters
<a id="numeric-prefix-bodies-and-role-letters"></a>

What is left of D2 to D4, D9 and D11 after the second sitting. Shared evidence: `numeric-derivation.md:73` defines the prefix's number as *the same marker vowel and digit or digitless exponent as a free number*, and `:64` says the word can be used *in any role*. The page's one restriction on purpose was one digit (`:96`, `design-decisions.md:207`), which the second sitting lifted. No decision covers percent, the group separator, stacked markers or `/th/` on a prefix; D-61 alone touches a prefix body (exponent and percent on `_` are closed *in free words and numeric prefixes*). Probes are from one research unit, 2026-12-03 (42 forms); recheck before acting.

Each part either teaches a form or rejects one a learner might reach for. The choice in every part follows one rule: the prefix takes a free number's body wherever that body gives the kind a reading, and a body with no kind reading is an open reservation row.

**1. Percent and the group separator** (the rest of D2).

- `the`: `zragethemomomoxezuyol` → `3,000` and `zrebadothegexohahal` → `_12,3` (code fields) parse. `zragethegexezuyol` → `3,3` also parses, though its free twin `gragethegel` is rejected under D-91 (a later group needs three digits): the prefix skips a check the free number has.
- `yo`, `yu`: `zrageyoxezuyol` → `3yo`, `zrageyuxezuyol` → `3yu`; `zrebayoxezuyol` is no word, so D-61 holds.
- Options: (a) allow all three; (b) reject all three; (c) allow `the` and `yo`, reject `yu`.
- **Decided: (c).** `the` is only how a long body or a code's fields are spelled, so it follows from allowing more digits, and the prefix inherits D-91. `yo` is a portion of the kind (*half-truth*), which a learner would reach for. `yu`, percentage points, is a change on a scale and gives a kind no reading.

**2. Stacked markers** (D3). `stacked-markers.md:53-68` teaches four stacks, and all four parse as prefixes: `zruobaxezuyol` → `1st-from-end`, `zruebaxezuyol` → `negative-label-1`, `zruabaxezuyol` → `plus-minus-1`, `zroebaxezuyol` → `_1` (a date; the gloss drops the date mark the free word shows).

- Options: (a) allow all four; (b) reject all four, as the page lists single markers only; (c) allow `ruo` and `rue`, reject `rua` and `roe`.
- **Decided: (c).** `ruo` and `rue` are the rank and code senses the page already teaches, with a modifier (*the last draft*, *item −1*). An error bound on a part count has no kind reading, and a date needs its fields and glosses wrong today.

**3. Exponent bodies the page does not list** (D4). Each is taught as a free number and parses the same way as a prefix: `zrawubayazaxaram` → `5e-1` (`digitless-exponents.md:170`), `zrubawaxazulam` → `-1e` (`special-values.md:473`), `zrobawuxazulam` → `#1e-` (`special-values.md:522`), `zrebawaxazulam` → `_1w` (a letter code, `number-markers.md:320`; this is what D-61 says, not a collision), `zrawagexolamal` → `+e3` (*thousands*, `digitless-exponents.md:223`).

- Options: (a) allow all; (b) reject all; (c) allow all but the bare `+eN`, which sits beside the seven rejected cells (`+e0`, `-e-3` …).
- **Decided: (a),** the bare `+eN` included (the user's ruling; the agent's lean there was low). The page teaches a digit with an exponent as the scientific spelling of a part count, hyperbole with any sign, letters in a `_` code, and a bare positive exponent as *thousands of* a kind: a positive exponent has no *as-if* reading to collide with. The seven open cells stay rejected.

**4. `/th/` and the other role letters** (D9, D11).

- D11 needs no ruling: `/w/` and `/y/` have rows in every role table of the page, `bl-` is named at `:96`, and the failures were ordinary placement errors (`yrobaxobewom.` and `xragexezuyol zazozon vayebel.` parse). The page gains a `gl-` and an `x` example.
- D9: `thragexezuyol` → `th-3-percent-likely-x-speech`, `throgexezuyol` → `th-3rd-hand-x-speech`: a free number's stance label leaks onto a content word, a wrong gloss.
- Options: (a) allow it as any content word on `/th/` (`th-three-x-speech`), with no row or sense of its own, and fix the gloss; (b) allow it and give it a `/th/` row with a stated sense; (c) reject `/th/` on a numeric prefix.
- **Decided: (a).** The page says *any role*, and rejecting would ban a form for a gloss bug. No natural example was found, so a row with its own sense would teach a reading nobody has asked for.

**Engine work, no ruling:** D7 (the reader's word key points at `xFamily:numeric`); D10 (a gloss label for each allowed body, with the two gloss bugs above). D8 (the solver drops the number and `mx`) needs a term shape chosen, a solver design choice for the plan, not a language ruling.

### *if* over a say word
<a id="if-over-a-say-word"></a>

For a condition hinge whose outcome is a say word, `solver.md:137` writes the back rule with the constant `a` (answer *allow*): `holds(neg(Cond)) :- fits(S, o(Id)), holds(neg(say(W, P, R, a, E, S))), on(Id).` Its forward rule has the variable `A`. The engine (`wneg`, `src/interpret/translate-conditions.ts:225`) denies the say word's own term, so its own answer, and the rows follow it (`src/grammar/hinge.ts:49`, and 79, 90, 92 for *only if* and *iff*).

- **The two agree on the page's example,** an *allow* outcome (`zalazun vezuyol. thohem blarth zazozon vowurol hwuval.`): with a ban added both clash, as the test at `src/interpret/solve.test.ts:488` expects.
- **The constant is wrong for a *forbid* outcome.** With `zalazun vezuyol. thohem blarth zazozon vowurol hwuvul.` and then the ban `zazozon vowurol hwuvul.`, the engine reports no clash, which is right: the ban confirms the outcome. With `a`, the denied permission that the ban produces (row 8) would deny the condition and give a false clash.
- **The sibling rows use the say word's own answer:** the forward rule, the binder over say (`solver.md:138`, *for every answer*), and say over a hinge or MAY.
- No grammar page speaks of *if* around a say word (`permission-consent.md`, `causation.md`; one grep each).

Options:

- **(a) Fix `solver.md` to the engine:** `a` becomes `A` in the back rule of line 137. No code or row changes.
- **(b) Change the engine and the four `hinge.ts` rules to the constant:** brings in the false clash above.
- **(c) Restrict the back rule to *allow* outcomes in both:** the same verdicts as today, with more code.

**Decided: (a).** The engine's rule equals the page's on the page's own example and is the only sound one for the other answers. This is stale text fixed to the engine, as in [decision 3](#what-the-sitting-decided), so it needs no ruling on the language.

### Decided after the sitting
<a id="decided-after-the-sitting"></a>

Decided by the user 2026-12-02, recorded only: nothing below is carried out yet. All of it bears on step 1 of [decision 4](#whether-the-rest-is-planned) (the refit) and its gate. [P5](#p5-the-extended-pilot) carries it out for the pilot families and numeric prefixes; the plan for the rest, written after P5's sitting, carries out the remainder.

<a id="unassigned-forms-in-the-rows"></a>**Decision 5, unassigned forms in the rows.** `unassigned-reserved.md` migrates into this format, as option (a).

- **(a) Rows in the schema, the page generated (chosen).** Each entry becomes a rejection row, or a `RuleException` on a word rule, in the file of its rule family. It carries `status: "open" | "closed"`, a `note` (why it stays open) or a `decision` (the `design-decisions.md` anchor, checked by the build), and the entry's example spellings as `reject` witnesses. `unassigned-reserved.md` keeps its path and becomes a generated view grouped by subsystem; the drill guard reads the rows. What this adds over today: every listed spelling is proved rejected on each build (nothing checks the page now), and every one of the 154 rejection ids must carry a status, so the inventory is complete by construction. Decision 3's *lands with its `unassigned-reserved.md` entry* becomes *the row is the entry*.
- **(b) A page of its own in the format (not chosen):** one `src/grammar/unassigned.ts` holding all of them. Simpler to move, but an open cell then sits away from the rule that rejects it, and the two can drift again.

With it:

- **Two meanings of `open`.** First fill uses `open` for *accepted with no real reading*; the unassigned page uses it for *rejected, no reading yet*. The first-fill status is renamed (`unruled`) and must reach zero; `open` and `closed` keep the unassigned meaning.
- **No page cite.** Grammar pages teach defined readings only, so a reservation row has no page sentence to quote: `note` or `decision` stands in place of `cite`.
- **Entries with no spelling** (a new tone mark; forced possessives on a sake) take a row with no witness, marked so, or stay in a short hand-written tail of the generated page.
- **Entries the parser accepts today**, if the migration finds any, are differences for the user, as in decision 3.

<a id="how-the-files-divide"></a>**Decision 6, how the files divide.** By rule family, option (a): one file per owning grammar page follows the learner's sittings, not the grammar. This replaces *one per owning grammar page* in the Status list and in [the files](#the-files).

- **(a) One file per rule family; each row names its own page (chosen).** A file holds the rows that share an inventory set or a frame family (all hooks; all joins with the join-relations; the knowing frames with the holder), split only at the [file size limit](../../meta/code-layout.md). `GrammarFile.page` goes. A row's cite already names a page (`holder.ts` cites `notional.md` and `same-role-words.md`), so blocks and `--page` coverage group rows by cite anchor, and moving a sitting changes cites, never files. The pilot already strained the page rule: `discourse-hooks.md` anchors no id because its rules cite `hooks.md#discourse-hooks`; the four `boundJoinTail` ids sat in the wrong page's file; `every-program.ts` names `solver.md` as its page.
- **(b) Keep one file per page (not chosen).** A restructure of sittings then moves rows between files, and a family row has to pick one of the pages that teach it.

Refit under (a): `discourse-hooks.ts` joins a `hooks.ts`, `join-relations.ts` a joins file, `holder.ts` a knowing file, when those families migrate; nothing moves before.

**Decision 7, three additions to the plan for the rest.**

- **A word-internal family joins the gate.** The pilot's three families are all clause-level. Before any more pages move, one family of rules inside the word (numbers, numeric prefixes, compounds or role compounds) goes through the rows, so the fields are tested on tokenizer-level rules, where many unassigned entries live (*Parser: no word*).
- **A row can range over a set.** In `join-relations.ts`, 20 of the 26 rows are one per member and letter, citing the same ten table lines. The refit lets one row cover a set and take each member's gloss and job from the inventory, as the design's *broad rules, not a cell per combination* asks.
- **A unit for the docs the migration makes stale:** the `AGENTS.md` rule *parser changes ship with grammar changes*, the drill guard in `drill-generation.md`, and the *How to use* table of `unassigned-reserved.md`.

## Later, not planned

Split off 2026-12-03 (user), each to an idea under `docs/proposals/ideas/`. This file plans none of it.

| Idea | Holds |
|---|---|
| `grammar-tables-first-families.md` | **The next step.** Only work that leaves every engine's output unchanged: the survey of positions, the new fields ([second sitting](#what-the-second-sitting-decided)), the refit of the pilot rows, the first one or two rule families with their unassigned entries and prose verdicts, the stale docs and meta text, and the code the rulings left unreachable. It ends at a sitting |
| `pilot-ruling-leftovers.md` | The rulings that change an output: the two hook rejections and J1, the solver rows the pages promise ([decision 3](#what-the-sitting-decided), *engine work*), the matcher bugs, *engines follow the pages* |
| `numeric-prefix-bodies.md` | The numeric prefix rulings ([decided after the second sitting](#decided-after-the-second-sitting)), with D7, D8 and D10 |
| `grammar-tables-later-batches.md` | The families after the first one or two, a proposal per batch, and the closing refactor |
| `grammar-tables-realizer.md` | The realizer reading the rows |
| `word-grammar-from-rows.md` | Rejection ids for words, and `word.peggy` generated from the rows |
| `agent-summaries.md` | Carried from the rejected plan (A1 to A5): the dump, the published agent files, the English helper prompt, retie inside summaries and blocks, telling agents to read them |
| `page-checks.md` | Carried from the rejected plan (C1 to C5): translation index, Fix it sentences, expected failures, page shape, term order |

The suggested order is in `TODO.md`.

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
- **A grid for learners**, and any change to grammar prose in P1 to P4. P5 changes only the sentences D1 and D2 name, and adds generated blocks.
- **The realizer's code.** It is checked against the preference fields and rewired to read them in a later plan that nobody has written; the idea `reading-realizer.md` holds it as an open question. `realizer-gaps.md` is a separate plan for the realizer's grammar gaps and edits files this one moves (`constructions.ts`, the gloss tables), so it runs first.
- **Claritish and recipe pages.** They add no forms.
