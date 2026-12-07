# Agent summaries delivered

**Status:** READY, 2026-12-07, planned by the run queue. Phase 1 done 2026-12-07 (S1 section rules and the forms report, S2 retie respells summaries; full verify PASS). Settled 2026-12-07 (autonomous, code shape, no ledger line): the forms check sets aside only letter notation, spans with `…`, and spans whose every word is an English-in-code word or a lone placeholder (`ROOT`), so bare endings, templates and code names count as forms (medium); retie reads summaries through a `summaries` option of `transformMarkdown` that only `rewriteMarkdown` turns on (high). Phase 2 done 2026-12-07 (S3 the summaries dump, S4 `> Rules:` lines in the published agent files, S5 section rules in the helper prompt, S6 to S8 every summary form fixed, `--forms` 0 misses; full verify PASS). Settled 2026-12-07 (autonomous, code shape): a dump past 20k tokens goes to `tmp/logs/outline-summaries.txt`, named on stdout with its page and token counts (`DUMP_TOKEN_LIMIT`); the helper's `summaries` option is on by default (S5). Next: phase 3.

**Epic:** `after-the-tables.md`, part 2, agent summaries delivered (`after-the-tables.md#summaries`).

**Related:** `docs/meta/grammar-docs.md` (*Agent summaries*), `docs/meta/procedures/retie.md`, `docs/meta/procedures/english-helper.md` (*Batches*, *Oracle ablations*), `docs/meta/doc-style.md` (*What the build checks*).

**Depends on:** nothing unlanded (part 1 landed 2026-12-06).

**Decisions:** *audited*

## Implementation plan

The work runs through workers in three phases (phases 1 and 2 done). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. The design is `after-the-tables.md#summaries`, its decisions `after-the-tables.md#summaries-decisions` (all three settled; the paid check is approved at about $0.70).

What the research found on 2026-12-07, for the units' notes:

- A summary is one line, `<!-- Agent summary: … -->`, directly under a heading (after its `<a id>` lines); `SUMMARY_RE` (`src/lint/agent-summaries.ts:22`) and `headingSummaries` (line 40) find it. A generated row block follows it at once: `<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)` up to a line that is only `-->` (`BLOCK_START` / `BLOCK_END`, `src/grammar/render.ts:55-56`). Inside a block, form lines start `form ` (`formLines`, render.ts:302) and family lines start `family ` (`familyLines`, render.ts:360, followed by indented `  covers:` / `  composes with:` lines, which are not delivered). A page may hold several blocks. No parser of blocks exists; `stripBlocks` (render.ts:427) only removes them.
- Paid eval: `scripts/english-helper-eval.ts`. `VARIANTS` line 78, `--variant` 80-84, `fileOf` 89 (`helper` writes `results.jsonl`, `report.md`, `report.json`; another variant `results-<variant>.jsonl`, `report-<variant>.md` / `.json`), `promptFor` 203-221, `compareVariants` 434-486 (pairs every stored variant, writes `report-variants.md`), and line 508 clears the results file. Output under `tmp/state/english-helper-eval/`, which already holds `results.jsonl` and `results-oracle-*.jsonl`. The 2026-12-01 `--only` list is in `docs/meta/procedures/english-helper.md` line 120; its first 20 items run from `clause-sequence.md:62` through `open-ranges.md:111`.
- Summary lint: `lintAgentSummaries` (`src/lint/agent-summaries.ts`) checks format, placement and coverage; `summaryBodiesOnly` feeds `scripts/lint-agent-summaries.ts`, whose plain run (now in `lintSummaries()`) parses each form. The build runs it at `scripts/build.mjs:138`; `package.json` has `lint:agent-summaries`. From S1: `summaryFormMisses(md): {line /*0-based*/; form}[]` and `formSetAside(form): "letter-notation" | "ellipsis" | "not-ageben" | undefined` (types `SummaryFormMiss`, `FormSetAside`) in `agent-summaries.ts`; `npm run lint:agent-summaries -- --forms` lists each miss as `page:line  form`, writes the list to `tmp/logs/agent-summary-forms.txt`, prints a count by page, and exits 0. A match is a plain substring test after whitespace normalisation, so a short form such as `-l` passes almost anywhere.
- Section reader (S1, `src/lint/section-rules.ts`): `sectionRules(markdown): SectionRule[]`, only headings with a summary, in page order; `SectionRule = { heading: Heading; title; level; ids: string[] (the heading's id, then each standalone `<a id>` line up to the next heading); summaryLine (0-based); summary; blockLines: string[] (the margin `form ` / `family ` lines of every row block between the summary and the next heading); text (heading to the next heading of the same or a higher level, fenced lines and the summary line left out, blocks kept) }`. It also exports `ROW_BLOCK_START` / `ROW_BLOCK_END`, which a test keeps equal to render.ts's. `section-rules.ts` and `agent-summaries.ts` import each other (functions only).
- From phase 2: `npm run -s outline -- --summaries` takes a page, pages, a directory, `--band beginner|intermediate|advanced` or `--through PAGE` (`scripts/outline.ts`). The published agent files carry each summary as a `> Rules: …` line under its heading, then its block lines as `> form …` / `> family …` (`scripts/lib/llms-txt.ts`, with a `NOTES` bullet). The helper prompt adds `## Section rules` after *## Closed forms* (`summaryLines`, `SUMMARY_CAP = 6000`); the option is `summaries?: boolean` on `HelperPromptOptions` (`src/english-helper/llm-prompt.ts`), on by default, `summaries: false` off, and `promptForEnglish` passes it through. `npm run lint:agent-summaries -- --forms` reports 0 misses.
- No file tells an agent to read a summary before the prose today. `AGENTS.md` has no such line, nor any `.claude/agents/*.md`; custom subagents load their own agent file, not `AGENTS.md`. The policy is `docs/meta/grammar-docs.md` lines 257-276.

