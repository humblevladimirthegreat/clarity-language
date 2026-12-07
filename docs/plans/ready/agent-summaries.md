# Agent summaries delivered

**Status:** READY, 2026-12-07, planned by the run queue. Phase 1 done 2026-12-07 (S1 section rules and the forms report, S2 retie respells summaries; full verify PASS). Settled 2026-12-07 (autonomous, code shape, no ledger line): the forms check sets aside only letter notation, spans with `…`, and spans whose every word is an English-in-code word or a lone placeholder (`ROOT`), so bare endings, templates and code names count as forms (medium); retie reads summaries through a `summaries` option of `transformMarkdown` that only `rewriteMarkdown` turns on (high). Next: phase 2.

**Epic:** `after-the-tables.md`, part 2, agent summaries delivered (`after-the-tables.md#summaries`).

**Related:** `docs/meta/grammar-docs.md` (*Agent summaries*), `docs/meta/procedures/retie.md`, `docs/meta/procedures/english-helper.md` (*Batches*, *Oracle ablations*), `docs/meta/doc-style.md` (*What the build checks*).

**Depends on:** nothing unlanded (part 1 landed 2026-12-06).

**Decisions:** *audited*

## Implementation plan

The work runs through workers in three phases (phase 1 done). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. The design is `after-the-tables.md#summaries`, its decisions `after-the-tables.md#summaries-decisions` (all three settled; the paid check is approved at about $0.70).

What the research found on 2026-12-07, for the units' notes:

- A summary is one line, `<!-- Agent summary: … -->`, directly under a heading (after its `<a id>` lines); `SUMMARY_RE` (`src/lint/agent-summaries.ts:22`) and `headingSummaries` (line 40) find it. A generated row block follows it at once: `<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)` up to a line that is only `-->` (`BLOCK_START` / `BLOCK_END`, `src/grammar/render.ts:55-56`). Inside a block, form lines start `form ` (`formLines`, render.ts:302) and family lines start `family ` (`familyLines`, render.ts:360, followed by indented `  covers:` / `  composes with:` lines, which are not delivered). A page may hold several blocks. No parser of blocks exists; `stripBlocks` (render.ts:427) only removes them.
- Reading order: `docs/grammar/.vitepress/lib/reading-order.ts` imports nothing; scripts already import it as `../docs/grammar/.vitepress/lib/reading-order.js`. `pathPages(lessons?)` (line 431) gives bare file names in path order, `pageRelPath` (line 415) maps `clause.md` to `beginner/clause.md`, and `beginnerLessons` / `intermediateLessons` / `advancedLessons` (lines 105, 263, 315) give a band.
- `scripts/outline.ts` (359 lines): `main()` line 290, `--summaries` read at line 299; a directory goes to `outlineDir` (sizes only), a Markdown file to `outlineMarkdown` (line 339), which prints `headingSummaries` under each heading. Tests: `scripts/outline.test.ts`.
- Published agent files: all of them come from `scripts/lib/llms-txt.ts`. `cleanPageMarkdown` (lines 61-88) strips every HTML comment at line 85 (`.replace(/<!--[\s\S]*?-->/g, '')`); `loadPage` (103-107) stores the cleaned page, and `llmsFull` (218), `llmsSectionFile` (224) and the per-page copies (238) all reuse it, so a change there reaches every file. The reader notes are `SUMMARY` (171-172) and `NOTES` (174-181). Node-only. Tests: `scripts/lib/llms-txt.test.ts` (the test at line 24 expects `<!-- generated -->` to go).
- English helper: `buildHelperPrompt` (`src/english-helper/llm-prompt.ts:369-446`) puts *## Closed forms* at lines 397-407; `promptLinks` (line 140) is the canonical `page.md#id` set the input's cues point to; `promptForEnglish` (449) is what the CLI and the site call. `llm-prompt.ts` is in the browser bundle (`browser.ts:37`), so file reading stays in `load.ts` (`helperPayload`, line 102; `HelperPayload` in `browser.ts:40`; `createHelperData` near `browser.ts:65`). The site's data loader `docs/grammar/.vitepress/lib/english-helper.data.ts` calls `helperPayload()`.
- Paid eval: `scripts/english-helper-eval.ts`. `VARIANTS` line 78, `--variant` 80-84, `fileOf` 89 (`helper` writes `results.jsonl`, `report.md`, `report.json`; another variant `results-<variant>.jsonl`, `report-<variant>.md` / `.json`), `promptFor` 203-221, `compareVariants` 434-486 (pairs every stored variant, writes `report-variants.md`), and line 508 clears the results file. Output under `tmp/state/english-helper-eval/`, which already holds `results.jsonl` and `results-oracle-*.jsonl`. The 2026-12-01 `--only` list is in `docs/meta/procedures/english-helper.md` line 120; its first 20 items run from `clause-sequence.md:62` through `open-ranges.md:111`.
- Summary lint: `lintAgentSummaries` (`src/lint/agent-summaries.ts`) checks format, placement and coverage; `summaryBodiesOnly` feeds `scripts/lint-agent-summaries.ts`, whose plain run (now in `lintSummaries()`) parses each form. The build runs it at `scripts/build.mjs:138`; `package.json` has `lint:agent-summaries`. From S1: `summaryFormMisses(md): {line /*0-based*/; form}[]` and `formSetAside(form): "letter-notation" | "ellipsis" | "not-ageben" | undefined` (types `SummaryFormMiss`, `FormSetAside`) in `agent-summaries.ts`; `npm run lint:agent-summaries -- --forms` lists each miss as `page:line  form`, writes the list to `tmp/logs/agent-summary-forms.txt`, prints a count by page, and exits 0. A match is a plain substring test after whitespace normalisation, so a short form such as `-l` passes almost anywhere.
- Section reader (S1, `src/lint/section-rules.ts`): `sectionRules(markdown): SectionRule[]`, only headings with a summary, in page order; `SectionRule = { heading: Heading; title; level; ids: string[] (the heading's id, then each standalone `<a id>` line up to the next heading); summaryLine (0-based); summary; blockLines: string[] (the margin `form ` / `family ` lines of every row block between the summary and the next heading); text (heading to the next heading of the same or a higher level, fenced lines and the summary line left out, blocks kept) }`. It also exports `ROW_BLOCK_START` / `ROW_BLOCK_END`, which a test keeps equal to render.ts's. `section-rules.ts` and `agent-summaries.ts` import each other (functions only).
- S1's `--forms` run on 2026-12-07: 94 misses on 40 pages (stage 75, recipe 11, Claritish 8); 25 of them are bare endings, `xROOT` templates, `_N`, `bl-`, `unpickedHost`, `d[code > 1]` and `#forecast`, the rest example sentences or forms spelled otherwise. Per page: intermediate `join-relations` 12, `comparative-arity` 4, `for-a-sake` 3, `list-verbs` 3, `because-and-iff` 2, `more-turn-words` 2, 1 each `cause`, `collectives`, `digitless-exponents`, `discourse-hooks`, `feelings`, `more-occasions`, `rank-joins`, `residue-and-former`, `sentence-linkers`, `spans-as-words`, `stand-in-vowels`; advanced `more-numeric-prefixes` 10, `join-limits` 5, `numeric-derivation` 5, `special-values` 4, `hooked-joins` 1, `span-nesting` 1; beginner `predication`, `roles`, `very-and-slightly` 2 each, `clause`, `fill-ask-jobs`, `firm-soft`, `knowing`, `relations`, `spans` 1 each; Claritish `can-and-cant` 3, `allowed-required-agreed` 2, `feelings`, `how-you-know`, `thanks-and-sorry` 1 each; recipes `say-amounts` 6, `say-people-places` 4, `say-tense` 1. Phase 2's fix units rerun `--forms` for their list.
- No file tells an agent to read a summary before the prose today. `AGENTS.md` has no such line, nor any `.claude/agents/*.md`; custom subagents load their own agent file, not `AGENTS.md`. The policy is `docs/meta/grammar-docs.md` lines 257-276.

