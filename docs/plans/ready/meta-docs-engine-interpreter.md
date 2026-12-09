# Trim `interpreter.md` to the engine page shape

**Status:** READY, 2026-12-09, planned by the run queue.

**Epic:** `meta-docs-trim.md`, part 2, the interpreter (story `meta-docs-engine-interpreter.md`, all of it)

**Related:** [interpreter.md](../../meta/interpreter.md), [meta-docs.md](../../meta/meta-docs.md), `scripts/page-readers.ts`, `scripts/lint-meta-docs.ts`, `src/interpret/`, `src/parse/`.

## Implementation plan

The design is `meta-docs-trim.md#part-2-the-engine-pages`, by `meta-docs-trim.md#method`, with decision 10 of `meta-docs-trim.md#decided`: what the page loses is deleted and nothing moves. Line numbers were checked against the tree on 2026-12-09; those of `docs/meta/interpreter.md` are of the page before the trim. A section id that goes is written with its hash only (`#the-loop`).

What the survey found:

- **The page** is 1,158 lines and 58,719 tokens (`npm run -s outline`). `npm run -s lint:meta-docs -- --report` prints `docs/meta/interpreter.md: references 0, shape 12, content 16`. It has three explicit `<a id>` tags (lines 844, 865, 956); every other id is a heading's slug, so a renamed heading loses its id.
- **Nothing reads the page as data.** No script, test or generator parses a section of it, and it holds no generated block. `scripts/lib/test-doc-reads.json` records one reader, `scripts/lint-meta-docs.test.ts`, which loads every meta page and asserts nothing about this one.
- **The read-by registries need no new target.** No registry of `scripts/page-readers.ts` names a section of the page, and no read-by block under `docs/grammar/` names the page: the registries' rows come from `src/interpret/classes.ts`, `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/parse/boundaries.ts` and `src/parse/discourse-slots.ts`. The one tie is `READ_FILES` (line 96): the page is listed there (lines 101-102) only so that `unknownRegistries` (line 388) passes its tables with an *Anchor* column. Once those tables go, the entry and the `INTERPRETER` constant (line 68) have nothing to do.
- **The cited anchor** `#classification-table` (`AGENTS.md` lines 134 and 142, `.claude/agents/conductor.md` line 23, `.claude/agents/worker.md` line 22, four other meta pages) stays: that section is 328 tokens and already points at the rows.
- **The cites.** 55 files under `src/` name the page, 100 times with an id and about 20 without: 27 files in `src/interpret/`, 12 in `src/parse/`, 14 elsewhere. By id: `#discourse-slots` 19, `#boundaries` 17, `#reader-rules` 16, `#pair-table` 10, `#parse-or-reading` 6, `#terms`, `#family-profiles` and `#classification-table` 4 each, `#polarity`, `#equal-readings` and `#construction-ids` 3 each, `#narrated-shapes`, `#matching-a-claim`, `#links` and `#frame-families` 2 each, `#the-log`, `#matching` and `#knowledge-views` 1 each. Nothing under `scripts/` cites an id. Eight other meta pages hold 34 links with an id. The `code-cites` rule of the lint reads comments and all other text of a file under `src/` (in a test file, comments and titles only), so a cite of an id that goes fails the build.
- **Cites that are not comments.** Eleven test titles; one failure message (`src/lint/practice-item-rules.ts` line 55, `#reader-rules`, which stays); three grammar row strings: a `why` (`src/grammar/hooks/in-clause.ts` line 355, `#discourse-slots`, which stays) and two `program` strings (`src/grammar/joins/structure.ts` lines 238 and 422, `#matching-a-claim`, which goes). No generated view copies those `program` strings.
- **Reader rules are cited by number** (`(rule 2)`, *reader rule 6*) on about 30 lines of `src/interpret/` and `src/parse/`, so the nine rules keep their numbers and names.
- **The pair table's Note column** (lines 1003-1147) is in no code. Decision 10 accepts that loss: it is deleted.
- `vue-tsc` is still missing from the shared `node_modules`, so `npm run build` stops at its `tsc vitepress` job. The whole-corpus `lint ageben` fails on four keys (`resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional`, `resolve.supposition`) with no change of the branch's own; both are in `docs/backlog/follow-ups.md`.