### Phases

- **Phase 3, the check fails, the paid check, telling agents.** Units: S9, S10. S9 edits `src/lint/agent-summaries.ts`, `scripts/lint-agent-summaries.ts` and two meta pages; S10 edits `scripts/english-helper-eval.ts` and `english-helper.md`. They share no file. After the merge, the conductor applies the *telling agents* lines of [telling agents](#telling-agents) (`AGENTS.md` and `.claude/agents/` stay with the conductor), then runs the final check, deletes this plan and adds the plan's clause to the epic's Status line.

### Units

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

Per `after-the-tables.md#summaries` (*Telling agents*) and decision 2 of `after-the-tables.md#summaries-decisions`, these lines land in phase 3, after S9's merge, applied by the conductor (workers never edit `AGENTS.md` or `.claude/`). The plan spells them out, so they are not a *Process* decision. The flag spellings match S3's `outline.ts`.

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
> - No unit runs `npm run english-helper-recall` (paused, `planning.md`). No unit runs a paid eval but S10, and S10 runs each side once.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met. Never loosen a test, add an exemption, or widen a set-aside to get the tree green (a blocking *Weaker checks* decision).
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any list the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures later units use), **findings**, **verify** line, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `package.json`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `scripts/lib/run-queue-*.ts`.

### Checks

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After each phase's merge, the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check), one `npm test`, then one full `npm run verify` against the phase's baseline.
- The final check is phase 3's full `npm run verify`, passing against an empty baseline; neither `npm run build` nor `npm test` runs after it.
- No style tail: the only grammar-page edits are agent summary comments, which are notes and take no tone review (`docs/meta/grammar-docs.md` *Agent summaries*). No round-trip or engine-diff check: no unit edits `src/realize/`, `src/interpret/` or a grammar row, or adds a doc example.

### Commits

One commit per unit after its check, then the phase's consolidation. Phase 3: S9, S10, the *telling agents* lines, then the deletion of this plan with the epic's Status clause (four). Messages start `agent-summaries S1:` (and so on; `agent-summaries phase 1:` for a consolidation), then the co-author line. Only the conductor commits. The page fixes settle no ruling (*Pages and tools in line*, autonomous), so they add no line to `src/grammar/agent-rulings.tsv`.

## Open decisions

1. **The helper's default** (autonomous, following `after-the-tables.md#summaries`, whose goal gives the helper the summaries). **Recommendation:** the `summaries` option is on in `promptForEnglish` for the site and the CLI; only the eval's `helper` variant turns it off, for the plain side. If the paid check finds the summaries side worse, the conductor leaves the default on, says so in the phase report, and writes the finding as an idea under `docs/backlog/ideas/`.
