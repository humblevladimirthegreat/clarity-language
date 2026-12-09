# Trim `grammar-tables.md`, `parser-pipeline.md` and `mind-map.md` to the engine page shape

**Status:** READY, 2026-12-09, planned by the run queue.

**Epic:** `meta-docs-trim.md`, part 2, the grammar tables, the parser and the mind map (story `meta-docs-engine-tables-parser-map.md`, all of it)

**Related:** [grammar-tables.md](../../meta/grammar-tables.md), [parser-pipeline.md](../../meta/parser-pipeline.md), [mind-map.md](../../meta/mind-map.md), [meta-docs.md](../../meta/meta-docs.md), `src/grammar/endings.ts`, `.claude/agents/conductor.md`.

## Implementation plan

The design is `meta-docs-trim.md#part-2-the-engine-pages`, by `meta-docs-trim.md#method`, with decision 10 of `meta-docs-trim.md#decided`: what a page loses is deleted and nothing moves. Line numbers were checked against the tree at `afd72072f` on 2026-12-09, and are of the pages before the trim.

What the survey found:

- **The pages.** `docs/meta/grammar-tables.md` is 340 lines and 17,494 tokens (`npm run -s outline`), `references 0, shape 5, content 4` in `npm run -s lint:meta-docs -- --report`. `docs/meta/parser-pipeline.md`: 407 lines, 9,690 tokens, `references 0, shape 2, content 3`. `docs/meta/mind-map.md`: 115 lines, 3,730 tokens, `references 0, shape 1, content 0`. Each id but the ones that heading slugs give is an `<a id>` on the line under its heading, which the shape check accepts.
- **One grammar row quotes a page.** `src/grammar/endings.ts` line 68 (row `word.reading.overlay`) cites `parser-pipeline.md#overlay-kinds` with the quote *`classify` maps `kind` → `LexReading`; morph gloss uses `gloss`.*, which sits on line 120 of the parser page. `citeProblem` (`src/grammar/check.ts` line 733) fails on a quote its section no longer holds, so that sentence stays in that section, character for character. No row cites the other two pages.
- **No test reads the pages as data, or needs their length.** `scripts/page-readers.ts` names none of them (it records the row cite above as a reader). `scripts/lib/test-doc-reads.json` lists the three only under `scripts/lint-meta-docs.test.ts`, which reads the whole folder. No allowlist of the meta docs lint names them.
- **Every id code or a page cites stays.** Cites with an id: `grammar-tables.md#rows` (`docs/meta/realizer.md` line 26, `docs/meta/parser-pipeline.md` line 261, `src/interpret/classes.ts` line 3, the `describe` title at `src/interpret/classes.test.ts` line 16), `#functions-that-stay` (`docs/meta/realizer.md` line 88, `src/realize/realize-fns.ts` line 1), `#families` and `#changing` (`docs/meta/unassigned-reserved.md` line 22), `#tools` (`docs/meta/grammar-docs.md` line 287), `#positions` and `#statuses` (links in `docs/backlog/epics/ready/trait-tables.md`, which `lint:anchors` reads); `parser-pipeline.md#overlay-kinds` (`AGENTS.md` line 65, `docs/meta/procedures/lexicon.md` line 3, the row above), `#adding-an-overlay-kind` (`docs/meta/procedures/planning.md` line 193, `src/lexicon-search.ts` line 39), `#closed-forms-follow-lexicon` (`docs/meta/glosses.md` line 217), `#word-slots` (a backlog file). `mind-map.md` is cited by no id anywhere; its `#code` is linked only from its own line 30. Each of these cites still finds what it names in the contracts below, so no file under `src/` or `scripts/` changes.
- **What goes is cited by words only, but four places need an edit** (the conductor's, [after the merge](#after-the-merge)): `docs/meta/grammar-docs.md` line 287 sends the reader to `#tools` for which headings carry a trait badge, which the trimmed *Tools* no longer says (the rule is `src/grammar/trait-badge.ts` and its test). `.claude/agents/conductor.md` line 35 names *A row unit the Fields report settled* in `docs/meta/grammar-tables.md`, a rule of the batch template (line 298) that goes with *A migration batch* ([open decisions](#open-decisions)). The one Markdown link to a `batch-*` id is `docs/backlog/ideas/optimization/tips-from_grammar-tables-close-refactor.md` line 4 (`#batch-checks`), which `lint:anchors` fails once the id goes. The fenced sample story at `docs/meta/procedures/backlog.md` line 24 says *per the batch template in grammar-tables.md*.
- **Two follow-ups close with the trim.** `docs/backlog/follow-ups.md` line 36 (the grammar tables page's line 247 on a reservation row's `wordShape`) and line 71 (`docs/meta/mind-map.md` line 68, the kinds *are links in the reader's table*): both sentences go.
- **Stale text the trim deletes.** The overlay kinds table of the parser page (lines 122-152) lists `means`, which is in neither `OVERLAY_KINDS` (`src/lexicon-search.ts` lines 40-71) nor `data/lexicon-overlays.csv`, lacks `pairing`, and gives readings that are not `LexReading` values. The trait badge paragraph (grammar tables, lines 249-255) says one heading is left out, where `BADGE_SKIP` holds two.
- `vue-tsc` is still missing from the shared `node_modules`, so `npm run build` stops at its `tsc vitepress` job. The whole-corpus `lint ageben` fails on four keys (`resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional`, `resolve.supposition`) with no change of the branch's own; both are in `docs/backlog/follow-ups.md` (lines 31 and 59).

So the story is one phase of three units, one page each, that share no file and read nothing the others write. The page contracts below fix each trimmed page's sections and ids before any unit starts. The conductor then makes the four edits above and the `AGENTS.md` rows, and runs the proofs.

At the end of the phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### The grammar tables page

The trimmed `docs/meta/grammar-tables.md` has these sections, in this order, with these ids and no others. G1 writes them. *Holds* gives the old lines each section is written from. A heading keeps exactly its old text, and its `<a id>` stays on the line under it.

| Section | Id | Holds after the trim | Gone |
|---------|----|----------------------|------|
| (the opening, no heading) | | Line 4, the design authority, as it is. The first two sentences of line 6, as the purpose, and its links to the interpreter, solver and realizer pages as routing. One clause of line 3: `npm run class-row` and `npm run solve-rows` print the class keys and the translation table, and a rule still in code is a key of `PREDICATE_FNS` or `SOLVE_FNS` | The status line 3 (its family inventory and walk-through); the list of what the page owns in line 6 |
| `## What a row holds` | `rows` | Line 11: a grammar file holds literals only, a rule no field holds is reported as a missing field, and a rule that needs code names a function by id (`npm run grammar-rows -- --lint`). Line 26, as terms: accept, reject, same and differ witnesses, and that a reject fails with its row's rejection (`src/grammar/check.test.ts`). Lines 37-42: the registry is derived from the rows, its anchor fallback (`taughtAt` or `messageAt`, then the first cite, then the site), and that summary, message and reader text are output text (`src/grammar/registry.test.ts`). One sentence of line 43. Lines 45-50, in two sentences: the class keys live on the rows (`reads.classKey`, else `idKey`; frame keys on `forms`), and a key no row states, or two notes for one key, fails (`src/grammar/check.test.ts`). Lines 51-55: the term *trait* in one clause with its links, the invariant of line 54 (`src/grammar/traits.test.ts`) and the decision of line 55 with its reason. One clause of lines 56-58 (a `fn` entry carries its texts, so the function keeps only the guard and what it computes). Line 59 (`src/interpret/solve-fns.test.ts`). Line 60. One clause of lines 62-67: `prefer` states the canonical choice, with its link | The table of lines 13-22; the set and set-row fields of lines 24-25; the slot, partner, `body`, `SET_PARTS` and ending fields of lines 27-36; the fail lists of lines 44, 50 and 61; the trait values of line 53; the rest of lines 56-58 and 62-70 |
| `### Functions that stay` | `functions-that-stay` | Lines 75 and 86 as one or two sentences: a rule that stays code is a `PREDICATE_FNS` key (a `REALIZE_FNS` key for the realizer) with a reason, and the test fails a name no row gives and a missing name (`src/interpret/predicate-fns.test.ts`, `src/realize/realize-fns.test.ts`). The four reason names of lines 77-82, as terms in one line | The reason table; the count of names and the walk-through of line 75; the five rows of line 84 |
| `## Families with rows` | `families` | Line 91: a family is a folder or a file under `src/grammar/`, a file until it passes the size limit, and `prose.judged` lists the pages it judges. One clause of line 126: a family row carries only a frame key's form. Line 128: a cite on a meta page counts | The table of lines 93-124; the examples of line 126 |
| `## Statuses` | `statuses` | Lines 133-140 as four statuses, one line each, with what each needs (cite, note, decision; `src/grammar/check.test.ts`). One clause of line 142 (a cited `allowed` row that rejects counts as ruled). Line 146: the term *reservation row* and its rule (a witness or `noSpelling`; `advice` and `site` only on an open or closed row). One sentence of line 150: rows that raise no id are found by a second pass after a failure, and the error keeps its class and gains `shape`. One sentence of line 152, naming the check and `src/grammar/word-shapes.test.ts`. One sentence of line 154 (reservation rows are the unassigned page's entries; `src/grammar/render-reserved.test.ts`) | Line 144; the `wordShape` part kinds of line 148; the field glosses and examples |
| `## Cites and verdicts` | `verdicts` | Line 159 (the quote stands in its section, with whitespace and emphasis removed; the first cite is where the row sits). Lines 161-165 condensed: backed, noise and pending, and that every absolute on a judged page has a verdict. The first rule of line 167 (a reworded quote loses its verdict) | The *accepted* label detail of line 167 |
| `## Positions and scopes` | `positions` | One clause of line 172: a position is a parse-tree site that the parser and the hook-job pass share, not a realizer slot. The invariant of line 180: a live row with a field the parser cannot read fails every parse (`src/parse/enforce-rows.test.ts`) | Lines 174-178 and 182-202; `### Number bodies` and its id `number-body`, lines 204-226 |
| `## Tools` | `tools` | One line per script, saying what it is for and no flag: `grammar-rows` (its jobs by name, with *`--help` lists its modes*), `unassigned-rows`, `grammar-sets`, `class-row`, `solve-rows`, `engine-diff`, `rejection-of`. Line 247 in one sentence (what the build job runs) | The table of lines 230-245 (flags and output); the trait badge paragraph of lines 249-255 |
| `## Changing a family with rows` | `changing` | Lines 260-265 as four steps with their commands. One clause of line 267 (state the key on the row in the same change). Line 269, short. Line 271, short | The field names of line 267 |

*A migration batch* (lines 273-340) goes whole, with its six subsections and the ids `batch-template`, `batch-scope`, `batch-phases`, `batch-items`, `batch-digest`, `batch-checks` and `batch-sizing`.

### The parser page

The trimmed `docs/meta/parser-pipeline.md` has these sections, in this order, with these ids and no others. P1 writes them. Each kept heading keeps exactly its old text, its level as the table gives it, and its `<a id>` on the line under it.

| Section | Id | Holds after the trim | Gone |
|---------|----|----------------------|------|
| (the opening, no heading) | | Line 3, `<!-- retie: skip -->`, as it is. The design authority of line 6. Line 8, as the purpose. The limits, one sentence each: the docs are fixed or the input rejected, with no backtracking across stages (line 16); no lexicon calls inside Peggy (line 92); recovery is off (line 256); resolve only annotates, and the parse tree is unchanged after it (line 269) | The status line 5; Goals, Non-goals and Stack (lines 10-36); the diagram and the stage walk-throughs (lines 37-109, 173-198, 267-284); Custom code budget, Repo layout, IR, Browser / bundle size, What is shipped vs leftover, Risks and Cross-links (lines 285-407) |
| `## Closed forms follow the lexicon` | `closed-forms-follow-lexicon` | Line 113 in one or two sentences: a hosted overlay is its published root plus an ending, with no private spelling and no coined root (`src/lexicon-search.test.ts`). Line 115 in one clause (vowel-series join stems are exempt) | The examples |
| `## Overlay kinds` | `overlay-kinds` | Line 120, with the sentence the row quotes character for character (*`classify` maps `kind` → `LexReading`; morph gloss uses `gloss`.*); the kinds are `OVERLAY_KINDS` in `src/lexicon-search.ts`. Line 154 in one sentence naming `stanceGrade` and `src/parse/overlay-grade.test.ts`. Line 156 in one or two sentences: every tool spells `pos cite` through `overlaySpelling` / `overlayPrefix`, and it is a same-role word only inside a clause (`src/parse/parse.test.ts`). The pronoun clause of line 158 | The table of lines 122-152; the *not yet covered* sentence of line 154; the token-class detail of line 156; the rest of line 158 |
| `### Adding an overlay kind` | `adding-an-overlay-kind` | The steps of lines 163-171, one line each, with step 1 naming `OVERLAY_KINDS` in `src/lexicon-search.ts` and `data/lexicon-overlays.csv` in place of *its row in the table above*. Every path, symbol and anchor these steps name exists | Nothing else |
| `## Word slots` | `word-slots` | Line 261 in one or two sentences: enforce reads letters through `wordRuleAllows` and keeps no letter sets of its own, and ending rules stay in code (`src/parse/enforce-rows.test.ts`). Line 263 as one clause with its link to `grammar-tables.md#statuses` | The rest of line 263; line 265 |
| `## Why the remaining passes stay` | `why-passes-stay` | Two sentences: line 202 (the passes stay because reading them by place fails the LR(1) check) and line 235 (when to revisit precedence) | The measured tables of lines 204-218 and the rest |
| `## Reshaping that stays after the parse` | `reshaping-stays` | Two sentences: line 240 (a post-parse rule decides on a word not yet read) and line 252 (moving one into the grammar trades it for a context retype) | The rule table and the rest |

### The mind map page

The trimmed `docs/meta/mind-map.md` has these sections, in this order, with these ids and no others. M1 writes them.

| Section | Id | Holds after the trim | Gone |
|---------|----|----------------------|------|
| (the opening, no heading) | | One routing line from line 3: the code is `src/mind-map/`, the Map view on the Inspect page draws it, `npm run mind-map` prints it. Line 4, the design authority, shortened. Line 6, as the purpose, without the clause about the epic `mind-map-view.md` (the map is always a tree; `src/mind-map/place.test.ts`) | The status line |
| `## What the map never does` | `what-the-map-never-does` | The five bullets of lines 10-14, one sentence each, naming the test the survey found: line 12 `src/mind-map/links.test.ts`, line 13 `src/mind-map/place.test.ts`, line 14 `src/mind-map/build.test.ts`; lines 10 and 11 hold by structure and name none | Their detail |
| `## Drawing rules` | `drawing-rules` | No subsections. One sentence each, naming its test: a single child merges and a clause node never does (line 27, `src/mind-map/build.test.ts`); text order (line 28, also `docs/grammar/.vitepress/lib/mind-map-layout.test.ts`); a frame's kind is lifted and its content folded (line 43); an unknown frame is a badge, so a new frame family needs no change here (line 44); an unsettled pair is shown, never resolved (the first sentence of line 45); a carried frame, with its reason (line 46, without its *Once the reader gives* clause); a list has no node, its members are siblings under one bracket (line 50); only keys of class `link` are drawn as links (line 54, `src/mind-map/links.ts`); a passage with a failing sentence still maps, with that sentence as an `unparsed` leaf in its place (line 72, `src/mind-map/map.test.ts`). The step of line 68: a new link kind needs its row in the classification table first, then a drawing rule. Line 92: the components read only `MapNode` and hold no grammar logic. Line 88, in one sentence, with its link to `code-layout.md#browser-entries` | The subsection headings; the tables of lines 20-25, 34-41 and 56-64; lines 29, 30, 66 and 67; the kind list of line 68; the retry of line 72; `## Code` with its id `code`, *The components* and *The CLI* (lines 74-115) |

### The page rule

These hold for G1, P1 and M1, each on its own page:

1. **Write to the contract.** The sections of the page's table, in that order, each heading with exactly the level and text the table gives, and an `<a id>` only where the table's id differs from the heading's slug, on the line under the heading. Read only the old lines the *Holds* cells name, by range.
2. **Shape of a kept sentence.** Each invariant is one sentence that names the test file pinning it; each decision keeps a reason of one clause; a term is one line. Drop every date, unit id, measured number, quoted tool output, flag and worked case. Write no table.
3. **Nothing moves.** Add no text to a code file, a row, a comment or `--help`, and change no `cite` or `quote` (`meta-docs-trim.md#decided`, decision 10).
4. **Check.** `npm run -s lint:meta-docs -- PAGE` prints no finding (a command, flag, path or identifier you name must exist); `npm run -s grammar-rows -- --check` prints `0 findings`; `grep -n '^#' PAGE` shows the contract's headings and no other; `grep -n '<a id' PAGE` shows only the table's ids. Report the page's line of `npm run -s lint:meta-docs -- --report` and its tokens (`npm run -s outline -- PAGE`), each beside the figure before.

### Phases

- **Phase 1, the three trims.** Units: G1, P1, M1. Then the steps in [after the merge](#after-the-merge). The three units share no file: each has one page. None needs another's output: each writes to its own contract, every id another page links stays, and the one cross-page link that a unit writes (P1's to `grammar-tables.md#statuses`) names an id that G1 keeps.

### Units

**G1 Rewrite the grammar tables page to the engine page shape** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*, *Engine pages*).
(1) Write `docs/meta/grammar-tables.md` anew to the contract of [the grammar tables page](#the-grammar-tables-page), by [the page rule](#the-page-rule), `meta-docs-trim.md#part-2-the-engine-pages` and `meta-docs-trim.md#method`. Never read lines 273-340 (*A migration batch*, about 4k tokens): they go whole. Keep the ids `rows`, `functions-that-stay`, `families`, `statuses`, `verdicts`, `positions`, `tools` and `changing`, which other pages and code cite. In *Tools*, a flag goes even where the script's header states it. Target about 4k tokens; above 5k, cut again, and report which section holds it up.
(2) Check and report by step 4 of [the page rule](#the-page-rule), beside 17,494 tokens and `references 0, shape 5, content 4`.
**May edit:** `docs/meta/grammar-tables.md`.

**P1 Rewrite the parser page to the engine page shape** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*, *Engine pages*).
(1) Write `docs/meta/parser-pipeline.md` anew to the contract of [the parser page](#the-parser-page), by [the page rule](#the-page-rule), `meta-docs-trim.md#part-2-the-engine-pages` and `meta-docs-trim.md#method`. Read only the lines the *Holds* cells name: 3-8, 16, 92, 110-172, 202, 235, 240, 252, 256, 258-266 and 269. The quote of `src/grammar/endings.ts` line 68 stays under `## Overlay kinds`, every character but whitespace, `*` and `_` unchanged; `npm run -s grammar-rows -- --check` must print `0 findings`. Keep the ids `overlay-kinds`, `adding-an-overlay-kind`, `closed-forms-follow-lexicon` and `word-slots`, which other pages and code cite. Target about 2k tokens; above 2.5k, cut again, and report which section holds it up.
(2) Check and report by step 4 of [the page rule](#the-page-rule), beside 9,690 tokens and `references 0, shape 2, content 3`.
**May edit:** `docs/meta/parser-pipeline.md`.

**M1 Rewrite the mind map page to the engine page shape** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*, *Engine pages*).
(1) Write `docs/meta/mind-map.md` anew to the contract of [the mind map page](#the-mind-map-page), by [the page rule](#the-page-rule), `meta-docs-trim.md#part-2-the-engine-pages` and `meta-docs-trim.md#method`. Read lines 1-73 and 86-92; never lines 94-115. The page has no `<a id>` after the trim. Where the contract names no test for a sentence and you find none in `src/mind-map/`, state the rule with no test rather than search further. Target about 1k tokens; above 1.3k, cut again, and report which section holds it up.
(2) Check and report by step 4 of [the page rule](#the-page-rule), beside 3,730 tokens and `references 0, shape 1, content 0`.
**May edit:** `docs/meta/mind-map.md`.

### After the merge

The conductor's own edits, in one commit after the units' merge:

1. `docs/meta/grammar-docs.md` line 287: replace *are in [the rows' tools](grammar-tables.md#tools)* with *are `src/grammar/trait-badge.ts` and its test*. Change nothing else on the page.
2. `docs/backlog/ideas/optimization/tips-from_grammar-tables-close-refactor.md` line 4: the link `grammar-tables.md#batch-checks` becomes `grammar-tables.md`, with its text unchanged.
3. `docs/meta/procedures/backlog.md` line 24, in the fenced sample story: *The spans and causation families, per the batch template in grammar-tables.md.* becomes *The spans and causation families.*
4. `.claude/agents/conductor.md` line 35: delete the sentence that starts *The one unit you may leave out is a batch row unit* and ends *name it on your phase report's **Units:** line.*, and nothing else ([open decisions](#open-decisions)).
5. `AGENTS.md`: rewrite the *Owns* cells of the `mind-map.md` row (line 99) and the `grammar-tables.md` row (line 100) from the headings the pages now have (`grep -n '^#' docs/meta/mind-map.md docs/meta/grammar-tables.md`), one clause per section: no *`src/mind-map/` files*, *Map view components* or *`npm run mind-map`* in the first, and the second's tool list kept only as far as *Tools* still names them.
6. `docs/backlog/follow-ups.md`: delete the entries of lines 36 and 71, once `grep -n "wordShape" docs/meta/grammar-tables.md` and `grep -n "reader's table" docs/meta/mind-map.md` show that the sentences they name are gone.

Then the proofs of `meta-docs-trim.md#part-2-the-engine-pages`:

7. `npm run -s lint:meta-docs` prints `OK`; `npm run -s lint:anchors` exits 0; `npm run -s grammar-rows -- --check` prints `0 findings`; `npm run -s page-readers` prints `OK`. A dead link left on another meta page is cut back to the bare page when its sentence still needs one, by the conductor, in the same commit.
8. `git diff --stat <the phase's first revision> HEAD -- src scripts` shows no file but `scripts/lib/test-doc-reads.json`. Run `npm run -s test-doc-reads`; when it lists `scripts/lint-meta-docs.test.ts`, record it with `npm run -s test-doc-reads -- --write scripts/lint-meta-docs.test.ts`.
9. One full `npm run verify` against the phase's baseline, with no `npm test` before it. If `node_modules/.bin/vue-tsc` is still missing, its build stops before the tests: then also run a full `npm test`, and report the build as blocked by the missing `vue-tsc`. The four `lint ageben` keys named in the survey are the branch's own baseline and no finding of this story.
10. The phase report gives each page's tokens and `--report` line before and after, the edits of steps 1 to 6, and each agent decision. Then the landing: the plan and its run state removed, and the clause *plan `meta-docs-engine-tables-parser-map.md` landed* with the sizes on the Status line of `meta-docs-trim.md`.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 2: `docs/meta/grammar-tables.md`, `docs/meta/parser-pipeline.md` and `docs/meta/mind-map.md` are cut to the engine page shape, what they lose is deleted, and nothing moves. This story changes no rule's meaning, no engine output and no file under `src/` or `scripts/`.
> - The plan's page contracts are binding: the headings and ids of each table are the page's, whatever a unit would have chosen. A unit that thinks a row wrong keeps to it and says so in its report.
> - Never change a grammar row's `cite` or `quote`. The parser page keeps the sentence `src/grammar/endings.ts` line 68 quotes.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names; a hook refuses a Read of a long page with no `limit`. Never paste build output into your context.
> - Line numbers are of the tree on 2026-12-09. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under the scratch folder, never inline (no heredoc, `-c` or `-e`).
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never run `git stash`: every checkout and worktree shares the stash stack.
> - Check with `npm run verify -- --changed`; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A scoped verify that fails only on the `lint ageben` keys `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` or `resolve.supposition` is the branch's baseline (`docs/backlog/follow-ups.md`): report the line and go on.
> - Stop and report, without working around, when: a premise here no longer holds; skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on; stop at the first item boundary once it passes 100k. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 120 words: **done** (one line), **counts** (tokens and the `--report` line, before and after), **headings** (the `grep -n '^#'` output), **contract** (any row you think wrong, or none), **kept without a test** (the sentences that name none), **conductor edits** (exact old and new text, or none), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `src/`, `scripts/`, `data/`, `docs/grammar/`, `docs/backlog/` and `docs/meta/procedures/`, and every other page under `docs/meta/`.

### Checks

- **At the start of the phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add G1 P1 M1`.
- **Each unit:** `npm run verify -- --changed` before its commit, and step 4 of [the page rule](#the-page-rule).
- **After the merge:** the steps in [after the merge](#after-the-merge); the full verify there is the final check. No engine item, so no `engine-diff` and no `round-trip`; no recall check; no change under `docs/grammar/`, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`: three unit commits; the conductor's edits of steps 1 to 6 in one commit, with the review-later decision of step 4 in its own commit before it; `scripts/lib/test-doc-reads.json` if step 8 records it; and the landing. Messages start `meta-docs-engine-tables-parser-map G1:` and so on (`meta-docs-engine-tables-parser-map phase 1:` for the conductor's own), then the co-author line.

## Open decisions

- **Review later: the conductor's rule for a row unit the Fields report settled leaves `.claude/agents/conductor.md`** ([after the merge](#after-the-merge), step 4). The sentence sends the conductor to *A row unit the Fields report settled* in `docs/meta/grammar-tables.md`, a rule of the batch template, and the epic deletes *A migration batch* (`meta-docs-trim.md#part-2-the-engine-pages`). The migration landed 2026-12-06, so no plan has batch row units. Options: delete the sentence; keep it with no section to point to; or keep the batch rule on the page, against the epic. **Recommendation:** (high) delete the sentence; the agent definitions are rewritten whole in part 4, and the rule has nothing left to apply to.
- **Autonomous: the overlay kinds table goes, not corrected** ([the parser page](#the-parser-page); *pages and tools in line*). The table is stale (it lists `means`, lacks `pairing`, and gives readings that are not `LexReading` values) and mirrors `OVERLAY_KINDS` and the CSV's `kind` column. The epic keeps *overlay kinds* as a section; it keeps the contract and the steps, and the kinds are where the code holds them. **Recommendation:** (high) delete the table, as the contract says.
- **Autonomous: three edits outside the story's pages** ([after the merge](#after-the-merge), steps 1 to 3 and 6; *writing*). The method's step 3 points every cite of a deleted section at what now holds it. The `#batch-checks` link in an idea file would fail `lint:anchors`; the sample story and `grammar-docs.md` promise sections that go; two follow-ups name sentences that go. Each edit removes or retargets words and changes no rule. **Recommendation:** (high) make them.