So the story is one phase. The [page contract](#the-page-contract) fixes, before any unit starts, which sections and ids the trimmed page has. R1 writes the page to it, and C1 to C6 correct the cites against it at the same time, each in its own files. Every id a cite is pointed at exists before and after the trim, so each unit's scoped check passes in its own worktree. The tail checks the merged cites against the page as written and proves that only comments changed.

At the end of the phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### The page contract

The trimmed page has these sections, with these ids and no others that a cite may name. R1 writes them; C1 to C6 and T1 read the table to know what a cite still finds. *Holds* gives the old lines each section is written from.

| Section | Id | Holds after the trim | Gone |
|---------|----|----------------------|------|
| (the opening, no heading) | | Purpose and limits: the limit of line 6 (*never re-derives a reading*), the purpose of line 8, one routing line | The status line 5; the list of what the page owns |
| Terms | `terms` | One line per term of lines 10-26 (13 terms, and *pair*); *frame family* as one line naming `FrameFamily`; one sentence on `values.built`; the two invariants of lines 25-26, each naming its test (`src/interpret/inspect-notes.test.ts`, `src/interpret/read.test.ts`) | The `values.*` lists of lines 15-20; the frame families table, lines 28-52 |
| Classification table | `classification-table` | Line 60: a grammar row states a key's class, anchor and note; `npm run class-row`; a key no row states is an error at load (`src/interpret/classes.test.ts`). From lines 1155-1157, two sentences: every construction id maps to one key, by `reads.classKey` or `idKey` | The key types of line 58; `#construction-ids` as a section |
| Reader rules | `reader-rules` | The nine rules, lines 552-560, with their numbers and bold names, one or two sentences each, each naming the test file that pins it (below) | Each rule's walk-through; nearly all of rule 9 |
| Links | `links` | Lines 89 and 91 as two contract sentences: a carried frame is a link and never a copied frame; a link carries the `values` the solver acts on | The link table, lines 64-87 |
| Discourse slots | `discourse-slots` | Line 95 as two sentences (`DISCOURSE_SLOTS` owns the slots and code consults it); the decision of line 97; the goodbye rule of line 109 and the aside rule of line 111 as invariants naming `src/parse/discourse-slots.test.ts` | The end-events table, lines 101-107; the nine slot tables, lines 113-228 |
| Boundaries | `boundaries` | The contract of line 432 (an unstated cell keeps what the code does); the five ways a cell passes, lines 434-440, as terms; the invariant of line 442 (`src/parse/boundaries.test.ts`); the first sentence of line 548 | The column table and the seven cell tables, lines 444-546 |
| Pair table | `pair-table` | Where the table is: `PAIR_ROWS`, derived by `derivePairRows` (`src/parse/scope.ts`) from `PROFILES` and `EXCEPTIONS` (`src/parse/scope-profiles.ts`) and the family rows; the command that prints it. The invariant of line 989 (`src/parse/scope-profiles.test.ts`). The engine's own decisions, each with a reason of one clause: lines 997, 999, 1001, 1149 and 1151; of line 54; and of lines 250, 293, 309-310, 365, 398 and 422-423 | The pair rows with their notes, lines 1003-1147; the profile, trait, rule-order and exception tables, lines 940-987; every scope statement, lines 230-429, that quotes a grammar page; `#family-profiles`, `#trait-agreement`, `#frame-families`, `#scope-statements` and its 20 subsections as sections |
| The log | `the-log` | The invariant of line 564 (the same turns give the same log, `src/interpret/log.test.ts`); line 566 as one line; the turn persons of line 568 as terms | How the log is built |
| Matching | `matching` | The contract of line 572 (what `ask` gives and never does); the blank's `at` of line 580; one sentence of lines 590-598 (a frame that changes what is asked is a filter); the switches of lines 606-612 | The matching steps, lines 576-586; the filter table; lines 600-602; `#matching-a-claim`, `#question-filters` and `#switches` as sections |
| Standing | `standing` | The contract of line 616 (tools ask `standingOf`, `commitment` and `plain`, never a table of their own); every row cites an existing section (`src/interpret/standing.test.ts`) | Lines 618-630 |
| Statement kinds | `statement-kinds` | Line 634 as the term and one routing line (`KIND_ROWS`) | The kinds themselves |
| Evidence and labels | `evidence-and-labels` | Lines 638-640 as routing (`evidenceOf`, `FAMILY_LABELS`) | The walk-through |
| In force | `in-force` | Line 644: the term *withdraws* and the riders decision | The walk-through |
| Action descriptions | `action-descriptions` | Lines 648-659: the purpose, and *never invent a part* | The parts table |
| The host | `the-host` | Lines 663 and 677. From the loop: line 681 (readings are dispatched in order, each verdict awaited); a turn is logged whole or not at all (`src/interpret/run.test.ts`); the four outcomes of line 699; the pass-through decision of line 703; lines 718-720; one sentence of line 738; the term of line 746; one invariant of lines 758-766 (an order fires on turning true); the cap of line 768 with its reason; the default verdict, lines 772-776 | The `Host` type table, lines 665-675; the loop's steps; the pass-through, compose and standing-order tables; lines 778-786; `#the-loop` and its five subsections as sections |
| Writing a host | `writing-a-host` | Lines 790-799, a little shorter | |
| Knowledge views | `knowledge-views` | What a view promises: line 803; line 805 as one sentence; the access terms as one line; line 834; the four invariants of lines 836-839 and the two of lines 860-862 (`src/interpret/view.test.ts`); the decision of line 846; the terms of lines 848-851; line 867 as one sentence; the reason in line 870; lines 890-892 as one sentence | The access, evidence, shape and spell-back tables; the worked case of line 841; `#narrated-shapes` and `#spell-back` as sections |
| Parse or reading | `parse-or-reading` | The rule of lines 896-898; lines 900-914 as one line naming the tools that read readings and those that read the parse | The tool table; line 909 |
| Equal readings (a `###` under it) | `equal-readings` | Line 918 as two sentences; the rules of lines 920-934 by name, with the note of line 931 (`src/interpret/equal.test.ts`) | Each rule's quoted reason: the grammar page owns it |
| How to change it | `how-to-change-it` | Pointers only, at most five lines: the classification key on the grammar row, `npm run class-row`, `npm run sweep`, *Writing a host* | |

The tests for the reader rules, by number: 1 `src/interpret/read-clauses.test.ts`; 2 `src/parse/scope.test.ts`; 3 `src/interpret/read.test.ts` and `src/interpret/equal.test.ts`; 4 none found; 5 `src/interpret/coverage.test.ts`; 6 `src/interpret/read.test.ts` and `src/interpret/log.test.ts`; 7 `src/interpret/read-values.test.ts`; 8 `src/interpret/read-clauses.test.ts` and `src/interpret/sweep.test.ts`; 9 `src/interpret/read-reply.test.ts` and `src/interpret/solve-replies.test.ts`.

An id that goes, and the kept id a cite of it moves to when its sentence is about what that section still holds:

| Gone | Moves to |
|------|----------|
| `#frame-families` | `#terms` |
| `#construction-ids` | `#classification-table` |
| `#scope-statements`, its subsections (`#polarity` among them), `#family-profiles`, `#trait-agreement` | `#pair-table` |
| `#matching-a-claim`, `#question-filters`, `#switches` | `#matching` |
| `#the-loop`, `#pass-through-list`, `#composing-commands`, `#standing-orders`, `#the-default-verdict` | `#the-host` |
| `#narrated-shapes`, `#spell-back` | `#knowledge-views` |
| `#what-the-loop-probe-settled` | nothing: the cite is removed |

### The cite rule

A cite is any mention of `interpreter.md` in your files: with an id, with a section named in words (*interpreter.md, links*), or bare. `grep -rnE "interpreter\.md" FILES` lists them. For each one, read the sentence it sits in and the [page contract](#the-page-contract):

1. **Leave it** when its id stays and the sentence is about the subject in general, or about a rule, a term, a contract or a decision that the section's *Holds* cell names. A reader rule cited by number stays right. A bare cite of the page stays unless the sentence promises something in a *Gone* cell.
2. **Cut it** when the sentence sends the reader to something in a *Gone* cell: a table, its rows, cells, columns or notes, a walk-through or its steps, a worked case, a probe's result. Where the file itself, or code the sentence names, now states the thing, remove the cite and the words that send the reader to it (*the table in …*, *see …*, *mirrors …*) and leave the rest of the sentence. Where the kept section still covers the subject, keep the cite and drop only the words that promise the table.
3. **Move it** when its id goes: to the id in the second table of the contract when the sentence is about what that section holds, and by step 2 otherwise.
4. **Add nothing.** No new explanation goes into a comment, a doc comment or a row (`meta-docs-trim.md`, decision 10): an edit removes words or changes an id. Change no code.
5. **Strings.** In a test title, change the title's text only. In a string that code reads or prints (a failure message, a row's `why`, `program` or `classNote`), change the id only, and only when the id goes; list each in the report.
6. **Check.** When you are done, this prints nothing for your files: `grep -rnoE "interpreter\.md#[a-z0-9-]+" FILES | grep -vE "#(terms|classification-table|reader-rules|links|discourse-slots|boundaries|pair-table|the-log|matching|standing|statement-kinds|evidence-and-labels|in-force|action-descriptions|the-host|writing-a-host|knowledge-views|parse-or-reading|equal-readings)$"`.

### Phases

- **Phase 1, the trim and its cites.** Units: R1, C1, C2, C3, C4, C5, C6. Tail: T1. Then the steps in [after the merge](#after-the-merge). The seven units share no file: R1 has the page and `scripts/page-readers.ts`, C1, C2 and C6 have three disjoint lists of files in `src/interpret/`, C3 has `src/parse/`, C4 the other folders of `src/`, C5 the other meta pages. None needs another's output, since each reads the [page contract](#the-page-contract) and not the page R1 writes.

### Units

**R1 Rewrite the page to the engine page shape** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*, *Engine pages*).
(1) Write `docs/meta/interpreter.md` anew to the [page contract](#the-page-contract), by `meta-docs-trim.md#part-2-the-engine-pages` and `meta-docs-trim.md#method`: the sections of its first table, in an order that suits the engine page shape, each `##` heading with exactly the text and id the table gives (*Equal readings* a `###`), and no `<a id>` tag. Read only the old lines the *Holds* cells name, by range; never the tables in the *Gone* cells (the pair table alone is 18k tokens). Each invariant is one sentence that names the test file pinning it; each decision keeps a reason of one clause; a term is one line. Drop every date, unit id, probe result, measured number, quoted tool output and worked case. A statement the old page quotes from a grammar page, or gives a grammar anchor as its source for, is owned there: it goes, and so does a scope decision of lines 250 to 423 that is such a quote. Keep line 3 (`<!-- retie: skip -->`). Write no table with an *Anchor* column. Nothing moves: add no text to any code file, row or comment. Target about 6k tokens (`npm run -s outline -- docs/meta/interpreter.md`); above 7k, cut again, and report which section holds it up.
(2) In `scripts/page-readers.ts`, remove the page from `READ_FILES` (the comment and the entry, lines 101-102) and the `INTERPRETER` constant (line 68), which nothing else uses. Then `npm run -s page-readers` must pass with no `--write`: if it names the page as an unknown registry, a table of yours has an *Anchor* column.
(3) Check and report: `npm run -s lint:meta-docs -- docs/meta/interpreter.md` prints no finding (a command, flag, path or identifier you name must exist); the page's line of `npm run -s lint:meta-docs -- --report` beside the old `references 0, shape 12, content 16`; the token count beside 58,719; `grep -n '^#' docs/meta/interpreter.md`, which must show the contract's headings and no other.
**May edit:** `docs/meta/interpreter.md`, `scripts/page-readers.ts`.

**C1 The cites in the reader's files** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every cite in your seven files: 27 cites, 9 of them in `src/interpret/read.ts` and 6 in `src/interpret/read-context.ts`. Ids that go, by the survey: `#frame-families` (`src/interpret/read.ts` line 1077) and `#polarity` (`src/interpret/read-joins.ts` line 20). Five are test titles (`src/interpret/read.test.ts` lines 873, 1183, 1194 and 1242, and `src/interpret/read-clauses.test.ts` line 70), all with ids that stay: check each title's words by step 2. These are comment and title edits, which change nothing the realizer is handed: run no `round-trip`. Report the count left, cut and moved, and each string edit.
**May edit:** `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/interpret/read.test.ts`, `src/interpret/read-clauses.ts`, `src/interpret/read-clauses.test.ts`, `src/interpret/read-joins.ts`, `src/interpret/read-terms.ts`.

**C2 The cites in the equality, log, coverage and class files** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every cite in your seven files: 21 cites, 6 of them in `src/interpret/equal.ts`, 5 in `src/interpret/log.ts` and 4 in `src/interpret/coverage.ts`. Ids that go, by the survey: `#polarity` (`src/interpret/equal.ts` line 246) and `#construction-ids` (`src/interpret/classes.ts` lines 184 and 199, and the test title at `src/interpret/classes.test.ts` line 47). Two more titles cite `#pair-table`, which stays (`src/interpret/equal.test.ts` line 24, `src/interpret/classes.test.ts` line 85): check their words by step 2. Report the count left, cut and moved, and each string edit.
**May edit:** `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `src/interpret/log.ts`, `src/interpret/log.test.ts`, `src/interpret/coverage.ts`, `src/interpret/classes.ts`, `src/interpret/classes.test.ts`.

**C3 The cites in `src/parse/`** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every cite under `src/parse/`: 28 cites in 12 files, 6 of them in `src/parse/scope.ts`, 5 in `src/parse/carry.ts` and 4 in `src/parse/resolve.ts`. These files hold the tables the page mirrored (`PAIR_ROWS`, `PROFILES`, `BOUNDARIES`, `DISCOURSE_SLOTS`), so most header comments here fall under step 2: the file is now what states the table. Ids that go, by the survey: `#family-profiles` (`src/parse/scope-profiles.ts` lines 2 and 141, `src/parse/scope.ts` line 181). The title at `src/parse/scope.test.ts` line 24 cites `#pair-table`. Report the count left, cut and moved, and each string edit.
**May edit:** `src/parse/`.

**C4 The cites in the other folders of `src/`** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every cite in your 14 files: 19 cites. Strings, by step 5: in `src/grammar/joins/structure.ts`, lines 238 and 422, change `#matching-a-claim` to `#matching` inside the two `program` strings and nothing else there; leave the `why` at `src/grammar/hooks/in-clause.ts` line 355 and the message at `src/lint/practice-item-rules.ts` line 55, whose ids stay. `#polarity` goes too (`src/realize/meaning.ts` line 25). The title at `src/realize/details-g-span.test.ts` line 39 cites `#pair-table`. Three comments name the page for *never in a pair* (`src/grammar/spans/core.ts` lines 284 and 299, `src/grammar/sakes/bars.ts` line 207): the *Pair table* section still holds it, so they stay. These are comment and id edits, which change no engine output: run no `engine-diff` and no `round-trip`. Report the count left, cut and moved, and each string edit.
**May edit:** `src/find/frames.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/joins/structure.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/spans/core.ts`, `src/lint/practice-item-rules.ts`, `src/realize/built.ts`, `src/realize/details-g-span.test.ts`, `src/realize/link-carried.ts`, `src/realize/meaning.ts`, `src/spec/check-evidence.ts`, `src/spec/ir.ts`, `src/spec/readback.ts`, `src/spec/types.ts`.

**C5 The links on the other meta pages** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*Cut or move*).
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every link to `interpreter.md` on your eight pages: 34 links with an id. Find each by `grep -n "interpreter\.md" PAGE` and read only the lines around it, never the page. Ids that go, by the survey: `#frame-families` (`docs/meta/ageben-spec.md` line 89), `#construction-ids` and `#trait-agreement` (`docs/meta/grammar-tables.md` lines 45 and 54), `#matching-a-claim`, `#question-filters` and `#the-loop` (`docs/meta/solver.md` lines 160, 34 and 214), `#the-loop` (`docs/meta/wizard-game.md` line 15). A link whose sentence promises the pair table's rows or notes (`docs/meta/realizer.md` line 180) falls under step 2; a link cut by step 2 on a page becomes a link to the bare page when the sentence still needs one. The routing row at `docs/meta/parser-pipeline.md` line 406 names *the loop*: reword it to the contract's sections. Change nothing else on these pages: their own trims are later stories.
(2) Edit nothing in `AGENTS.md` or under `.claude/agents/`: their cites name `#classification-table`, which stays. Report any you find that names something in a *Gone* cell, as exact old and new text.
**May edit:** `docs/meta/ageben-spec.md`, `docs/meta/grammar-tables.md`, `docs/meta/mind-map.md`, `docs/meta/parser-pipeline.md`, `docs/meta/realizer.md`, `docs/meta/solver.md`, `docs/meta/translation-exercises.md`, `docs/meta/wizard-game.md`.

**C6 The cites in the other files of `src/interpret/`** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Apply [the cite rule](#the-cite-rule), with the [page contract](#the-page-contract), to every cite in your 13 files: 19 cites, one to three a file, so one worker finishes them. Ids that go, by the survey: `#frame-families` (`src/interpret/inspect-notes.ts` line 23), `#family-profiles` (`src/interpret/scope-report.ts` line 110) and `#narrated-shapes` (`src/interpret/view-told.ts` line 2, and the test title at `src/interpret/view.test.ts` line 154). Two header comments name a section in words that goes: `src/interpret/steps.ts` line 2 (*matcher rules*) and `src/interpret/match.ts` line 2 (*the matcher in the interpreter plan*): by step 3 they cite `#matching` or the bare page. Report the count left, cut and moved, and each string edit.
**May edit:** `src/interpret/actions.ts`, `src/interpret/evidence.ts`, `src/interpret/inspect-notes.ts`, `src/interpret/kinds.ts`, `src/interpret/match.ts`, `src/interpret/scope-report.ts`, `src/interpret/standing.ts`, `src/interpret/steps.ts`, `src/interpret/topic-stretches.ts`, `src/interpret/types.ts`, `src/interpret/view-audit.test.ts`, `src/interpret/view-told.ts`, `src/interpret/view.test.ts`.

**T1 Check the cites against the page as written, and prove the diff** (phase 1, tail).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*What the build checks*).
(1) The leftovers. Run `npm run -s lint:meta-docs` and `npm run -s lint:anchors`, and fix each finding by [the cite rule](#the-cite-rule) and the [page contract](#the-page-contract), against `docs/meta/interpreter.md` as R1 wrote it (`grep -n '^#' docs/meta/interpreter.md` lists its ids). Then, for each cite C1 to C6 moved (the conductor's notes list them from the reports), read the section it now names and confirm that the section says what the sentence cites it for; cut the cite by step 2 where it does not. Both lints must exit 0.
(2) The proof of `meta-docs-trim.md#part-2-the-engine-pages`, that the diff under `src/` and `scripts/` changes only comments and the registry entry. Write a script under the scratch folder that takes each `.ts` file under `src/` and `scripts/` changed since the phase's first commit (the conductor's notes give the revision; `git diff --name-only REV HEAD -- src scripts`), transpiles the old and the new text with TypeScript's `transpileModule` and `removeComments: true`, and prints each file whose output differs with the differing lines. Expected to differ: `scripts/page-readers.ts` (the `READ_FILES` entry and its constant), `src/grammar/joins/structure.ts` (one id in each of two `program` strings), and the test files where a title changed. In any other file, restore the code the diff shows changed, keep the comment edit, and report the file.
(3) Report the sizes of `meta-docs-trim.md#method`, step 4: the page's tokens before (58,719) and after, its `--report` line before (`references 0, shape 12, content 16`) and after, and the count of cites left, cut and moved across the units.
**May edit:** `src/`, `docs/meta/`.

### After the merge

1. Merge the wave. `npm run -s lint:meta-docs` may fail here on a cite of an id R1 did not keep: that is T1's first item, not a stop. Give T1, in its notes, the phase's first revision and the cites each unit reported as moved, then run it.
2. In `AGENTS.md` line 95, rewrite the *Owns* cell of the `interpreter.md` row from the headings the page now has (`grep -n '^#' docs/meta/interpreter.md`): one clause per section, and no *frame families*, *family profiles*, *matcher rules*, *the loop and its pass-through list* or *composing commands*. Apply any edit C5 reported for `AGENTS.md` or `.claude/agents/`.
3. Add one line to `docs/backlog/follow-ups.md`: the page no longer holds a registry, so the default *Reserved* list that names it (`docs/meta/procedures/conducting.md` line 209, `scripts/brief.ts` line 58) can drop it when those files are trimmed.
4. The story's proofs: `npm run -s lint:meta-docs` prints `OK`; `npm run -s lint:anchors` exits 0; `npm run -s page-readers` passes with no `--write` (no read-by block changes, since no registry's rows change); T1's list of files whose code differs holds only the expected ones.
5. One full `npm run verify` against the phase's baseline, with no `npm test` before it. If `node_modules/.bin/vue-tsc` is still missing, its build stops before the tests: then also run a full `npm test`, and report the build as blocked by the missing `vue-tsc`. The four `lint ageben` keys named in the survey are the branch's own baseline and no finding of this story.
6. The phase report gives the page's tokens before and after, its `--report` line before and after, the cites left, cut and moved per unit, each string edited, and each agent decision. Then the landing: the plan and its run state removed, and the clause *plan `meta-docs-engine-interpreter.md` landed* with the sizes on the Status line of `meta-docs-trim.md`.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 2: `docs/meta/interpreter.md` is cut to the engine page shape, what it loses is deleted, and nothing moves. This story changes no rule's meaning, no engine output and no code but comments, cited ids and one registry entry.
> - The plan's page contract is binding on every unit: the headings and ids of its first table are the page's, whatever a unit would have chosen. A unit that thinks a row wrong keeps to it and says so in its report.
> - Add no text to a code file: not to a comment, a doc comment, a row or `--help`. An edit to a file under `src/` removes words or changes an id.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names; a hook refuses a Read of a long page with no `limit`. Grep with `-l` or `-c` first, and read a cite with a few lines around it, never its whole file. Never paste build output into your context.
> - Line numbers are of the tree on 2026-12-09. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under the scratch folder, never inline (no heredoc, `-c` or `-e`); a `.ts` file that imports `src/` or `scripts/` runs with `npx --no-install tsx` and relative imports. No prettier: match the code around you by hand.
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never run `git stash`: every checkout and worktree shares the stash stack. To set changes aside, copy the files under `tmp/scratch/`.
> - Check with `npm run verify -- --changed`, and `npm test -- FILE` for each test file whose title you changed; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A scoped verify that fails only on the `lint ageben` keys `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` or `resolve.supposition` is the branch's baseline (`docs/backlog/follow-ups.md`): report the line and go on, without proving it is not yours.
> - Stop and report, without working around, when: a premise here no longer holds; skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **counts** (cites left, cut, moved; R1: tokens and the report line, before and after), **moved cites** (`file:line`, old id, new id), **string edits** (`file:line`, old and new), **contract** (any row you think wrong, or none), **conductor edits** (exact old and new text, or none), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `docs/grammar/`, `docs/backlog/` and `data/`, the eight record files of `docs/meta/meta-docs.md`, `scripts/lib/test-doc-reads.json`, and every `*.generated.ts`.