### Phases

- **Phase 2, delivery and the fixes.** Units: S3, S4, S5, S6, S7, S8. S3 edits `scripts/outline.ts`, S4 `scripts/lib/llms-txt.ts`, S5 `src/english-helper/`, and S6, S7, S8 the summaries of disjoint page sets (beginner, Claritish and recipe pages; intermediate; advanced). Each reads S1's merged `sectionRules` or its `--forms` report, and none reads another's output. After the merge, the recall check: `npm run english-helper-recall -- --check`, with its result on the Status line. The phase ends here because the forms check may fail the build only once every miss is fixed, and the paid check must run on the fixed summaries.
- **Phase 3, the check fails, the paid check, telling agents.** Units: S9, S10. S9 edits `src/lint/agent-summaries.ts`, `scripts/lint-agent-summaries.ts` and two meta pages; S10 edits `scripts/english-helper-eval.ts` and `english-helper.md`. They share no file. After the merge, the conductor applies the *telling agents* lines of [telling agents](#telling-agents) (`AGENTS.md` and `.claude/agents/` stay with the conductor), then runs the final check, deletes this plan and adds the plan's clause to the epic's Status line.

### Units

**S3 The summaries dump.**
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Grow `outline --summaries` per `after-the-tables.md#summaries` (*A dump*), on S1's `sectionRules`: `npm run -s outline -- --summaries docs/grammar/intermediate/` (a directory: its pages in reading order, pages outside the path after them by name), `--summaries --band beginner|intermediate|advanced` (that band's pages in path order, `pathPages` of the band's lessons mapped through `pageRelPath`), `--summaries PAGE…` (the pages named, put in reading order), and `--summaries --through PAGE` (every page of `pathPages()` up to and including `PAGE`, given as `clause.md` or a path). Each heading prints with its summary and then its block's `form` and `family` lines; a heading with no summary prints as today. A single Markdown file without these flags prints as it does now. When a dump runs past about 20k tokens, write it to a file under `tmp/logs/` via `tmpPath()` and print the path, the page count and the token count (decision 2 of [open decisions](#open-decisions)). Tests in `scripts/outline.test.ts` for each selection, the order, the form lines, and the file fallback. If `scripts/outline.ts` would pass about 800 lines, put the dump in a new `scripts/lib/outline-summaries.ts`.
**May edit:** `scripts/outline.ts`, `scripts/outline.test.ts`, `scripts/lib/outline-summaries.ts`, `scripts/lib/outline-summaries.test.ts`.

**S4 Summaries in the published agent files.**
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) In `cleanPageMarkdown` (`scripts/lib/llms-txt.ts:61-88`), before the comment strip at line 85, turn each agent summary into a `> Rules: <body>` line under its heading, followed by its block's `form` and `family` lines, each as a further `> ` line (S1's `sectionRules`), per `after-the-tables.md#summaries` (*Published files*). Every other comment, the rest of each row block included, is stripped as now. The full and section files reuse the per-page copy (`loadPage`), so check that they carry the lines and change nothing else there. Add one `NOTES` bullet (lines 174-181): a `> Rules:` line under a heading is that section's rules in brief, with its checked forms; read it before the prose. Tests in `scripts/lib/llms-txt.test.ts`: a summary with a block, a summary with none, a page whose other comments still go, and that the full file holds the same lines.
**May edit:** `scripts/lib/llms-txt.ts`, `scripts/lib/llms-txt.test.ts`.

**S5 Summaries in the English helper prompt.**
Agent `worker`, `model: opus`, effort `high`. Procedure `docs/meta/procedures/english-helper.md` (*Running the helper*, *Regression net*).
(1) Per `after-the-tables.md#summaries` (*The English helper*): in `load.ts`, build an `anchor → { summary, forms }` map from every page the helper loads, keyed by canonical `page.md#id` for each of a heading's ids (S1's `sectionRules`; `forms` = the block's `form` and `family` lines), and carry it in `HelperPayload` (`browser.ts:40`) and `createHelperData`. `llm-prompt.ts` stays Node-free. `buildHelperPrompt` gains an option, `summaries` (on by default; decision 1 of [open decisions](#open-decisions)), that adds a section after *## Closed forms*: for each section in `promptLinks` that has a summary, its anchor, the summary and the form lines, in `promptLinks` order, capped like the paradigm rows (reuse `PARADIGM_CAP` or a sibling constant). With the option off the prompt is byte-for-byte today's. Tests in `src/english-helper/llm-prompt.test.ts` and `src/english-helper/browser.test.ts`: the section lists the linked anchors' summaries, an anchor with no summary adds nothing, the option off gives the old prompt. Run `npm run english-helper-recall -- --check` before you report and give its line. Report the option's exact name and type for S10.
**May edit:** `src/english-helper/load.ts`, `src/english-helper/browser.ts`, `src/english-helper/llm-prompt.ts`, `src/english-helper/llm-prompt.test.ts`, `src/english-helper/browser.test.ts`.

**S6 Fix summary forms: beginner, Claritish, recipes.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/read-ageben.md` (*Parsing*).
(1) Run `npm run lint:agent-summaries -- --forms` and take the misses on pages under `docs/grammar/beginner/`, `docs/grammar/claritish/` and the recipe pages (`docs/grammar/say-*.md`, `docs/grammar/english.md`): 31 on 2026-12-07 (beginner 12, Claritish 8, recipes 11). Fix each in the summary, to what its section teaches (`after-the-tables.md#summaries`, *A forms check*): a form spelled otherwise in the section takes the section's spelling; a bare ending or template the section writes another way takes the section's way; an example sentence found only in the summary is replaced by one of the section's own examples or dropped; a form the section does not teach at all is dropped with the rule it stood for kept in words. Edit only the summary lines; change no section text, no row block and no form the section teaches. Check the changed forms in one `node scripts/parse.mjs --check-lexicon` call. When done, the report shows no miss on your pages.
**May edit:** `docs/grammar/beginner/`, `docs/grammar/claritish/`, `docs/grammar/say-amounts.md`, `docs/grammar/say-people-places.md`, `docs/grammar/say-tense.md`.

**S7 Fix summary forms: intermediate.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/read-ageben.md` (*Parsing*).
(1) Run `npm run lint:agent-summaries -- --forms` and take the misses on pages under `docs/grammar/intermediate/` (37 on 17 pages on 2026-12-07, 12 of them in one summary of `join-relations.md`). Fix each in the summary, to what its section teaches (`after-the-tables.md#summaries`, *A forms check*): a form spelled otherwise in the section takes the section's spelling; a bare ending or template the section writes another way takes the section's way; an example sentence found only in the summary is replaced by one of the section's own examples or dropped; a form the section does not teach at all is dropped with the rule it stood for kept in words. Edit only the summary lines; change no section text, no row block and no form the section teaches. Check the changed forms in one `node scripts/parse.mjs --check-lexicon` call. When done, the report shows no miss on your pages.
**May edit:** `docs/grammar/intermediate/`.

**S8 Fix summary forms: advanced.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/read-ageben.md` (*Parsing*).
(1) Run `npm run lint:agent-summaries -- --forms` and take the misses on pages under `docs/grammar/advanced/` (26 on 6 pages on 2026-12-07, 10 of them on `more-numeric-prefixes.md`). Fix each in the summary, to what its section teaches (`after-the-tables.md#summaries`, *A forms check*): a form spelled otherwise in the section takes the section's spelling; a bare ending or template the section writes another way takes the section's way; an example sentence found only in the summary is replaced by one of the section's own examples or dropped; a form the section does not teach at all is dropped with the rule it stood for kept in words. Edit only the summary lines; change no section text, no row block and no form the section teaches. Check the changed forms in one `node scripts/parse.mjs --check-lexicon` call. When done, the report shows no miss on your pages.
**May edit:** `docs/grammar/advanced/`.

**S9 The forms check fails the build.**
Agent `worker`, `model: opus`, effort `high`. No procedure; read `docs/meta/grammar-docs.md` *Agent summaries* and `docs/meta/doc-style.md` *What the build checks*.
(1) Make `scripts/lint-agent-summaries.ts` fail on each miss of `summaryFormMisses`, as it fails on a placement finding, with `page:line`, the form, and the anchor `docs/meta/grammar-docs.md#agent-summaries` in the message; keep `--forms` as the listing. Run `npm run lint:agent-summaries` and report it clean; a miss left is a stop-and-report, never an exemption. Add a test that a miss is an error.
(2) Update `docs/meta/grammar-docs.md` *Agent summaries* (lines 257-276): the dump (`npm run -s outline -- --summaries` with a directory, `--band`, pages, or `--through PAGE`, each summary with its block's `form` and `family` lines), the `> Rules:` lines in the published agent files and the English helper's use of summaries, that retie respells them, and that the build fails a form its section (row blocks included) does not hold, with what it sets aside. Add the forms check to the summary lint's paragraph in `docs/meta/doc-style.md` *What the build checks* (line 94).
**May edit:** `scripts/lint-agent-summaries.ts`, `src/lint/agent-summaries.ts`, `src/lint/agent-summaries.test.ts`, `docs/meta/grammar-docs.md`, `docs/meta/doc-style.md`.

**S10 The paid check.**
Agent `worker`, `model: opus`, effort `high`. Procedure `docs/meta/procedures/english-helper.md` (*Model eval (paid)*, *Batches*, *Oracle ablations*).
(1) In `scripts/english-helper-eval.ts`, add the variant `summaries` to `VARIANTS` (line 78): the prompt with S5's `summaries` option on; make the `helper` variant pass it off, so the two sides differ only in the summaries (`after-the-tables.md#summaries-decisions`, decision 3). Add `--variants a,b` to `--compare`, so it pairs only the variants named (`compareVariants`, lines 434-486); without the flag it pairs every stored one, as now. Check with `--dry --only clause-sequence.md:62` for both variants that the prompts differ only in the summaries section.
(2) Run the paid check, approved by the user at about $0.70 (`after-the-tables.md#summaries`, *A paid check*): copy `tmp/state/english-helper-eval/results.jsonl` aside first (to `results-before-agent-summaries.jsonl` in the same folder); then run the first 20 items of the 2026-12-01 `--only` list (`docs/meta/procedures/english-helper.md` line 120, `clause-sequence.md:62` through `open-ranges.md:111`) once plain (`--only <the 20>`) and once with `--variant summaries`, then `--compare --variants helper,summaries`. Each side runs once; rerun nothing. Stop and report, without running further, if the two sides together pass $1.50.
(3) Add a row for each side to the *Batches* table in `docs/meta/procedures/english-helper.md` (2026-12-07, n = 20, plain / with summaries) and a short paragraph under it: misses and no-parses each side, the items that changed between the sides, the cost of each, and the new `--variant summaries` and `--variants` in *Oracle ablations*. Report the two misses and the costs.
**May edit:** `scripts/english-helper-eval.ts`, `docs/meta/procedures/english-helper.md`.

### Telling agents
<a id="telling-agents"></a>

Per `after-the-tables.md#summaries` (*Telling agents*) and decision 2 of `after-the-tables.md#summaries-decisions`, these lines land in phase 3, after S9's merge, applied by the conductor (workers never edit `AGENTS.md` or `.claude/`). The plan spells them out, so they are not a *Process* decision. Adjust only the flag spellings, to what S3 reported.

`AGENTS.md`, *Tooling notes*, a bullet after *Large output*:

> - **Agent summaries first:** for a grammar section's rules, read its agent summary before its prose: `npm run -s outline -- --summaries` with a page, a directory, `--band NAME` or `--through PAGE` prints each heading's summary with its row block's `form` and `family` lines, in reading order. The build checks every summary form against its section ([agent summaries](docs/meta/grammar-docs.md#agent-summaries)). Read the prose only where the summary leaves a question open.

`.claude/agents/worker.md`, *Working*, a bullet after the first:

> - For a grammar section's rules, read its agent summary first (`npm run -s outline -- FILE --summaries`), then only the prose ranges it leaves open.

`.claude/agents/checkpoint-writer.md`, *Reading*, a bullet after the path rule:

> - For what earlier sittings teach, `npm run -s outline -- --summaries --through PAGE` (PAGE the sitting before yours) prints every earlier section's summary and checked forms in path order; read an earlier H3's prose only where its summary leaves a question open.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. This is tooling (design authority *none*): never change a form, a reading, or what the parser accepts. A summary states only what its section teaches; a fix changes the summary, never the section.
> - The one reader of summaries and row blocks is `sectionRules` (`src/lint/section-rules.ts`, from S1); never parse a summary or a block with a regex of your own. Delivered: the summary and the block's `form` and `family` lines only, never the whole block.
> - `src/english-helper/llm-prompt.ts` and `browser.ts` are in the site bundle: no `node:*` import there; files are read in `load.ts`.
> - Check Ageben forms with one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call; work out a meaning with `parse.mjs --llm-prompt`, never from memory.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Source files: about 800 lines soft, 1500 a ceiling; split with `npm run move-decl`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline (`node -e`, heredoc to an interpreter). No prettier.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`. A new test that reads a doc is recorded with `npm run test-doc-reads -- --write FILE`.
> - A unit that edits `src/english-helper/` runs `npm run english-helper-recall -- --check` before it reports. No unit runs a paid eval but S10, and S10 runs each side once.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met. Never loosen a test, add an exemption, or widen a set-aside to get the tree green (a blocking *Weaker checks* decision).
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any list the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures later units use), **findings**, **verify** line, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `package.json`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `scripts/lib/run-queue-*.ts`.

### Checks

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After each phase's merge, the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check), one `npm test`, then one full `npm run verify` against the phase's baseline.
- Phase 2: `npm run english-helper-recall -- --check` after the merge, its result on the Status line; and `npm run lint:agent-summaries -- --forms` reports no miss.
- The final check is phase 3's full `npm run verify`, passing against an empty baseline; neither `npm run build` nor `npm test` runs after it.
- No style tail: the only grammar-page edits are agent summary comments, which are notes and take no tone review (`docs/meta/grammar-docs.md` *Agent summaries*). No round-trip or engine-diff check: no unit edits `src/realize/`, `src/interpret/` or a grammar row, or adds a doc example.

### Commits

One commit per unit after its check, then the phase's consolidation. Phase 2: S3 to S8, consolidation (seven). Phase 3: S9, S10, the *telling agents* lines, then the deletion of this plan with the epic's Status clause (four). Messages start `agent-summaries S1:` (and so on; `agent-summaries phase 1:` for a consolidation), then the co-author line. Only the conductor commits. The page fixes settle no ruling (*Pages and tools in line*, autonomous), so they add no line to `src/grammar/agent-rulings.tsv`.

## Open decisions

1. **The helper's default** (autonomous, following `after-the-tables.md#summaries`, whose goal gives the helper the summaries). **Recommendation:** the `summaries` option is on in `promptForEnglish` for the site and the CLI; only the eval's `helper` variant turns it off, for the plain side. If the paid check finds the summaries side worse, the conductor leaves the default on, says so in the phase report, and writes the finding as an idea under `docs/backlog/ideas/`.
2. **A long dump** (autonomous, code shape). **Recommendation:** a dump past about 20k tokens goes to a file under `tmp/logs/`, named on stdout with its size, per `AGENTS.md` *Large output*.
