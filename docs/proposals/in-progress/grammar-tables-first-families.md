# Grammar tables: positions and the first families

**Status:** IN PROGRESS, 2026-12-03 (planned at the user's request; P1 under way). The first step after the pilot of the grammar tables. The pilot's record is `executable-grammar-tables.md` (kept as it stood when the pilot ended, not extended): its Design and its decisions 1 to 7 (user, 2026-12-02) stand here, and so do the decisions of its second sitting (user, 2026-12-03), none carried out yet: the row types gain a closed vocabulary of positions and a clause-wide scope; reservation rows gain an advice field; the rows check `word.peggy` and do not drive it; no field points from a row to the sheets and tests it touches; the prose check stays, with sticky verdicts. Scope (user, 2026-12-03): only work that leaves every engine's output unchanged. **Decided by the user 2026-12-03, on the agent's recommendations, recorded only** ([decided](#decided)): (1) the first families are the hooks and the joins; (2) a prose verdict lives in the row files; (4) the class keys are renamed here, alone with their `sweep` diff; (5) `uor` keeps the engine's id, `stackedHookResume`. One decision is open and blocks no phase: 3 (one position list or two), the orchestrator's at the end of P1 ([open decisions](#open-decisions)).

**Related:** `src/grammar/` (`types.ts`, `expand.ts`, `check.ts`, `render.ts`, `render-reserved.ts`, `index.ts`, the row files), `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-holder.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/grammar-literals.ts`, `scripts/grammar-rows.ts`, `scripts/unassigned-rows.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md), [drill-generation.md](../../meta/procedures/drill-generation.md); the hooks pages ([hooks.md](../../grammar/beginner/hooks.md), [extra-noun-hooks.md](../../grammar/beginner/extra-noun-hooks.md), [here-there.md](../../grammar/beginner/here-there.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [ranges.md](../../grammar/intermediate/ranges.md), [abstract-landmarks.md](../../grammar/intermediate/abstract-landmarks.md), [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [hook-compounds.md](../../grammar/advanced/hook-compounds.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md)) and the joins pages ([joins.md](../../grammar/beginner/joins.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [rank-joins.md](../../grammar/intermediate/rank-joins.md), [set-joins.md](../../grammar/intermediate/set-joins.md), [universals-domains.md](../../grammar/intermediate/universals-domains.md), [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md), [list-verbs.md](../../grammar/intermediate/list-verbs.md), [join-relations.md](../../grammar/intermediate/join-relations.md), [join-limits.md](../../grammar/advanced/join-limits.md), [named-phrases.md](../../grammar/advanced/named-phrases.md)); the pilot's evidence under `docs/proposals/run-state/executable-grammar-tables/` (`p5-gate.md`, `p5b-rows.md`, `p3-rows.md`, `p4-engines.md`, `l1-prose.md`, `u1-unassigned.md`, `u2-unassigned.md`, the surveys `m1-parser.md` to `m5-numeric-prefixes.md`).

**Depends on:** none. The pilot finished 2026-12-03 and its code is on `main`.

**Order:** before `pilot-ruling-leftovers.md`, whose two hook rejections test the position field as row diffs, and before `grammar-tables-later-batches.md`, which is sized from this plan's three numbers. The whole order is in `TODO.md`.

**Design authority:** *none*. No form is newly accepted or rejected and no reading changes: every phase holds `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged (the key rename of [decision 4](#decided) aside, which changes no reading). No sentence on a grammar page is edited. Pages gain only generated row blocks, and `unassigned-reserved.md` gains generated entries in place of hand-written ones.

## Problem

The pilot put four page families into rows (168 rows in 8 files) that the parser, the scope stage, the reader and the solver read. It answered its questions: composition holds, most rules fit a row, and the rows can state rules inside a word. One answer was *partly*: only two of eight rulings landed as a table diff alone.

- **No field says where a slot rule runs.** The left edge, after a join, after a linker and the end of a clause are each written as engine code, and nothing reads across a clause. So the same rule is enforced at one position and missed at the next: a `-r` hook with a noun is rejected at the front and accepted after a join.
- **The prose check cannot gate.** Of 42 absolutes on four pages, 25 were noise and 8 were real (2 disagreements, 6 missing rows).
- **Generated unassigned entries lose the advice** the hand entries gave (*Resume the person instead*).
- **The cost of a family is unknown.** The pilot's pages were chosen to stress the fields, not to be typical, so the rest of the migration cannot be sized.

## Goals

- A closed list of positions, taken from the code, and a field that says where a slot rule runs and whether it reads across a clause.
- The pilot rows refit to that field, with the engine lines they replace deleted, and a count of how many of the six rulings that needed engine code are now rows alone.
- The hooks and the joins in rows, in family files: every construction id, rejection id, classification row and pair row anchored on their 20 pages named by a row (248 ids, 194 with no row on 2026-12-03), their unassigned entries as reservation rows, and the four engines reading them.
- A prose check that can gate: each absolute on a migrated page judged once, and the build failing on an absolute with no verdict.
- Three numbers for the sitting that ends the plan: the share of the eight rulings that are now a table diff, the rows and agent time per family, and the differences per teaching H3.

## Non-goals

- Any change to what a sentence parses as or answers. Those are `pilot-ruling-leftovers.md` and `numeric-prefix-bodies.md`. A difference between a page and an engine is logged for the sitting and never acted on, the two position bugs included ([positions](#positions-and-scope)).
- The other families (`grammar-tables-later-batches.md`), the realizer reading the rows (`grammar-tables-realizer.md`) and the word grammar (`word-grammar-from-rows.md`).
- Moving the classification table and the translation table out of `interpreter.md` and `solver.md`. That waits for the later batches.
- Editing teaching prose. A page sentence the engine disagrees with gets a *pending* verdict, not a rewrite.

## Design

The pilot's Design stands (`executable-grammar-tables.md` § Design). What this plan adds:

### Positions and scope
<a id="positions-and-scope"></a>

- **A closed list of positions.** S1 lists every place the parser's enforce rules test, with `file:line`; S2 does the same for the reader and the solver. The list comes from the code. Today the sites sit in `structureVisitor` (`src/parse/enforce-structure.ts`): the utterance's left hooks (line 476), each clause's units (482), and the `clauseCoord` case (517), with the after-a-linker test in `src/parse/hook-jobs.ts`.
- **`at` on a slot rule.** A construction row of shape `placement` or `partner` names the positions it runs at. One dispatcher in `src/parse/enforce-rows.ts` runs, at each position, every row that names it; the visitor names no row id.
- **A clause-wide scope** on a partner or a count (*at most one holder in a clause*), as a field. Today `enforceClausePartnerRow` infers it from `reach: "clause"` with `adjacent: false`.
- **The rows keep today's positions exactly, the two known bugs included.** `ur bazozon zalazun vezuvel.` is `hookResumeNoun`, while `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses. `hookBeforeJoin` rejects a hook before a clause join, while `zazozon vowurol bazozon al.` parses (all four checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`). `pilot-ruling-leftovers.md` changes both, each as a row diff.
- **One list or two** ([decision 3](#open-decisions)): whether *where a rule runs* shares a vocabulary with `PREFER_SLOTS`, *where a form prefers to sit*. S2 maps each of the ten `PREFER_SLOTS` to the tree sites it means, and the orchestrator compares the two lists at the end of P1.

### Verdicts on page sentences
<a id="verdicts"></a>

[Decision 2](#decided): verdicts live in the row files.

- **backed:** a row's cite quotes the sentence. Nothing else is recorded.
- **noise:** an entry in the file's `prose.noise`, with the anchor, the quote and one clause saying why no rule is stated.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out (a difference for the sitting, with its reproduction), or no field can state the rule yet. `--prose` prints the count.
- A *missing row* is not a stored verdict. The unit writes the row, and the sentence is then *backed*.
- `prose.judged` lists the pages the file's unit has judged. On a judged page, every sentence with an absolute needs a verdict, and the build fails on one with none. A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again.

The type, added by the orchestrator before P2's wave (`src/grammar/types.ts`, on `GrammarFile`):

```ts
prose?: { judged: string[]; noise: ProseVerdict[]; pending: ProseVerdict[] };
// ProseVerdict = { anchor: string; quote: string; why: string }
```

### Family folders

The pilot's decision 6 puts a rule family in one file, split only at the [file size limit](../../meta/code-layout.md). `discourse-hooks.ts` alone is 499 lines for 31 rows, so each of these two families passes the limit. A family that does is a folder, its files named by rule group, and its family name is the folder's:

- `src/grammar/hooks/`: `discourse.ts` (moved from `discourse-hooks.ts`), `core.ts`, `in-clause.ts`, `joined.ts`
- `src/grammar/joins/`: `relations.ts` (moved from `join-relations.ts`), `lists.ts`, `clauses.ts`, `structure.ts`, `universals.ts`, `verbs.ts`, `list-verbs.ts`

`holder.ts`, `say.ts`, `hinge.ts`, `may.ts`, `numeric-prefixes.ts` and `every-program.ts` stay where they are: their families move in the later batches.

### Small items

Carried from the pilot. Each changes no output.

| Item | Unit |
|---|---|
| The realizer's holder-on-notional path goes; the reader's no-row fallback for a hook becomes a thrown error | X1 |
| `holderHostForms` and `holderGrades` guard every `/th/` overlay form | X1 |
| `src/interpret/read.test.ts` (1511 lines) is split | X1 |
| The `/th/` → `joinRelationH` path goes; the four `boundJoinTail` ids move to the page that teaches them; the `hookDiscourseStack` message is fixed | R12 |
| `zwazuduyexual` gets a reservation row | HK4 |
| `uor` ([decision 5](#decided)) | HK1 |
| The class keys ([decision 4](#decided)) | K1 |
| Stale meta text, and the docs the tables make stale (the pilot's decision 7) | T1 |
| D-56's spelling uses a real holder host | **Done already:** `design-decisions.md` D-56 reads `theyomwar` (checked 2026-12-03). No unit |

## Implementation plan

Eight phases, P1 to P8, run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9). **At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.** Each unit writes what later phases need into the run-state folder, `docs/proposals/run-state/grammar-tables-first-families/`, one file per unit, named by its ID (`s1-positions-parser.md`, `hk2.md`). **The run stops after P8 for the user's sitting**; the orchestrator writes `gate.md` there with the three numbers.

Stopping after P5 instead gives the three numbers for the hooks alone, if the user wants the sitting sooner.

### Phases

- **P1, surveys (wave: S1, S2, M6a, M6b).** Each unit writes one run-state file and edits nothing else, so they share no file. None needs another's output: S2 names its sites in tree terms, so it does not need S1's list. *After the merge* the orchestrator compares S1's list with S2's map, settles decision 3, and writes the closed list and the field names into F2's item when it consolidates. Cut here because F2 needs the list.
- **P2, fields and the joins surveys (wave: F2, V1, M7a, M7b).** *Before the wave* the orchestrator adds the `prose` type of [verdicts](#verdicts) to `types.ts` and saves the harness (`npm run engine-diff -- --save`, `npm run sweep -- --save`), in one commit. F2 has the types, the check, the expansion and the two renderers; V1 has the prose lint and the row tool's command line; M7a and M7b one run-state file each. V1 reads only the `prose` type, which is in the tree before the wave. *After the merge:* `npm run grammar-rows -- --render --write` if a block changed (fenced). Cut here because every later unit writes or reads F2's fields.
- **P3, the parser reads positions, and the leftovers (wave: E5, R12, X1, K1).** *Before the wave* the orchestrator saves the harness again. E5 has the parser's enforce files, `discourse-hooks.ts` and `holder.ts`; R12 has `join-relations.ts`, `numeric-prefixes.ts`, `tokens.ts` and `constructions.ts`; X1 the reader, the realizer and the root-tail guards; K1 `classes.ts` and the classification table. Checked against the code 2026-12-03: `enforceHookSlot`, the `clauseCoord` case and the one call of `enforceHolderClause` are all in `enforce-structure.ts`, and nothing outside E5's list imports `enforce-holder.ts`. R12 removes only the `th` alternative at `tokens.ts:446` and keeps the branch name, so it does not need `classes.ts:236`. *After the merge:* `npm run realizer-tables -- --write` if X1 changed a table, `npm run round-trip -- --check`, the blocks and the unassigned page regenerated (each fenced), `npm run test-doc-reads -- --write` for X1's new test file, then `npm run sweep -- --diff` read as K1's change and saved again. The orchestrator records the first number from E5's report. Cut here because the hooks rows cite positions the parser now reads.
- **P4, the hooks rows (wave: HK1, HK2, HK3, HK4).** *Before the wave*, in one commit: `git mv src/grammar/discourse-hooks.ts src/grammar/hooks/discourse.ts` and `git mv src/grammar/join-relations.ts src/grammar/joins/relations.ts`; their imports in `src/grammar/index.ts`; the path literals in `src/parse/scope-rows.test.ts`, `src/interpret/translate-rows.ts`, `scripts/lib/changed-scope.test.ts` and `src/grammar/types.ts` (found 2026-12-03 with `grep -rl`; repeat it); the `PLACEMENT` keys in `render-reserved.ts`; empty `hooks/core.ts`, `hooks/in-clause.ts` and `hooks/joined.ts` in `GRAMMAR_FILES`; and any parser set M6 names that is not exported yet, with `npm run grammar-sets -- --write`. Each unit has one file of its own, and HK1 has the moved `discourse.ts`. A row that a unit's page needs in another unit's file is reported, not written. *After the merge:* the `PLACEMENT` keys the units report, the blocks, the unassigned page (each fenced), then the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted in a commit of their own. Cut here because the engines read these rows.
- **P5, the hooks engines and the last joins survey (wave: E6, E7, E8, M7c).** *Before the wave* the orchestrator saves the harness, and checks each engine unit's list against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol M6's worklists name). E6 has the parser's enforce files, E7 the scope stage and the reader's tables, E8 the solver's files, M7c one run-state file. E6 and E7 both touch `src/parse/`, so each lists single files. An engine unit never edits a row: a row that is wrong stops that row and is reported. Cut here because the hooks are done: the orchestrator records the hooks' rows and agent time.
- **P6, the joins rows, first wave (wave: JN1, JN2, JN3, JN4).** *Before the wave:* empty `joins/lists.ts`, `joins/clauses.ts`, `joins/structure.ts`, `joins/universals.ts`, `joins/verbs.ts` and `joins/list-verbs.ts` in `GRAMMAR_FILES`, and any parser set M7 names, in one commit. One file per unit. JN1 and JN2 both read `joins.md`, by different H3s, and write different files. *After the merge:* as P4.
- **P7, the joins rows, second wave (wave: JN5, JN6, L2).** One file per unit: `joins/verbs.ts`, `joins/list-verbs.ts` with `joins/relations.ts`, and `holder.ts`. Cut from P6 only by the four-unit limit. *After the merge:* as P4.
- **P8, the joins engines and the stale docs (wave: E9, E10, E11, T1).** As P5 for the three engine units. T1 has pages under `docs/meta/` and edits no code. *After the merge:* the orchestrator applies T1's `AGENTS.md` text, records the joins' rows and agent time, writes `gate.md`, and stops for the sitting.

### Units

**S1 Positions in the parser.**
Agent `proposal-worker`, `model: fable`, effort `high`.
List every place the parser's enforce rules test a position: the left edge, after a clause join, after a linker, the end of a clause, a list's first or last member, and any other the code has. For each: the tree site (node kind and index), `file:line` of each rule that runs there, and its rejection id. Sources: `src/parse/enforce*.ts`, `src/parse/hook-jobs.ts`, `src/parse/discourse-slots.ts`, and `m1-parser.md` § Shapes for the placement rules already surveyed. Then: (1) the closed list you propose, one name per position, each with the sites it covers; (2) the rules that read across a clause or a fence (a partner anywhere, a count), with `file:line`; (3) for each of the six P5d rulings that needed engine lines (`p5-gate.md` § 4, the table), the position and scope that would have carried it as a row alone, or why none would.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/s1-positions-parser.md`.

**S2 Positions in the reader and the solver, and the prefer slots.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
(1) Where the scope stage, the reader and the solver branch on a position (`src/parse/scope.ts`, `src/interpret/read*.ts`, `classify.ts`, `translate-links.ts`), each with `file:line` and the tree site it tests. (2) For each of the ten `PREFER_SLOTS` (`src/grammar/types.ts:214`): the tree sites it means, and where the realizer or a row uses it (`m4-matcher-realizer.md`). Name every site in tree terms (node kind and index), so the list can be laid beside the parser's. (3) Your recommendation on one list or two, with its confidence.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/s2-positions-reader-solver.md`.

**M6a Hooks worklist, first half.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
For `hooks.md`, `extra-noun-hooks.md`, `in-clause-hooks.md` and `here-there.md`, as the pilot's M5 did for numeric prefixes (`m5-numeric-prefixes.md` is the model). (1) Every rule an engine applies, with `file:line`: each construction id, rejection id, classification row and pair row anchored on the page (`npm run grammar-rows -- --page PAGE`; 26 of these four pages' ids have no row), and any rule with no id. For each: the row shape and fields that hold it, or what is missing. (2) The parser sets a row would name that `sets.generated.ts` lacks. (3) Each entry of `unassigned-reserved.md` § *Hooks — in-clause*: the row kind it becomes, its status and decision id, the advice the entry gives, and what the parser gives each example spelling today (one batched `parse.mjs` call); an accepted one is a difference. (4) The worklist, per page, split by engine: rows to write, parser rules to move, reader keys, solver rules. Differences seen are listed, not hunted.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/m6a-hooks.md`.

**M6b Hooks worklist, second half.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
As M6a, for `ranges.md`, `abstract-landmarks.md`, `hook-compounds.md` and `hooked-joins.md` (27 ids with no row, 11 of them rejections), and the entries of `unassigned-reserved.md` § *Hook compounds*, § *Hook prefixes* and § *Hooked joins*.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/m6b-hooks.md`.

**F2 Fields.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Each field is additive, so the pilot rows compile unchanged and no loader reads a new field yet. (1) `POSITIONS`, the closed list settled at the end of P1, and `at` on a construction row of shape `placement` or `partner`: the positions the rule runs at. (2) A clause-wide scope on a partner or a count. (3) `advice` on a reservation row (`RejectionStatus`), rendered in `unassigned-reserved.md` after the note or the decision link. (4) The four fields `p5b-rows.md` § *Fields still missing* leaves for this plan: a slot for an act word, and a hook slot that takes the `-n` hooks; `reads.to` per member of a set row; a site for a reservation row that has only a note, read by `rowSite`; a `{member}` template that names a second member, so member-against-member pairs sit on the set row. (5) `familyOf` (`render-reserved.ts`) gives the folder's name for a file in a family folder. (6) The check: an `at` value is in the list; a site's anchor exists; the block renders `at` and the scope. Report any field that needs a parser set exported. Check: `npm run grammar-rows -- --check` and `--lint` at 0, `npm run engine-diff -- --diff` at 0.
**May edit:** `src/grammar/types.ts`, `check.ts`, `expand.ts`, `render.ts`, `render-reserved.ts`, their tests.

**V1 The prose check gates.**
Agent `proposal-worker`, `model: opus`, effort `high`.
(1) `npm run grammar-rows -- --prose` runs the lexicon check, so a form that parses only as an unlisted compound does not count as accepted. Reproduction: `npm run grammar-rows -- --prose holder.md` lists holder.md:353 (*never with `theguyom`*) as a disagreement, while `node scripts/parse.mjs --check-lexicon 'zalazun theguyomazozon vudurul.'` → `not in the lexicon: theguyomazozon (unlisted compound? eguyo+m+azozo)`. (2) The verdicts of [verdicts](#verdicts): a sentence is *backed* by a row's cite, or has a `prose.noise` or `prose.pending` entry; each entry's quote is checked like a cite. (3) For each page in a file's `prose.judged`, every sentence with an absolute on the page needs a verdict, and one with none is a finding that fails. The build's `grammar rows` job runs it (`scripts/lib/changed-scope.ts:55`). No file lists a judged page yet, so nothing fails after this unit. (4) The row tool's `FILE` arguments and the literals lint find the files of a family folder under `src/grammar/`.
**May edit:** `src/lint/grammar-absolutes.ts`, `src/lint/grammar-literals.ts`, their tests, `scripts/grammar-rows.ts`, `scripts/lib/changed-scope.ts` and its test (the `grammar rows` job only).

**M7a Joins worklist: joins.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
As M6a, for `joins.md` (54 ids, none with a row: 37 constructions, 5 rejections, 11 classification rows, 1 pair row). Group the worklist by H3, in two parts: *And-lists* to *Negation*, then *Everything* to *Clause joins*. Say which rows are one set row over `parser.JOIN_SERIES`. Add the entries of `unassigned-reserved.md` § *Joins* that belong to this page.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/m7a-joins.md`.

**M7b Joins worklist: list structure and universals.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
As M6a, for `list-structure.md`, `rank-joins.md`, `set-joins.md`, `universals-domains.md`, `join-limits.md` and `named-phrases.md` (33 ids, none with a row), with the entries of § *Joins* that belong to them.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/m7b-joins.md`.

**E5 The parser runs slot rules by position.**
Agent `proposal-worker`, `model: fable`, effort `high`.
The test of the field. It reads `ConstructionRow.at` and the partner scope (F2) from `ROWS` in `enforce-rows.ts`; the sites are in `structureVisitor`. (1) One dispatcher in `enforce-rows.ts`: at each position of the closed list, it runs every row whose `at` names it. `structureVisitor` calls it at each site and names no row id. (2) The pilot rows state where they run: the six `hook.<v>n` rows, `hookDiscourseStack`, `hookBeforeJoin`, the discourse-slot `sameRoleSides`, and `holderTwice` with the clause-wide scope. Each keeps today's positions exactly ([positions](#positions-and-scope)). (3) Delete what the rows now carry: `DISCOURSE_CALL_ROWS` and the per-position loops of `enforceHookSlot`, the hook loop of the `clauseCoord` case, `enforceHolderClause` with `enforce-holder.ts`. (4) `advice` on the reservation rows of `holder.ts`, from what `u2-unassigned.md` says the hand entries lost. (5) Report, for each of the six rulings in the table of `p5-gate.md` § 4 that needed engine lines: whether it would now be a row diff alone, and the engine lines that remain, with the reason. Check: `npm run engine-diff -- --diff` at 0.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-holder.ts`, `src/parse/hook-jobs.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/discourse-hook-rulings.test.ts`, `src/parse/holder-rulings.test.ts`, the position and scope lines of `src/grammar/discourse-hooks.ts`, `src/grammar/holder.ts`.

**R12 Join-relation and numeric rows, and two parser leftovers.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
(1) `join-relations.ts`: the member-against-member `differ` pairs move to the set rows with the second-member template. (2) The `/th/` → `joinRelationH` path goes: `src/parse/tokens.ts:446` takes `pos === "th"`, and no overlay row has `th`. The branch name stays; the `token.joinRelationH` row drops `th`. (3) The four `boundJoinTail` ids (`src/parse/constructions.ts:212` to `215`) are anchored on `join-relations.md#join-relations`; move each anchor, and its row's cite, to the page that teaches a hosted `/b/` slot filled by a join. (4) The `hookDiscourseStack` message (`constructions.ts:885`) is stale: it omits `-m`, `-r`, `aom` and `aem` (`p3-rows.md`, discourse-hooks difference 7). Fix it to what the engine rejects. (5) `advice` on the reservation rows of `numeric-prefixes.ts` and `join-relations.ts` (`u2-unassigned.md`). (6) The verdicts for `join-relations.md` and `numeric-derivation.md`, from the table in `l1-prose.md`, rechecked with `npm run grammar-rows -- --prose`: noise and pending entries, a row for each *missing row* a field can state, then the page in `prose.judged`. Check: `npm run engine-diff -- --diff` at 0.
**May edit:** `src/grammar/join-relations.ts`, `src/grammar/numeric-prefixes.ts`, `src/parse/tokens.ts`, `src/parse/constructions.ts` (the five entries named), their tests.

**X1 Unreachable code and guards.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
(1) The reader's no-row fallback for a hook becomes a thrown error. No `-n` discourse hook parses since P5d, so the branch that kept `an`'s gloss, series and ending is never reached (`p5-gate.md`, last bullet); a hook with no row then fails loudly. (2) The realizer's path for a holder on a notional seam goes (`src/realize/frames-stance.ts`, `src/realize/link-carried.ts`): `reserved.holderHostNotional` rejects the form. Run `npm run round-trip -- --check`. (3) `holderHostForms` and `holderGrades` (`src/root-tails.ts`, `src/lexicon-place.ts`) read `HOLDER_HOST_KINDS`, so they guard only channel and MAY forms. Widen them to every `/th/` overlay form, so no future root collides with `holderHost`. A published root the wider guard refuses is reported, not respelled. (4) Split `src/interpret/read.test.ts`, 1511 lines against a 1500-line ceiling: move one group of tests to a new sibling file. Check: `npm run engine-diff -- --diff` at 0.
**May edit:** `src/interpret/read.ts` and the `read-*.ts` file that holds the fallback, `src/interpret/read.test.ts`, one new `src/interpret/read-*.test.ts`, `src/realize/frames-stance.ts`, `src/realize/link-carried.ts`, `src/root-tails.ts`, `src/root-tails-place.ts`, `src/lexicon-place.ts`, their tests.

**K1 Class keys follow the rows.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
[Decision 4](#decided). Where the rows and `constructionKey` disagree, the rows win (the pilot's decision 3). `sentence.hookUnit.Hook` has `reads.classKey: "hookJob:discourse"` and `constructionKey` maps it to `unit:hook`. The `hook.*` rows have `edge:hook` and `constructionKey("hook.*")` gives `wordFamily:hook`; the `edge:hook` rows also disagree with each other (`p4-engines.md`, lines 33 and 34). Reproduction: `npm run class-row -- unit:hook hookJob:discourse wordFamily:hook edge:hook`. Change `constructionKey` and the classification table so each id maps to its row's key. No reading changes: `npm run engine-diff -- --diff` at 0, and `npm run sweep -- --diff` shows only the renamed keys. List them.
**May edit:** `src/interpret/classes.ts` and its test, the rows of these keys in `docs/meta/interpreter.md` § classification table, `docs/meta/solver.md` where it names a renamed key.

**HK1 Discourse hook rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For `discourse-hooks.md` and `here-there.md`, in `hooks/discourse.ts`. (1) Refit to F2's fields: the left-edge template names an act word and the `-n` hooks; the eight hook members written out fold into the set row where only `reads.to` differed; the two reservation rows that sit on no page (`reserved.discourseStackedR`, `reserved.discourseZoneHooks`) get a site; member-against-member pairs move to the set row; `advice` where the hand entry had it. (2) [Decision 5](#decided): `oer`, `uar` and `uor` at the front stay with the engine's id. Reproduction: `node scripts/parse.mjs --check-lexicon 'uor zalazun vezuvel.'` → `stackedHookResume` (`ranges.md#ranges`), while the page's rule is `hookDiscourseStack`. The reservation row's entry names `stackedHookResume` for those three. (3) [The family items](#family-items) for the two pages.
**May edit:** `src/grammar/hooks/discourse.ts`, `docs/proposals/run-state/grammar-tables-first-families/hk1.md`.

<a id="family-items"></a>**The family items**, which every HK and JN unit carries out for its pages, from its worklist (M6a, M6b, M7a to M7c):

1. A row for each construction id, rejection id, classification row and pair row the worklist lists, as the engines read it today, with its cite and witnesses. A slot rule states `at`. A rule no field holds is reported under *Fields*, never worked around.
2. Each unassigned entry the worklist lists becomes a reservation row, with its status, its note or decision, its `advice` and its example spellings as reject witnesses.
3. Every rejection id anchored on the pages is named by a row that gives it a status (`npm run grammar-rows -- --statuses`).
4. Each absolute on the pages is judged once (`npm run grammar-rows -- --prose PAGE…`): *backed*, a row written for a *missing row*, or a `prose.noise` or `prose.pending` entry. Then the page goes in `prose.judged`.
5. Every difference between a page and an engine is logged in the unit's run-state file, under the H3 that teaches it, with a reproduction line. None is acted on.

Check: `npm run grammar-rows -- --check FILE` and `--lint` at 0, and `--page PAGE` names every id. No engine changes.

**HK2 Core hook rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `hooks.md` (8 of its 21 ids have no row) and `extra-noun-hooks.md` (9 of 13), in `hooks/core.ts`. Rows in `hooks/discourse.ts` already cite `hooks.md#discourse-hooks`; a row that section still needs is reported for HK1's file.
**May edit:** `src/grammar/hooks/core.ts`, `docs/proposals/run-state/grammar-tables-first-families/hk2.md`.

**HK3 In-clause hook and range rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `in-clause-hooks.md` (9 ids with no row), `ranges.md` (9) and `abstract-landmarks.md` (none), in `hooks/in-clause.ts`, with the entries of § *Hooks — in-clause*. `hookResumeNoun` states only the front, as the parser runs it today.
**May edit:** `src/grammar/hooks/in-clause.ts`, `docs/proposals/run-state/grammar-tables-first-families/hk3.md`.

**HK4 Hook compound and hooked join rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `hook-compounds.md` (5 ids with no row) and `hooked-joins.md` (13, 8 of them rejections), in `hooks/joined.ts`, with the entries of § *Hook compounds*, § *Hook prefixes* and § *Hooked joins*. Among them the hand entry no row holds: `zwazuduyexual` (closed, [hooked joins](../../meta/design-decisions.md#hooked-joins)), a `noWord` row. Reproduction: `node scripts/parse.mjs --check-lexicon 'zwazuduyexual zalazun vezuvel.'` → `ERROR word "zwazuduyexual": Expected …`, with no rejection id.
**May edit:** `src/grammar/hooks/joined.ts`, `docs/proposals/run-state/grammar-tables-first-families/hk4.md`.

**E6 The parser reads the hooks rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each parser rule on M6's worklists that an HK unit gave a row: the parser enforces it from its row, through E5's dispatcher or the word and partner checks of `enforce-rows.ts`, and the hand-coded check is deleted. A named predicate keeps its code, registered under the row's id. A row that gives another result than the code stops that rule and is reported. Check: `npm run engine-diff -- --diff` at 0. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `src/parse/hook-jobs.ts`, the other single files under `src/parse/` that M6's worklists name (the orchestrator lists them in the brief), their tests.

**E7 The scope stage and the reader read the hooks rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`{ fromRows }` markers in `PROFILES`, `FRAME_KEYS` and `CLASSES` for the hooks family's keys, filled by `scope-rows.ts` and `read-rows.ts` from the rows, keeping each table's keys and order. The loaders already fail at load when a marker has no row or two rows disagree. Check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change. Report the class rows moved and those kept, with the reason.
**May edit:** `src/parse/scope-rows.ts`, `src/parse/scope.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, their tests.

**E8 The solver reads the hooks rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each solver rule on M6's worklists whose row has a `solve` field: `translate-rows.ts` reads it, and the code it replaces in the `translate*.ts` files is deleted. The template must match the solver's program dump for the row's witnesses. Check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change. Report the rules moved and those kept as code, with the reason. If the worklists name no solver rule, report that and stop.
**May edit:** the `src/interpret/translate*.ts` files and their tests.

**M7c Joins worklist: verbs and stances.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
As M6a, for `verb-and-stance-joins.md` (41 ids, 40 with no row, 13 of them pair rows), `list-verbs.md` (13) and `clause-sequence.md` (1), with the entries of § *Joins* that belong to them. For each pair row: composes, an exception, or cannot be stated, as the pilot's R9 reported them.
**May edit:** `docs/proposals/run-state/grammar-tables-first-families/m7c-joins.md`.

**JN1 List join rows, first part of joins.md.**
Agent `proposal-worker`, `model: opus`, effort `high`.
[The family items](#family-items) for `joins.md`, the H3s *And-lists* to *Negation*, in `joins/lists.ts`, from the first part of M7a's worklist. Judge only the absolutes of these H3s; JN2 adds the page to `prose.judged`.
**May edit:** `src/grammar/joins/lists.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn1.md`.

**JN2 Rank and clause join rows, second part of joins.md.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `joins.md`, the H3s *Everything* to *Clause joins*, and for `clause-sequence.md`, in `joins/clauses.ts`. `joins.md` goes in this file's `prose.judged`; the orchestrator checks after the merge that JN1's verdicts cover the other H3s.
**May edit:** `src/grammar/joins/clauses.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn2.md`.

**JN3 List structure rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `list-structure.md` (14 ids), `rank-joins.md` (5) and `set-joins.md` (4), in `joins/structure.ts`.
**May edit:** `src/grammar/joins/structure.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn3.md`.

**JN4 Universal and domain rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `universals-domains.md` (10 ids, 5 of them rejections), `join-limits.md` and `named-phrases.md`, in `joins/universals.ts`.
**May edit:** `src/grammar/joins/universals.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn4.md`.

**JN5 Verb and stance join rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `verb-and-stance-joins.md` (40 ids with no row), in `joins/verbs.ts`. The 13 pair rows are pair exceptions or `composesWith`, as M7c found them.
**May edit:** `src/grammar/joins/verbs.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn5.md`.

**JN6 List verb rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `list-verbs.md` (13 ids), in `joins/list-verbs.ts`. In `joins/relations.ts`, only what F2's fields change and R12 left.
**May edit:** `src/grammar/joins/list-verbs.ts`, `src/grammar/joins/relations.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn6.md`.

**L2 Verdicts for holder.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Family item 4 for `holder.md`, in `holder.ts`, from the table in `l1-prose.md`, rechecked with `npm run grammar-rows -- --prose holder.md`. The second sitting ruled two of its lines: holder.md:353 (*never with `theguyom`*) and holder.md:105 (*`-n` is never a seam*) hold, since each form reads only as an unlisted compound, so each is *backed* by a witness. The five *missing row* lines (holder.md:107, 146, 327, 365, and 375 if P5d's `holderHost` row does not quote it) get a row where a field can state the rule, else a pending entry that names the field.
**May edit:** `src/grammar/holder.ts`, `docs/proposals/run-state/grammar-tables-first-families/l2.md`.

**E9 The parser reads the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
As E6, for the parser rules on M7's worklists.
**May edit:** as E6, with the single files M7's worklists name.

**E10 The scope stage and the reader read the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
As E7, for the joins family's keys, and `PAIR_ROWS` (`src/parse/scope.ts`) for the pair rows of `verb-and-stance-joins.md`.
**May edit:** as E7.

**E11 The solver reads the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
As E8, for the solver rules on M7's worklists; a pair goes through `translate-pairs.ts`, as the pilot's C1 did.
**May edit:** as E8.

**T1 Stale docs.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Recheck each line before editing it; some were fixed in P5d. (1) Stale text, fixed to the engine: `solver.md:137` writes the back rule of *a hinge over a say word* with `a`, where the engine uses the say word's own answer, `A`; `solver.md` MAY rows 15 and 16 (the `neg` line goes), *Holders* row 4, rows 37, 41 and 42 (by `gloss`; now by job); `realizer.md` rows 73 and 141 (`unpairedSpan`) and line 170; `interpreter.md:280` and `:927` (new text in `p4-engines.md`). (2) A new editor note, `docs/meta/grammar-tables.md`: what the rows are, the families that have them, the statuses, cites and verdicts, and the tools (`grammar-rows`, `unassigned-rows`, `grammar-sets`, `engine-diff`), taken from the pilot's Design and its *What … built* sections. No meta page describes them today. (3) The docs the tables make stale (the pilot's decision 7). The *How to use* table of `unassigned-reserved.md`: for a family in the rows, an entry is a reservation row, and assigning, closing or reopening one is a row change followed by `npm run unassigned-rows -- --write`. The drill guard of `drill-generation.md` (rule 7 of its fail list, and the table row *do not drill*): the guard also names `npm run unassigned-rows -- --taken FORM`. (4) Report, as exact old and new text for the orchestrator: the `AGENTS.md` rule *parser changes ship with grammar changes* gains *for a family whose rules are rows under `src/grammar/`, the change is a row change with its regenerated views, and a rejected spelling's entry is its reservation row*; an *Editor notes* row for `grammar-tables.md`.
**May edit:** `docs/meta/solver.md`, `docs/meta/realizer.md`, `docs/meta/interpreter.md`, `docs/meta/grammar-tables.md` (new), the hand-written part of `docs/meta/unassigned-reserved.md`, `docs/meta/procedures/drill-generation.md`.

### Rule digest (pasted into every brief)

```
Grammar tables, positions and the first families.
- Tooling only. No form is newly accepted or rejected and no meaning changes. The rows state what the
  engines do TODAY. Where a page and an engine differ, the row follows the engine and you log the
  difference (page sentence, H3, repro line, what printed). You never settle one, and you never edit
  a sentence on a grammar page.
- Files under src/grammar/ are literals: `export const grammar = <literal> satisfies GrammarFile`. No
  function, no call, no computed value. A rule no field holds is reported under Fields:, not worked
  around. Never add a field to src/grammar/types.ts unless your May edit list has it.
- Statuses: `allowed`; `unruled` (accepted today with no real reading); on a rejection row or
  exception, `open` (no reading yet, with a note) or `closed` (with its design-decisions.md anchor).
- An engine unit never edits a row, and a row unit never edits an engine. Report what the other needs.
- Tools: npm run grammar-rows -- --check FILE, --page PAGE, --lint, --statuses, --prose PAGE;
  npm run engine-diff -- --diff and npm run sweep -- --diff (after the orchestrator's --save).
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' …
  Readings in one probe file: node scripts/reading.mjs probe FILE (cases separated by ---).
  Never trust a form from memory, from this brief or from a run-state file without checking it.
- Read slices: npm run -s outline -- FILE (add --min-tokens 300 on a .ts file), then the ranges you
  need. Never read a whole long file. Grep with -l or -c first.
- Source files: about 800 lines soft, a 1500-line ceiling that warns. Report a file that passes 800.
- Scripts that can print a lot print a summary and write the rest under tmp/logs/ via tmpPath().
- Code units: run tests with npm test -- FILE, never a bare tsx --test. Check with
  npm run verify -- --changed, each long check in its own Bash call. Never the full verify.
- No prettier. Match the surrounding formatting by hand. Never edit AGENTS.md, files under .claude/,
  data/, package.json, a generated file, or anything not on your May edit list: report the exact old
  and new text. Never write generated blocks into a page you commit.
- Never link to a page under docs/proposals/; name it by filename in backticks.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Report (about 150 words, plus any list a later unit is briefed from):
  done: one line | files: count | verify: the line | counts your unit text asks for |
  differences: count, by H3 (the list is in your run-state file) | Fields: needed and missing |
  predicates/functions kept: count and why | registry edits for the orchestrator (PLACEMENT keys,
  parser sets, hand entries replaced) | edited beyond the brief | left: | inefficient:
```

### Gates

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its text names. A survey unit (S, M) writes one file under `docs/proposals/` and runs no check.
- **P1:** it changes only files under `docs/proposals/`, so its gate is `npm run verify -- --since <the phase's first commit>~1`, not a full run.
- **P2 to P8:** after the merge and the regenerations, `npm run grammar-rows -- --check` and `--lint` at 0, `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` showing nothing, then one `npm test`, then one full `npm run verify` against the phase's baseline. In P3, `sweep --diff` shows exactly the keys K1 listed; the orchestrator reads that diff as the change and saves the harness again. P8's full `verify` is the final gate.
- **No style gate, recall gate or checkpoint work.** No unit edits a sentence under `docs/grammar/`: the pages change only by generated blocks. No unit edits `say-*.md`, `english.md` or `src/english-helper/`. T1's meta prose is checked by its writer against the [checklist](../../meta/doc-style.md#checklist).
- **Reserved to the orchestrator:** `src/grammar/index.ts`, `src/grammar/sets.generated.ts`, `src/interpret/inventory-jobs.generated.ts`, every `*.generated.ts`, `src/grammar/types.ts` outside F2, `src/grammar/render-reserved.ts` outside F2 (the `PLACEMENT` keys), `src/parse/constructions.ts` outside R12, `src/parse/invalid-forms.test.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/` outside K1 and T1 (with the generated part of `unassigned-reserved.md`), and every generated block on a page.
- **The three numbers**, written to `gate.md` as each is known. (1) After P3, from E5's report: of the eight rulings in the table of `p5-gate.md` § 4, how many are a table diff alone. (2) After P5 and P8: per family, the rows written and expanded (`grammar-rows --check`), and the agent time and tokens per unit (`npm run token-report -- --agent <ID>`, so name each launch by its unit ID). (3) After P8: the differences per teaching H3, summed from the HK, JN and L2 run-state files.

### Commits

One commit per unit after its scoped check, made in its worktree; the orchestrator's files before a wave in one commit; each tool's `--write` and each registry edit alone after the merge ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); then the consolidated proposal with the run-state files. Expected: P1 about 5, P2 about 7, P3 about 10, P4 about 10, P5 about 6, P6 about 10, P7 about 8, P8 about 8. Messages start `grammar-tables-first-families <ID>:` and end `[skip-cd]`.

## Open decisions

3. **One position list or two.** Whether *where a rule runs* and *where a form prefers to sit* share a vocabulary. No basis to choose before the surveys; S1's list and S2's map settle it. It is a code shape, so the orchestrator settles it at the end of P1 and records it on the Status line.

### Decided
<a id="decided"></a>

Decided by the user 2026-12-03, on the agent's recommendations, recorded only: nothing below is carried out yet. The numbers are the ones the units cite.

1. **Which families first: the hooks and the joins,** the families the pilot started. Their sets already live in inventories, 54 of their 248 ids already have rows, and they are where position rules are densest, so they test the new field hardest. Not chosen: adding the knowing frames (mostly pair rows, which the pilot already measured); the Beginner pages in reading order.
2. **Where a verdict lives: in the row files** ([verdicts](#verdicts)). *Backed* is a row's cite, and each family file lists its noise and pending quotes. A verdict then breaks with the same cite check when its sentence is reworded, pages stay free of markers, and no new data format appears. Not chosen: a new file in `data/`; a marker in the page.
4. **The class keys: renamed here** (K1), as a rename that lands alone with its `sweep` diff, so later families start from the right keys. Where the rows and `constructionKey` disagree, the pilot's decision 3 says the rows win; the rename changes no reading. Not chosen: in `pilot-ruling-leftovers.md`.
5. **`uor`: the row and the unassigned entry take the engine's id,** `stackedHookResume` (HK1). The engine's message names what `uor` is and what it lacks (*stacked range hook -r … needs same-role words on both sides*). Not chosen: the engine raising the page's `hookDiscourseStack`, which changes a rejection id, an engine output this plan leaves alone.
