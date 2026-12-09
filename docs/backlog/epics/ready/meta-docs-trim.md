# Meta docs trim: bring every agent-read page to the meta docs policy, and lint it

**Status:** READY, 2026-12-09. User decisions, 2026-12-09, each in [decided](#decided): the policy and its scope; the engine pages are no longer specs, and what they and the tool pages lose is deleted, not moved; generated *Repo rules*; no incident citations; caps set from the trimmed sizes; where conditional rules go; the lint's three groups; the work as this epic's stories, at priority 0. The policy page, its `AGENTS.md` row and the carrier rule in the optimization tiers landed 2026-12-09 (`849e92b4c`), outside the stories. Plan `meta-docs-lint-references.md` landed 2026-12-09 (part 1, the reference lint): `npm run -s lint:meta-docs` prints `OK` on 50 pages and is a job of the build (`lint meta docs`) and of the scoped verify; phase 2 fixed the 21 dead references and added no allowlist entry. *Decided by agent* (`meta-docs-lint-references.md`): 2026-12-09, the 16 allowlist entries of phase 1, each a false positive with its `why` (high, not flagged; they landed with their units, not in commits of their own): `PATHS_ALLOW` 1 (*.claude/worktrees*, made at run time; `68a5f7327`); `CODE_CITES_ALLOW` 1 (*docs/meta/grammar-map.md*, the file `grammar-map -- --write` makes and nobody commits; `595873f91`); `IDENTIFIER_ALLOW` 14 (`240ab2fbe`): `performSelfAnalysis(`, `getSerializedGastProductions(`, `peggy.generate` and `json.dumps` (a library's); `AGEBEN_CSS` (declared in `scripts/flashcards-package.py`, which the rule does not read); `xOf(`, `xRow(`, `Class.member` and `Class.name` (placeholders, each for one page); `lessonPages(`, `layoutMap(` and `AGEBEN_APKG_PATHS` (declared under `docs/grammar/.vitepress/lib`); `CITE.about` (a gloss); `tell.call` (an action label of a fixture). Plan `meta-docs-engine-interpreter.md` landed 2026-12-09 (part 2, the interpreter): `docs/meta/interpreter.md` went from 58,719 tokens (1,158 lines) to 6,367 (238 lines), and its `--report` line from `references 0, shape 12, content 16` to `references 0, shape 1, content 0` (the one shape finding is `file-size`); 20 sections with the 19 ids of the plan's page contract, and the page left `READ_FILES` of `scripts/page-readers.ts`. Of 152 cites in `src/` and on eight meta pages, 99 were left, 35 cut, 16 moved to a kept id and 2 folded into the link beside them; the diff under `src/` and `scripts/` changes only comments, that registry entry, the id in two `program` strings (`src/grammar/joins/structure.ts`) and two test titles. The page links `realizer.md#meaning-view` twice, so the realizer story keeps that id. *Decided by agent* (`meta-docs-engine-interpreter.md`): 2026-12-09, which scope decisions the page keeps under *Pair table*: the six the old page gave as the engine's own, each with a reason of one clause (a channel commutes with `contrary`; a seam ability sits under every whole-clause frame; an `/h/` word with a frame reading of its own is no occasion; the one `polarity` form that pairs; the one tone mark that pairs; a binder reaches later members), and every other statement of the old *Scope statements*, each a quote of a grammar page, dropped (medium, not flagged; `88687f251`). Plan `meta-docs-engine-solver-realizer.md` landed 2026-12-09 (part 2, the solver and the realizer): `docs/meta/solver.md` went from 16,265 tokens (234 lines) to 3,337 (121 lines), and its `--report` line from `references 0, shape 5, content 4` to `references 0, shape 1, content 0`; `docs/meta/realizer.md` from 22,367 tokens (309 lines) to 4,144 (117 lines), and from `references 0, shape 6, content 3` to `references 0, shape 1, content 0` (each page's one shape finding is `file-size`). Every id that code or a page cites stays; `#the-edge` and `#which-worlds-a-job-reads` went. Of 90 cites in `src/` and `scripts/`, 61 were left and 29 cut, and one link on `docs/meta/grammar-tables.md` was cut; the registry `canonical-choices` left `scripts/page-readers.ts` with the index it read, and the read-by blocks of 58 grammar pages were rewritten. The diff under `src/` and `scripts/` changes only comments, that registry, the long page two hook tests read (now `docs/meta/design-decisions.md`) and two test titles. The items of `### Holders and say words` keep their old numbers (*Row 1*, *Row 3* to *Row 9*), which code and rows name as *Holders row 4* or *say row 6*. *Decided by agent* (`meta-docs-engine-solver-realizer.md`): 2026-12-09, five sections of `docs/meta/solver.md` stay (`#encoding`, `#translation-table`, `#holders-and-say-words`, `#because-fault-and-contrary-to`, `#may-and-or-worlds`), each cut to its decisions and the sentences the 64 grammar row cites quote, where this epic listed the translation table, its notes and the encoding as deleted; no `cite` or `quote` changed (high, not flagged; carried out in `fef616bd7` and `177354aca`). 2026-12-09, the seven gap entries of `docs/meta/realizer.md` (`#gaps`) stay, each cut to its form, the open question and the recommendation with its confidence, since no other file holds them and they are questions waiting for the user, not notes about code (medium, not flagged; carried out in `5511a974b`). Plan `meta-docs-engine-tables-parser-map.md` landed 2026-12-09 (part 2, the grammar tables, the parser and the mind map): `docs/meta/grammar-tables.md` from 17,494 tokens (`references 0, shape 5, content 4`) to about 2,476 (`references 0, shape 1, content 0`); `docs/meta/parser-pipeline.md` from 9,690 (`references 0, shape 2, content 3`) to about 1,485 (`references 0, shape 1, content 0`); `docs/meta/mind-map.md` from 3,730 (`references 0, shape 1, content 0`) to 890 (the same line; each shape finding left is `file-size`). *A migration batch*, *Number bodies*, the overlay kinds table and the mind map's *Code* section went whole; every id that code or a page cites stays. Cites of what went were retargeted in `docs/meta/grammar-docs.md`, `docs/meta/procedures/backlog.md` and an optimization idea, and two follow-ups closed; nothing under `src/` or `scripts/` changed. *Decided by agent* (`meta-docs-engine-tables-parser-map.md`): 2026-12-09, the sentence on a batch row unit the Fields report settled leaves `.claude/agents/conductor.md`, since *A migration batch* went and no plan has batch row units (high, not flagged; `e72d80f83`). Plan `meta-docs-procedures.md` landed 2026-12-09 (part 3, the procedures): the pages under `docs/meta/procedures/` from about 111,170 tokens on 15 pages to about 99,600 on 17 (`standing-epics.md` and `english-helper-eval.md` are new); their `--report` findings from 49 shape and 190 content to 20 shape and 55 content. Every shape finding left is `file-size`, except three `section-size` (`conducting.md` *Running with workers*, and the two allowlist tables of `drill-generation.md`, whose rows code reads), and 45 of the content findings are `restated` sentences that are also in `.claude/agents/` (part 4's). Each script the pages explain prints its flags on `--help`; every cited id stays, and no numbered step was renumbered. *Decided by agent* (`meta-docs-procedures.md`): 2026-12-09, *Standing epics* and *Model eval (paid)* move to pages of their own (medium, not flagged, `5dc6e9b39`); 2026-12-09, the paused recall-check text goes from `planning.md` and `conducting.md`, and `conductor.md` keeps one line saying the check is paused (medium, not flagged, `5147cf7d5`). Plan `meta-docs-notes.md` landed 2026-12-09 (part 3, the notes): the 18 notes pages under `docs/meta/` from about 86,700 tokens to about 69,650, their `--report` findings from 34 shape and 28 content to 18 shape (`file-size` only) and 3 content (two `restated` against `AGENTS.md` and a false `history` hit); `lint:prose`, `changed-sections`, `wording-only`, `release`, `page-readers` and `lint:agent-summaries` now print their flags on `--help`; *Claritish track* moved to `claritish-style.md` and *Cheat sheets* to `procedures/cheat-sheets.md` (about 1,770 tokens). Decided by agent (`meta-docs-notes.md`): 2026-12-09, *Claritish track* moves to `claritish-style.md` and *Cheat sheets* to `procedures/cheat-sheets.md`, each keeping its id (medium, not flagged, `3cde1cc03`). Plan `meta-docs-always-loaded.md` landed 2026-12-09 (part 4, the always-loaded files): the ten definitions under `.claude/agents/` from about 24,640 tokens to 16,600 (`outline`: auditor 940 to 952, checkpoint-writer 1,893 to 1,826, conductor 5,817 to 1,839, optimization-applier 2,367 to 990, planner 2,801 to 1,745, researcher 1,307 to 1,461, retro 3,272 to 3,036, run-merger 473 to 459, style-editor 1,520 to 1,523, worker 4,252 to 2,767) and `AGENTS.md` from 8,146 to 6,953; their *Repo rules* blocks are generated from `scripts/agent-rules.json` by `npm run agent-rules`, whose check mode is a job of the build and of the scoped verify (`agent rules`); 18 conditional worker rules go into briefs from `scripts/lib/brief-rules.ts`; the caps for part 5 are in `scripts/lib/meta-docs-agent-caps.json` (current tokens times 1.1, rounded up to the next 50). Decided by agent (`meta-docs-always-loaded.md`): 2026-12-09, the part 4 caps go in `scripts/lib/meta-docs-agent-caps.json`, `AGENTS.md` beside the ten definitions (medium, not flagged, `5c7283173`). Plan `meta-docs-lint-shape.md` landed 2026-12-09 (part 5, the shape and content lint): `npm run lint:meta-docs` fails on a references or shape finding, and on a content finding in `AGENTS.md` or `.claude/agents/`, and prints a content finding on any other page as a warning (20 at landing); page records and the six listed sections are in `scripts/lib/meta-docs-sizes.json` (sections keyed by heading text), raised by `--record FILE`; `CONTENT_ALLOW` in `scripts/lib/meta-docs-content.ts` holds 12 entries; six shared rules moved into `scripts/agent-rules.json` and seven definitions were reworded, each under its cap. *Decided by agent* (`meta-docs-lint-shape.md`): 2026-12-09, `AGENTS.md` is held as an agent definition is, its content findings failing and its size held to its cap (medium, not flagged, `96c651e2e`); 2026-12-09, the `CONTENT_ALLOW` entries, each a threshold or timeout a rule states, with its `why` (high, not flagged, `e1d8c1299`).

**Priority:** 0

**Related:** [meta-docs.md](../../../meta/meta-docs.md) (the policy), [agents-md.md](../../../meta/agents-md.md), [optimizations.md](../../../meta/procedures/optimizations.md#tiers), the engine pages [interpreter.md](../../../meta/interpreter.md), [realizer.md](../../../meta/realizer.md), [solver.md](../../../meta/solver.md), [grammar-tables.md](../../../meta/grammar-tables.md), [parser-pipeline.md](../../../meta/parser-pipeline.md), [mind-map.md](../../../meta/mind-map.md), the procedures under `docs/meta/procedures/`, the agent definitions under `.claude/agents/`, `AGENTS.md`, [`scripts/lint-anchors.ts`](../../../../scripts/lint-anchors.ts), [`scripts/page-readers.ts`](../../../../scripts/page-readers.ts), [`scripts/brief.ts`](../../../../scripts/brief.ts), [code-layout.md](../../../meta/code-layout.md)

**Design authority:** *none* (editor notes, agent definitions, code comments and tooling; no form, reading, data or engine output changes).

## Problem

The pages agents read cost tokens on every read and drift from the code, and nothing checks them. Measured 2026-12-09:

- The flat pages under `docs/meta/` hold about 1.35M characters and the procedures about 440k. The six engine pages are about 130k tokens of that, and [interpreter.md](../../../meta/interpreter.md) alone about 59k.
- The engine pages were written as specs before the engines existed. Their large tables now restate what the grammar rows under `src/grammar/` state and what `npm run class-row`, `solve-rows` and `grammar-rows` print. No test reads an engine page as data.
- About 170 files under `src/` and `scripts/` cite the three largest engine pages by path or anchor, mostly in header comments, so those pages work as long-form comments kept in another file.
- The agent definitions took 113 commits in a month, 33 of them optimization commits, for a net gain of about 500 lines: `conductor.md` is about 6.1k tokens and `worker.md` about 4.3k, paid on every launch.
- `lint:anchors` checks Markdown links only, outside code spans. Backticked paths, commands, flags and identifiers, cites of a meta page from code, and everything in `.claude/agents/` are unchecked. One trim on 2026-12-09 had to correct the same value in three procedures.

## Goals

- Every page under the [policy](../../../meta/meta-docs.md) meets it.
- Each engine page is cut to the [engine page](../../../meta/meta-docs.md#engine-pages) shape, and what it loses is deleted.
- The build fails on a dead reference in a meta page, a procedure, `AGENTS.md` or an agent definition, and on a page or section that grows past its recorded size.
- Agent definitions hold what most launches use; the rest reaches a worker through its brief.

## Non-goals

- The grammar pages under `docs/grammar/`, and the files under `docs/backlog/` and `docs/plans/`.
- The entries of the [record files](../../../meta/meta-docs.md#record-files).
- Changing what any rule means. A trim deletes, moves or shortens. A rule that looks wrong goes to `docs/backlog/follow-ups.md`.
- Any change to engine output, or to code beyond comments, doc comments, `--help` text, the lint, the brief generator and the generators this epic adds.

## Design

### Method
<a id="method"></a>

Every trim story works the same way:

1. **Classify.** Sort each section of the page by the policy's [keep](../../../meta/meta-docs.md#keep) list and [cut-or-move](../../../meta/meta-docs.md#cut-or-move) table. The lint's report ([part 1](#part-1-the-reference-lint)) lists the shape and content findings to start from.
2. **Move before deleting.** Text that goes to a header comment, a doc comment, a row or `--help` lands there in the same unit that deletes it from the page. A hand-written note that exists nowhere else is never dropped: when a mirror table holds one, it moves onto its row first. The engine pages and the tool pages are the exception: [part 2](#part-2-the-engine-pages) and the tool pages of [part 3](#part-3-procedures-and-notes) delete and move nothing.
3. **Retarget.** Every link and cite into a moved or deleted section is pointed at what now holds the content: links from other pages, cites in code comments and test names, rows in `AGENTS.md`, mentions in agent definitions, and the registry targets in `scripts/page-readers.ts`. `npm run lint:anchors` and the reference lint find the leftovers. Edits to `AGENTS.md` and `.claude/` are the conductor's ([one session or several workers](../../../meta/procedures/planning.md#one-session-or-several-subagents)).
4. **Report sizes.** The story's last phase report gives each page's token count before and after (`npm run -s outline`).

### Part 1: the reference lint

A new lint, `npm run lint:meta-docs` (`scripts/lint-meta-docs.ts`), run by the build beside `lint:anchors` and by `npm run verify -- --changed` when a file it scans, or a file it resolves against, changed. It scans the pages under `docs/meta/` except the record files, `AGENTS.md`, and `.claude/agents/*.md`, inside code spans as well as outside.

The **references** group fails the build:

1. **Paths.** Every backticked or linked repo path exists. Skipped: a path with a placeholder (`<plan>`, a glob, `…`), a backlog or plan file named by its bare filename, and a path under `tmp/`, where only the tier folder is checked against `src/tmp-paths.ts`.
2. **Commands.** Every `npm run NAME` names a script in `package.json`.
3. **Flags.** Every `--flag` in the same code span as a command appears in that script's source. This is a text match: it catches a removed flag, not a changed meaning.
4. **Identifiers.** A backticked span shaped like code (`camelCase(`, `UPPER_SNAKE`, `Type.field`) is declared somewhere under `src/` or `scripts/`. The plan measures the hits first and narrows the shapes until an allowlist of about 30 entries, each with a reason, covers the rest.
5. **Cites from code.** A `docs/meta/x.md` or `x.md#id` naming a meta page, in a comment, string or test name under `src/` or `scripts/`, resolves to a page and an id.

The story fixes what the group finds (a dead reference is corrected, or its sentence is deleted under the policy) so that the build starts green. Each failure prints `file:line`, the span, and the rule's anchor in a new *What the build checks* section of [meta-docs.md](../../../meta/meta-docs.md).

The **shape** and **content** groups ([part 5](#part-5-the-shape-and-content-lint)) are built here in report mode only: `npm run lint:meta-docs -- --report` prints a summary line per page and writes the findings to a file under `tmp/logs/`. That report is the worklist for parts 2 to 4.

**Proof:** `npm run lint:meta-docs` exits 0 on the tree; a test with one failing fixture per check; `npm run build` passes.

### Part 2: the engine pages

Each engine page is rewritten to the [engine page](../../../meta/meta-docs.md#engine-pages) shape by the [method](#method), except that nothing moves ([decided](#decided) 10): what a page loses is deleted, and git history keeps it. No story adds text to a row, a header comment, a doc comment or `--help`. A cite of a deleted section, in a code comment or on another page, is cut back to the page when the page still covers the subject, and removed otherwise. What is known of each page:

| Page | Tokens | Deleted | Stays, shortened |
|------|--------|------|------------------|
| `interpreter.md` | 59k | Mirror tables: the pair table (18k), the classification table, family profiles, construction ids, and the cells of boundaries, discourse slots and scope statements that rows or code state. Walk-throughs: the loop, matching, the log. | Terms; the reader rules, as invariants; the host contract and writing a host; parse or reading; what a knowledge view promises. |
| `realizer.md` | 22k | The canonical choices index; the code section. | The meaning view; which choices stay code, and why; the ratchet's rules; gaps and variants as how-to. |
| `solver.md` | 16k | The translation table and *Notes on the rows*; encoding; the CLI's flags. | Adding a row; what stands; what a job promises. |
| `grammar-tables.md` | 17k | *A migration batch*: the migration landed 2026-12-06. The field list of *What a row holds*. Each tool's flags. | Cross-field rules a type cannot state; statuses; changing a family with rows; what each tool is for. |
| `parser-pipeline.md` | 10k | Goals, non-goals, stack, custom code budget, repo layout, risks, shipped versus leftover; the pipeline walk-through. | Overlay kinds; word slots; adding an overlay kind. |
| `mind-map.md` | 3.5k | Drawing detail that the code and its tests state; the code section. | What the map never does; the invariants of the drawing rules. |

Targets, not caps: `interpreter.md` about 6k tokens, `grammar-tables.md` about 4k, `realizer.md` and `solver.md` about 3k each, `parser-pipeline.md` about 2k, `mind-map.md` about 1k. A plan that cannot meet one says which kept section holds it up.

The plan checks these before it deletes, since neither was verified when this epic was written:

- **Read-by registries.** The grammar pages' read-by blocks name registry sections of `interpreter.md` and `realizer.md` (pair rows, boundaries, discourse slots, classes, canonical choices; `scripts/page-readers.ts`). Each gets a target that still exists: a kept section, or the page.
- **Cited anchors.** Procedures and `AGENTS.md` cite `solver.md#adding-a-row`, `realizer.md#round-trip`, `realizer.md#code`, `parser-pipeline.md#overlay-kinds`, `parser-pipeline.md#adding-an-overlay-kind` and `interpreter.md#classification-table`. A kept section keeps its id.

Three stories: the interpreter; the solver and the realizer; the grammar tables, the parser and the mind map.

**Proof**, each story: the diff under `src/` and `scripts/` changes only comments and the registry targets; the full verify passes; `npm run lint:meta-docs` and `npm run lint:anchors` exit 0; the sizes are reported.

### Part 3: procedures and notes

The [method](#method) over the remaining pages, in two stories.

- **Procedures:** every file under `docs/meta/procedures/`. Steps whose order matters stay, and so does each *Keeping in step* pointer from a procedure to the script that carries it out. A flag's meaning is cut from a page only once the script's `--help` states it. A section most readers skip becomes its own file with an `AGENTS.md` row. A long paragraph under a bold lead-in and an `<a id>` gets a heading. `conductor.md` reads steps of `conducting.md` by number, so a renumbering updates that reading list in the same commit.
- **Notes:** the flat pages under `docs/meta/` other than the engine pages and the record files. The content policy pages for grammar writing are mostly *keep*; expect history, quoted output and restated rules to go. The pages that describe a generator or a tool ([flashcards.md](../../../meta/flashcards.md), [ageben-spec.md](../../../meta/ageben-spec.md), [wizard-game.md](../../../meta/wizard-game.md), [code-layout.md](../../../meta/code-layout.md)) take the engine page shape the way [part 2](#part-2-the-engine-pages) does ([decided](#decided) 10): what a page loses is deleted, nothing moves, and a cite of a deleted section is cut back to the page or removed. A section that `AGENTS.md` or a procedure cites keeps its id.

**Proof**, each story: `npm run build` passes; `npm run lint:meta-docs` and `npm run lint:anchors` exit 0; the report's finding count for the story's pages, before and after; the sizes are reported.

### Part 4: always-loaded files

One story, run alone (`global`), since it rewrites the files every conductor and worker starts from.

- **Agent definitions.** Each file under `.claude/agents/` is rewritten to the six parts of [always-loaded files](../../../meta/meta-docs.md#always-loaded-files). Workers write each new definition as a draft in the run-state folder, and the conductor moves it into place. The plan keeps a table, in the run-state folder, of every line removed and its new carrier (brief generator, procedure section, hook message, or deleted, with the reason), so that no rule is lost without a decision.
- **Conditional rules.** A rule that only some units meet (`engine-diff`, `sweep`, `round-trip`, `grammar-rows -- --prose`, the realizer tables, JSON under `data/`, a stub to fill) moves into `scripts/brief.ts`, which writes it into a brief when the unit's items, checks or **May edit** list name what it is about, with a test per rule. The conductor's own conditional rules move into the sections of [conducting.md](../../../meta/procedures/conducting.md) and [runs.md](../../../meta/procedures/runs.md) its reading list names.
- **Generated *Repo rules*.** One rules file holds each rule once: an id, its one-line text, and the agents that get it. It does not sit under `.claude/agents/`, where every `.md` file is an agent definition. A generator writes each definition's *Repo rules* block between markers, and the build fails on a stale block, as it does for the cheat sheet blocks. [agents-md.md](../../../meta/agents-md.md#custom-agents) is updated: a changed `AGENTS.md` rule is changed in the rules file.
- **No incident citations and no paused text.** A rule keeps a reason of one clause. The paused recall-check instructions are deleted.
- **`AGENTS.md` Tooling notes.** The same tests: a note longer than its rule moves its detail to the owning page or the tool's `--help`, and keeps one line.
- **Caps.** The story records each definition's trimmed token count plus 10% as its cap, for [part 5](#part-5-the-shape-and-content-lint) to enforce.

A ledger entry whose fix was a sentence in an agent definition keeps its watch, since a probe reads transcripts. Its `git revert` may no longer apply cleanly; the applier already handles a revert that conflicts.

**Proof:** each definition's token count before and after; the removed-lines table has no row without a carrier or a reason; `npm test -- scripts/brief.test.ts` passes with the new per-rule tests; the generated blocks are fresh in `npm run build`; `npm run lint:meta-docs` exits 0.

### Part 5: the shape and content lint

The groups that part 1 built in report mode start to fail the build, once parts 2 to 4 have landed.

**Shape** fails, with a ratchet:

6. **Anchors on headings.** Every `<a id>` sits on a heading.
7. **Section size.** No stretch between headings exceeds a cap, set near 1,500 tokens from the report as it stands after the trims. A section still over it is listed in a ratchet file and may shrink but not grow.
8. **File size.** A page may not grow past its recorded size unless the record is raised in the same commit. An agent definition has the hard cap part 4 recorded.

**Content** warns on a meta page and fails on an agent definition:

9. **History markers** in prose: a date, a unit id such as `P3 E2`, a duration or a token count.
10. **Quoted tool output:** a code span that starts with a script's log prefix.
11. **Restated sentences:** a run of about 12 words or more that appears on two pages, outside generated blocks.

Checks 9 and 10 are pattern matches and carry a small allowlist. The lint cannot tell that a paragraph restates what code does, or that two pages give one value differently; those stay with the policy.

*What the build checks* in [meta-docs.md](../../../meta/meta-docs.md) gains these rules in the same change.

**Proof:** `npm run build` passes on the tree; a test with one failing fixture per check; a test that a page grown past its record fails and passes once the record is raised.

## Decided

User decisions, 2026-12-09:

1. **Scope.** The policy covers the notes under `docs/meta/`, the procedures, `AGENTS.md` and the agent definitions. The record files are exempt.
2. **Engine pages.** They were specs before the engines were built and are not needed as specs now. Each keeps only the [engine page](../../../meta/meta-docs.md#engine-pages) shape.
3. **Values and defaults.** A value a command prints is on no page.
4. **Repo rules** are generated from one rules file, not restated by hand.
5. **Incident citations** are dropped from agent definitions and guidance pages; the ledger holds them.
6. **Caps** are set from the trimmed sizes plus about 10%, not picked beforehand.
7. **Conditional rules** go to the brief generator for workers and to the conductor's procedures for the conductor.
8. **The lint** has the three groups of parts 1 and 5, with their severities.
9. **The policy lives** in [meta-docs.md](../../../meta/meta-docs.md), with `agents-md.md` as its special case.
10. **Engine pages and tool pages delete outright.** Decided after the stories were written, to make the epic smaller: what an engine page loses is deleted, not moved to rows, comments or `--help`, and git history keeps it. The cost the user accepted is that a note only the page held leaves the working tree. The three engine stories were resized from 4, 3 and 2 to 2, 2 and 1. The same holds for the four tool pages of part 3 (`flashcards.md`, `ageben-spec.md`, `wizard-game.md`, `code-layout.md`); the notes story keeps its size.

## Open decisions

None.
