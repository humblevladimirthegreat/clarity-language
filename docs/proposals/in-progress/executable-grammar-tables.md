# Grammar as executable tables

**Status:** IN PROGRESS, 2026-12-02. P1 (measure) done 2026-12-02: the four surveys are `m1-parser.md`, `m2-reader.md`, `m3-solver.md` and `m4-matcher-realizer.md` in the run-state folder. P2 (tools) done 2026-12-02 (`faf773bd` to `9e2f354e`): `src/grammar/types.ts` and `index.ts`, the job ids on the inventory rows, T1 to T3 and J1 ([what P2 built](#what-p2-built)). P3 (rows) done 2026-12-02 (`5a286123` to `522d2149`): the four grammar files hold 98 rows, and `p3-rows.md` in the run-state folder lists each unit's differences, missing fields and kept code ([what P3 built](#what-p3-built)); P4 (engines and blocks) done 2026-12-02 (`434202ee` to the consolidation): the parser, the scope stage, the reader and the solver take their pilot rules from the rows where a field holds them, with every output unchanged (`engine-diff` 0, `sweep` no change), and `grammar-rows --render` writes the blocks; `p4-engines.md` and `b1-blocks.md` in the run-state folder give the counts, fields, kept functions and differences ([what P4 built](#what-p4-built)). **The pilot is done.** Open decisions 2 to 4 settled by the user at the sitting, 2026-12-02 ([what the sitting decided](#what-the-sitting-decided)): the fields, the rulings on the differences, and that the rest is planned, gate first; recorded only. **P5, the extended pilot, planned 2026-12-02 at the user's request** ([P5](#p5-the-extended-pilot)): four phases, P5a to P5d, ending in a second sitting. P5a (fields and surveys) done 2026-12-03 (`5794f463` to the consolidation): the decision 2 fields, row statuses and set-ranging rows; family rows for say and the hinge; the surveys `m5-numeric-prefixes.md` and `u1-unassigned.md` ([what P5a built](#what-p5a-built)). Next is P5b. Decisions 5 to 7 settled by the user 2026-12-02, after the sitting ([decided after the sitting](#decided-after-the-sitting)), recorded only: `unassigned-reserved.md` migrates into the rows and becomes a generated page; the files divide by rule family, not by page, each row naming its own page; and the plan for the rest gains a word-internal family in the gate, rows that range over a set, and a unit for the stale docs. Open decision 1 settled by the user 2026-12-02 (option (d) for the join-relations, (a) for the discourse hooks) and landed in `faf773bd`: 16 `discourse-hook` rows in `closed-words.csv` (no row for `an`, which no page teaches at the front, so it keeps its gloss), and a `job` column on the overlay file's 20 `join_relation` rows. The hooks are in the flashcard deck, not on the closed-words cheat sheet: that sheet shows only the `pronoun` and `linker` kinds (`SHOWN_CLOSED_KINDS`, `cheat-sheet-blocks.ts`), and adding a kind to it is left to the user. **Decided by agent:** 2026-12-03, a numeric prefix the word grammar rejects is a rejection row marked *no word* (an optional field, as `noSpelling` is), not a new `REJECTIONS` id, and E4 tests the word grammar against those rows instead of deleting a check, since `word.peggy` raises no rejection id (M5, option (a)); medium, not flagged; commit `c8705c0b`. For the pilot (phases P1 to P4) and its extension (P5a to P5d). The rest of the migration is not planned: it is planned from what P5 finds, after the user's sitting that ends P5d. Replaces `checkable-section-rules.md`, rejected 2026-12-02 after its phase 1 (pilot and probes only; no page or code changed). Decided 2026-12-02 (user), each stated in the [Design](#design):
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

**Design authority:** for P5d only, the rulings of [decision 3](#what-the-sitting-decided) on two pages. Newly rejected: `aon`, `aen`, `an`, `on`, `en`, `un` at the front of a sentence and after a clause join; a hook before a clause join; a holder seam on a non-host; two holders in one clause; NOTIONAL as a holder host. Newly read as a discourse hook: a hook after a linker, and a second hook after a clause join. No meaning of an accepted form changes otherwise. *None* for P1 to P4 and P5a to P5c. No form is newly accepted or rejected and no meaning changes: the harness in P2 holds every engine to its output of before. One record changes shape on purpose: the reader gives a discourse hook and a join-relation by its job id, not its spelling (J1). A disagreement the pilot finds between a page and an engine is logged for the user and changes nothing.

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

The pilot's four phases are done: P1 (surveys), P2 (tools), P3 (rows), P4 (engines and blocks). Next is [P5, the extended pilot](#p5-the-extended-pilot), which is the gate of [decision 4](#whether-the-rest-is-planned) with decisions 5 to 7 folded in. The migration itself is still not planned: it is planned from what P5 finds, after the sitting that ends it. The evidence is in the run-state folder, `docs/proposals/run-state/executable-grammar-tables/`: `m1-parser.md` to `m4-matcher-realizer.md` (P1, surveyed at `bb72fba1`), `p3-rows.md` (P3), `p4-engines.md` and `b1-blocks.md` (P4).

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

- **P5a, fields and surveys:** done ([what P5a built](#what-p5a-built)).
- **P5b, rows (wave: R5, R6, R7, R8).** *Before the wave* the orchestrator adds to `types.ts` any field M5 or U1 found missing, among them the *no word* mark of the decision on the Status line and the fields listed under [what P5a built](#what-p5a-built) (*Fields missing*), adds an empty `src/grammar/numeric-prefixes.ts` to `GRAMMAR_FILES`, and runs `npm run engine-diff -- --save` and `npm run sweep -- --save` (one commit). Each unit has one grammar file; only R7 edits loaders. A loader that breaks on R5's, R6's or R8's rows is reported, not edited. After the merge the orchestrator writes `p5b-rows.md`: rows per page before and after, and the share of each page's rules that fits a row (question 2). Cut here because P5c's engines read these rows.
- **P5c, engines and views (wave: C1, E4, U2, B2).** C1 has the solver files and the three family files of R9, E4 the parser files M5's worklist names, U2 two new files, B2 the row tools. The orchestrator checks the lists against the code before the briefs (`npm run -s deps -- --importers FILE`). *After the merge*, each as a commit of its own ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)): the `page:` line leaves each grammar file, with the field (hand edit); `npm run grammar-rows -- --render --write` puts the blocks on the pages; `npm run unassigned-rows -- --write` replaces the four families' entries in `unassigned-reserved.md` with their generated blocks; then the `package.json` script and the meta sentences the units reported. Cut here because P5d changes the language through what P5c made live.
- **P5d, one language change (wave: D1, D2, L1).** D1 has `discourse-hooks.ts`, its page and the parser files of the left edge; D2 has `holder.ts`, its page and the parser files of the holder; L1 a new lint and a run-state file. Checked against the code 2026-12-02: left alone, D1 and D2 collide on four files, so the lists below split them. `src/parse/enforce-structure.ts` holds D1's hook slot check (`enforceHookSlot`, line 38) and the natural place for D2's two-holders check (the `scope.frames` loop with `holderHost`, line 600): D1 gets the file, and D2's clause check goes in a new `src/parse/enforce-holder.ts`. `src/parse/enforce-rows.ts` goes to D2 (a predicate, a per-clause shape); D1's rulings need only `enforceSlotRow` as it is, and report it otherwise. Both would add cases to `src/parse/invalid-forms.test.ts` and `enforce-rows.test.ts`: each writes a new test file instead, and those two are reserved. *Before the wave* the orchestrator adds the new rejection ids to `REJECTIONS` (`src/parse/constructions.ts`) from the two units' items, adds `enforce-holder.ts` with an empty exported `enforceHolderClause` and its one call in `structureVisitor`, and saves the harness again. It repeats the check then (`npm run -s deps -- --importers FILE`), since P5a to P5c edit these files; a file both still need moves D2 and L1 to a fifth phase, P5e. *After the merge* it regenerates the blocks and the unassigned page (fenced), and counts for `p5-gate.md` what each ruling took: row lines, engine lines, page sentences, cites broken, blocks changed.

#### Units

**R5 Refit join-relations.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The 20 member rows become set-ranging rows; the decision 2 fields go where they apply (where a `g` / `h` detail attaches; more than one cite); U1's entries for this family become reservation rows (`u1-unassigned.md`: J1, J2). A set-ranging row takes `eachMember: true` (opt-in, so rows that name a set without it keep their meaning). Engines unchanged: `engine-diff` at 0. Report rows before and after, and each rule that still fits no row.
**May edit:** `src/grammar/join-relations.ts`.

**R6 Refit discourse hooks.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The left edge as one slot template with the combinators; each job of a construction as its own row id; the 16 `hook.*` rows as set-ranging rows where they fit; the link's `to` and its placeholder; more than one cite on the left-edge row; U1's entries as reservation rows (`u1-unassigned.md`: H1, H2; `uor` gives `stackedHookResume`, not the page's `hookDiscourseStack`, a difference to keep as the engine has it). Engines unchanged, and the six `unruled` rows stay as they are (D1 rules on them). Report as R5.
**May edit:** `src/grammar/discourse-hooks.ts`.

**R7 Refit the holder.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The wider `PairException`, with `over` / `under` in scope order (this reverses `stance.may` over `holder`); the boundary cells on the family row; `compare` as an ordered list; the frame → `FrameRef` mapping; trace ids on the solver rules, here and in `every-program.ts`; U1's entries as reservation rows (`u1-unassigned.md`: K1 to K3, the `decision` holding the D-id where the entry has no heading anchor). The loaders follow the new shapes. Engines unchanged. Report as R5, plus how many of the 25 seam-word pairs can now be named.
**May edit:** `src/grammar/holder.ts`, `src/grammar/every-program.ts` and its test, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/translate-rows.ts`, their tests.

**R8 Numeric prefix rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
From M5's worklist (`m5-numeric-prefixes.md`: N1 to N15, Q1 to Q5): the word rules, construction rows and reservation rows of `numeric-derivation.md`, the rejections as *no word* rows (Status line), as the engines read them today, each with its cite and witnesses. A rule no field holds is reported, not worked around. Report the share of M5's rules that fit, by shape.
**May edit:** `src/grammar/numeric-prefixes.ts`.

**C1 Pairs by composition.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For every pair among the holder, MAY, say and the hinge, the solver's pair guards read `composesWith` and the `noRow` exceptions, through the frame → `FrameRef` mapping, and the guard code those pairs used is deleted. Engines unchanged: `engine-diff` at 0 and `npm run sweep -- --diff` with no change. A pair whose composed wraps give other rules than today's becomes a pair exception with its own templates. Report, per pair: composed, exception, or kept as code and why; then the three totals (question 1). Left by R9 for C1: the *only if* and *iff* forms of *if* over a say word and *if* over MAY (hinge members `only-if`, `iff` with their own templates), and *only if* over *because* (Because 13) as a hinge × hinge exception.
**May edit:** the `src/interpret/translate*.ts` files, `src/grammar/may.ts`, `say.ts`, `hinge.ts`, their tests.

**E4 The parser reads the numeric prefix rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For the rules on M5's worklist that R8 gave a row: every reject today is a failure of the word grammar (`word.peggy:547-559`, `:785-801`), not a hand-coded check, so E4 tests the word grammar against the rows (each *no word* row's witnesses give no word, each accept parses) rather than deleting code, per the decision on the Status line; a named predicate keeps its code, registered under the row's id. Same rule as E1 on a difference: stop on that row and report it. `engine-diff` at 0. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/word.peggy` and `src/parse/word.test.ts` (M5's list); `src/generated/word-parser.js` is regenerated by the orchestrator after the merge, not committed from the worktree.

**U2 The unassigned page from the rows.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`npm run unassigned-rows`: `--render` writes, from the reservation rows, each family's entries under the page's section headings, with status, decision link, note and example spellings; `--write` puts them in `unassigned-reserved.md` between generated markers; `--check` fails when they are stale; `--taken FORM` names the row that rejects a spelling. It groups rows by family and cite, never by `GrammarFile.page`. Write each generated entry beside the hand-written one it replaces, with what each says that the other does not. Edit no page.
**May edit:** a new `src/grammar/render-reserved.ts` and its test, a new `scripts/unassigned-rows.ts`, `docs/proposals/run-state/executable-grammar-tables/u2-unassigned.md`.

**B2 Blocks on the pages, grouped by cite.**
Agent `proposal-worker`, `model: opus`, effort `high`.
(1) Decision 6: the render, the check, `--page` coverage and `scope-rows.ts` find a row's page from its cite and no longer read `GrammarFile.page`, which becomes optional. (2) `npm run grammar-rows -- --render --write` puts each heading's block between generated markers beside its hand-written summary, on every page a row cites; without `--write` it fails when a block is stale, and the build runs it. Run `--write` in the worktree to check the build, and leave its output uncommitted.
**May edit:** `src/grammar/types.ts` (the `page` field only), `src/grammar/check.ts`, `src/grammar/render.ts`, their tests, `scripts/grammar-rows.ts`, `scripts/page-readers.ts`, the cite-key lines of `src/parse/scope-rows.ts`, the build script that lists the lints.

**D1 Discourse hook rulings.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Each ruling lands as a row change first; engine code changes only where no row can carry it, and the report counts both. In this order:
(1) Reject the six `-n` hooks at the front and after a clause join: the `unruled` rows become rejection rows, status `open`, with a note. Today: `node scripts/parse.mjs --check-lexicon 'aon zalazun vezuvel.'` → parses with a bare gloss (also `aen`, `an`, `on`, `en`, `un`).
(2) Loosen the page: `al yazozon zalazun vowurol.` reads the same as `yazozon al zalazun vowurol.` today, so the sentence *The hook comes after any vocatives and interjections* is reworded to allow both orders, with a `same` witness.
(3) A hook before a clause join is rejected. Today: `zazozon vowurol al xam zalazun vezuvel.` → parses as in-clause `including` with nothing on its right.
(4) A hook after a linker is a discourse hook. Today: `node scripts/reading.mjs probe` on `xahom al zalazun vezuvel.` → `al` as an in-clause hook with nothing on its left.
(5) A second hook after a clause join is allowed, as at the front. Today: `zazozon vowurol xam al el zalazun vezuvel.` → a discourse link for `al` plus `detail hook hookJob:clause el of zalazun`; the page states it.
Check the page edits against the [checklist](../../meta/doc-style.md#checklist). `engine-diff` shows only the records these rulings move; list them.
**May edit:** `src/grammar/discourse-hooks.ts`, `docs/grammar/intermediate/discourse-hooks.md`, `src/parse/enforce-structure.ts`, `src/parse/hook-jobs.ts`, `src/parse/sentence-build.ts`, `src/parse/discourse-slots.ts`, `src/parse/grammar/clause-rules.ts`, `src/parse/grammar/unit-rules.ts`, `src/interpret/read.ts`, a new `src/parse/discourse-hook-rulings.test.ts`.

**D2 Holder rulings.**
Agent `proposal-worker`, `model: opus`, effort `high`.
As D1, in this order:
(1) A seam on a non-host is rejected, so the page's *only* claim gets its reject witness. Today: `node scripts/parse.mjs --check-lexicon 'zalazun thagomazozon vudurul.' 'zalazun thememazozon vudurul.'` → both parse, as unlisted stems.
(2) Two holders in one clause are rejected. Today: `zalazun theyomazozon thebamalazun vudurul.` → parses; the solver gives `left noRow xFamily:holder`.
(3) NOTIONAL is no holder host: a reservation row, status `open`. Today: `zalazun theyumazozon vudurul.` → parses as `th-NOTIONAL-Azozon`.
**May edit:** `src/grammar/holder.ts`, `docs/grammar/intermediate/holder.md`, `src/parse/classify.ts` (`HOLDER_HOST_KINDS`, line 561, and the host cuts below it), `src/parse/enforce-word.ts` (the holder checks at line 333), `src/parse/enforce-rows.ts`, `src/parse/enforce-holder.ts`, `src/parse/resolve.ts`, a new `src/parse/holder-rulings.test.ts`.

**L1 Prose check and cite noise.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
(1) `npm run grammar-rows -- --prose PAGE`: in each section that has rows, every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) must rest on a rejection row, a closed exception or a witness, by a row's cite. It reports and fails nothing. Run it on the four pages and list each finding as a real disagreement, a missing row, or noise. (2) Cite noise: for each cite in `src/grammar/`, test its quote against its section at each of the page's last 30 revisions (`git log`), and report how many revisions would have broken a quote, and whether a reword, a move or a respelling did it.
**May edit:** a new `src/lint/grammar-absolutes.ts` and its test, `scripts/grammar-rows.ts` (the `--prose` flag), `docs/proposals/run-state/executable-grammar-tables/l1-prose.md`.

#### Rule digest (pasted into every brief)

```
Executable grammar tables, extended pilot (P5).
- P5a to P5c: tooling only. No form is newly accepted or rejected and no meaning changes. The rows state
  what the engines do TODAY. Where a page and an engine differ, the row follows the engine and you report
  the difference (page sentence, repro line, what printed). You never settle one.
- P5d (D1, D2) only: the rulings in your brief change what is accepted. Change the row first; change
  engine code only where no row can carry the ruling, and count both. Anything not in your brief stays.
- Files under src/grammar/ are literals: `export const NAME = <literal> satisfies <Type>`. No function,
  no call, no computed value. A rule no field holds is reported under Fields:, not worked around.
- Never invent a field or widen a type in src/grammar/types.ts unless your May edit list has it.
- Statuses: `allowed`; `unruled` (accepted today with no real reading); on a rejection row or exception,
  `open` (no reading yet, with a note) or `closed` (with its design-decisions.md anchor).
- A row ranging over a set takes `eachMember: true`; `expandRows` (src/grammar/expand.ts) gives its member
  rows (id `<id>.<member>`, `{member}` in witnesses). Field types: src/grammar/types.ts.
- Tools: npm run grammar-rows -- --check FILE --page PAGE, --lint, --statuses; npm run engine-diff --
  --diff and npm run sweep -- --diff (after the orchestrator's --save).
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
  docs/meta/, data/, package.json, or a page under docs/grammar/ that is not on your May edit list:
  report the exact old and new text. Never write generated blocks into a page you commit.
- Never link to a page under docs/proposals/; name it by filename in backticks.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Report (about 150 words, plus any list a later unit is briefed from):
  done: one line | files: count | verify: the line | counts your unit text asks for |
  differences: page vs engine, with repro | Fields: needed and missing | predicates/functions kept:
  count and why | registry edits for the orchestrator | edited beyond the brief | left: | inefficient:
```

#### Gates

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its text names.
- **P5a to P5c:** after the merge, `npm run grammar-rows -- --check` and `--lint` at 0, `npm run engine-diff -- --diff` and `npm run sweep -- --diff` showing nothing, then one full `npm run verify` against the phase's baseline.
- **P5d:** the same, except that `engine-diff` shows exactly the records D1 and D2 listed; the orchestrator reads that diff as the change. Its full `npm run verify` is P5's final gate.
- **No style gate, recall gate or checkpoint work.** The only prose edits are D1's and D2's few sentences on two pages, which add no section, so each worker checks its own against the checklist ([small edits get a self-check](../../meta/procedures/proposals.md#running-with-subagents)). No unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- **Reserved to the orchestrator:** `src/grammar/index.ts`, `src/grammar/sets.generated.ts`, `src/interpret/inventory-jobs.generated.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `docs/meta/` (with `unassigned-reserved.md` and `design-decisions.md`), every generated block on a page, and `src/grammar/types.ts` outside F1 and B2.

#### Commits

One commit per unit after its scoped check, made in its worktree; the orchestrator's files before a wave in one commit; each tool's `--write` and each registry edit alone after the merge; then the consolidated proposal with the run-state files. Expected: P5a about 7, P5b about 7, P5c about 10, P5d about 8. Messages start `executable-grammar-tables <ID>:` and end `[skip-cd]`.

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
- **Fields missing**, for P5b's types edit. From R9: a family row for a member (MAY), or `wrap` / `composesWith` on `MemberRow`; `composesWith` at member level (`FrameRef`); a condition or outcome side on `PairException`; `inShortReply` per form (the hinge's `/th/` forms drop, `/h/` and `/ɡ/` carry); a `say` term wrap. From M5: the *no word* mark (Status line); an in-word template scope (body, seam, stem, ending in one word); a number-body slot or set (marker, digit syllables, digit count); `Reads` values for the body and `approx`, and a body-to-label map.
- **Surveys.** `m5-numeric-prefixes.md`: the rules with `file:line`, the worklist (4 word rules, 11 construction rows, 5 reservation rows, 3 with no row), and differences D1 to D10 (the page allows one digit, `-l -m -n -r` endings and three markers, while the parser takes more digits, decimals, stacked markers, `-rl`-type endings and `/th/`; the 7 open cells of `unassigned-reserved.md` § Numeric prefixes parse; the reader's `xFamily:numeric` row is never reached; the solver drops the number). `u1-unassigned.md`: the three families' entries (J1, J2, H1, H2, K1 to K3, none accepted today) and the census (192 entries: 101 open, 14 unmarked number cells, 77 closed; 93 name a rejection id, 19 give no word, 20 have no spelling; 65 of 154 ids named by no entry).
- **Differences for the sitting** (logged, not settled): M5's D1 to D10; *if* over a say word, where `solver.md` writes the back rule with `a` and the engine uses the say word's own answer (R9; the row follows the engine). The D-56 and pointers-in-a-seam examples now use the host `theyom` (`78b553bf`), since `theyem` is no host and gave `resumeUnbound`.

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

## Open decisions

None open.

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
- **A grid for learners**, and any change to grammar prose in P1 to P4. P5 changes only the sentences D1 and D2 name, and adds generated blocks.
- **The realizer's code.** It is checked against the preference fields and rewired to read them in a later plan that nobody has written; the idea `reading-realizer.md` holds it as an open question. `realizer-gaps.md` is a separate plan for the realizer's grammar gaps and edits files this one moves (`constructions.ts`, the gloss tables), so it runs first.
- **Claritish and recipe pages.** They add no forms.