### Checks

- **At the start of the phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add` with the wave's units.
- **Each unit:** `npm run verify -- --changed` before its commit, with `npm test -- FILE` for a test file whose title changed; step 6 of [the cite rule](#the-cite-rule) for C1 to C6; R1's third item.
- **After the merge:** the steps in [after the merge](#after-the-merge). The full verify there is the final check. No engine item, so no `engine-diff` and no `round-trip`; no recall check; no grammar prose, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`: seven unit commits, T1's, the conductor's edits to `AGENTS.md` and `docs/backlog/follow-ups.md` in one commit, and the landing. Messages start `meta-docs-engine-interpreter R1:` and so on (`meta-docs-engine-interpreter phase 1:` for the conductor's own), then the co-author line.

## Open decisions

- **Autonomous: a short section stays under each old `##` heading that keeps a contract, an invariant or a decision** (the page contract; *writing*). The epic lists *the loop, matching, the log* and the mirror tables as deleted, and the terms, reader rules, host contract, parse or reading and knowledge views as staying. The survey found contract sentences inside the deleted walk-throughs (what `ask` gives, the switches, the loop's outcomes) and decisions beside the deleted tables. They stay as a few sentences under their old heading, or under *The host* for the loop, so 19 ids survive and 84 of the 100 cites in code name an id that stays. The walk-throughs and tables themselves go. **Recommendation:** (high) keep it; the page still lands near the 6k target.
- **Autonomous: the pair table's notes are deleted with its rows** (R1; decision 10 of the epic). The Note column of 145 rows, with its samples and readings, is in no code. The epic's decision 10 names this cost and accepts it. **Recommendation:** (high) delete; git keeps it.
- **Autonomous: the page leaves `READ_FILES`** (R1; *code shape*). The epic expected registry targets to change; the survey found none that names a section. The one entry is there for the page's *Anchor* columns, which go. Leaving it would be harmless, but its comment would describe tables that no longer exist. **Recommendation:** (high) remove the entry and the constant.
- **Autonomous: two `program` strings change an id** (C4; *code shape*). The epic's proof allows *only comments and the registry targets*. The rows' `program` text at `src/grammar/joins/structure.ts` lines 238 and 422 links `#matching-a-claim`, which goes, and the lint reads strings, so the build fails unless the id changes or the subsection is kept for two links. Changing `#matching-a-claim` to `#matching` in the two strings changes no output a test or a generated view holds. **Recommendation:** (high) change the id; T1 lists the file as expected.
- **Review later: which scope decisions the page keeps** (R1). Lines 250 to 423 hold about eight statements that are not plain quotes of a grammar page. R1 keeps one only where the page gives it as the engine's own decision, and drops it where a grammar anchor is its source. The phase report lists those kept and those dropped. **Recommendation:** (medium) keep R1's choice; a dropped one is in git.
