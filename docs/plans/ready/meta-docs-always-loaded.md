# Bring the always-loaded files to the meta docs policy

**Status:** READY, 2026-12-09, planned by the run queue.

**Epic:** `meta-docs-trim.md`, part 4, the always-loaded files (story `meta-docs-always-loaded.md`, all of it)

**Related:** [meta-docs.md](../../meta/meta-docs.md) (the policy, *Always-loaded files*), [agents-md.md](../../meta/agents-md.md), the ten definitions under `.claude/agents/`, `AGENTS.md`, [`scripts/brief.ts`](../../../scripts/brief.ts), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md).

## Implementation plan

The design is `meta-docs-trim.md#part-4-always-loaded-files`, worked by `meta-docs-trim.md#method`. Its decisions are `meta-docs-trim.md#decided` (4 generated *Repo rules*, 5 no incident citations, 6 caps from the trimmed sizes, 7 where conditional rules go). Line numbers are of the tree at `18991fb91`.

What the survey found:

- **The definitions.** There are ten files, about 24.6k tokens in all: `conductor.md` 5,817 tokens (88 lines), `worker.md` 4,252, `retro.md` 3,272, `planner.md` 2,801, `optimization-applier.md` 2,367, `checkpoint-writer.md` 1,893, `style-editor.md` 1,520, `researcher.md` 1,307, `auditor.md` 940, `run-merger.md` 473 (`npm run -s outline`). The `lint:meta-docs -- --report` summaries all have `references 0`. Content findings: conductor 53, worker 38, checkpoint-writer 14, planner 14, researcher 11, optimization-applier 10, retro 8, style-editor 7, auditor 6, run-merger 5. `AGENTS.md` has `shape 3, content 12`. Of the `restated` findings, 37 pair an agent file with a procedure: conductor 25 (19 against `conducting.md`, 6 against `runs.md`), worker 5, planner 4, run-merger 2, optimization-applier 1.
- **What reads the definitions.** No code parses their text, headings or frontmatter. The runner starts agents by **name** (`scripts/lib/run-queue-procs.ts` lines 27-36, `scripts/conduct.ts` line 12), and hooks key on `agent_type` (`scripts/hooks/count-calls.mjs` line 28, `guard-long-read.mjs` line 25, `guard-long-output.mjs` lines 40 and 97, `guard-worktree-cd.mjs` line 21). So every frontmatter stays as it is. `scripts/lib/run-queue-prompts.ts` line 78 tells a revising planner to follow *the Revise rule of your agent file*, so `planner.md` keeps a rule headed **Revise** (now line 47). No hook refuses an edit under `.claude/`. The rule that workers leave `AGENTS.md` and `.claude/` to the conductor is a procedure rule (`docs/meta/procedures/planning.md#one-session-or-several-subagents`).
- **Incident citations** are only in `conductor.md`: lines 35, 42, 48, 55, 56 and 67 (`P3 E2`, `R1 of shared-interpretation.md`, `feelings-topic`, `optimization-refill-2026-12-08`, `browser-checks P1`). The **paused recall check** survives at `conductor.md` line 39 (the one-line *paused* note), at line 82 (a report field) and at `docs/meta/procedures/runs.md` line 94 (the Phase report field). Uses of *recall* to mean memory (`conductor.md` line 45, `conducting.md` line 218) are not the check.
- **Repo rules.** Nine files have a `## Repo rules` section: worker 18 bullets, conductor 12, researcher 10, optimization-applier 8, checkpoint-writer 7, style-editor 5, auditor 3, planner 3, retro 3. `run-merger.md` has none: its lines 11-14 are role rules. Together they hold about 45 distinct rules ([the rules file](#the-rules-file)). `classifier-retry` is in all nine, but each file differs in what to do after the last retry.
- **Conditional rules.** These are rules only some launches meet. `worker.md` holds most of them (lines 15-26 and 45-51), and they go to the brief generator ([the brief rules](#the-brief-rules)). `conductor.md` has its own at lines 10, 35, 37, 40, 42, 44, 45, 47, 48, 54, 56, 67 and 69. They go into the sections of `conducting.md` and `runs.md` that its reading list (line 10) names. That list reads *Open decisions* (skipping *Audited epics* unless the plan is audited), *Stop and alert*, *Phases*, *Commits*, steps 1, 5, 9, 11, 12, 14 and 16 of *Running with workers*, *Resuming* on a resume, *When a plan lands* on the last phase, and `runs.md` *Conductor* and *Agent decisions*.
- **`scripts/brief.ts`** (524 lines) puts nothing conditional into a brief today. Its keyword checks (`unitWarnings` line 165, `checksWarnings` line 146) only warn on stderr. `briefText` (line 280) writes the parts in order: the rule digest at line 298, then the conductor notes. Plans are parsed in `scripts/lib/brief-plan.ts` (`PlanUnit` line 19: `items`, `mayEdit`, `agentLine`). The fixtures of `scripts/brief.test.ts` (744 lines) are inline plan strings and a `unit()` helper (line 126). The part-order test is at line 486.
- **Generated blocks.** Two generators are the model: `scripts/cheat-sheet-blocks.ts` and `scripts/page-readers.ts`. Each runs in check mode by default and exits 1 on a stale block, with `--write` to rewrite. Both are jobs of `scripts/build.mjs` (lines 147-148) and of `LINT_JOBS` in `scripts/lib/changed-scope.ts` (lines 65-67), which every `verify -- --changed` runs. `scripts/lib/meta-docs-content.ts` (lines 90-91) skips a block between `<!-- generated…` and `<!-- /generated -->` when it looks for restated sentences.
- **`AGENTS.md` Tooling notes** run from line 130 to 158: 27 bullets, about 1,900 words. Eleven are already one rule (lines 132, 134, 136, 138, 139, 141, 145-148, 151, 155). Lines 133, 135, 140, 142-144, 149, 150, 153, 154 and 156 hold detail, and most of it already lives elsewhere. Some exists nowhere else: the test flags, `BUILD_VERBOSE` and `build-last.log` (line 133); the script-output rule with `clip()` (line 153). Of the scripts behind them, `npm test`, `npm run build` and `outline` print no usable `--help` (`verify`, `unit-worktree` and `sweep` do). No code reads the section's text.
- **Sizes are not recorded anywhere.** `scripts/lib/meta-docs-shape.ts` has only `SECTION_TOKEN_CAP` (line 8). Neither the epic nor `meta-docs-lint-shape.md` says where part 4's caps go ([open decisions](#open-decisions)).

So the story is three phases:

- **Phase 1:** builds the carriers (the rules file and its generator, the brief rules, the procedure sections) and the drafts of the ten definitions and of `AGENTS.md`. Its tail audits the removed-lines tables.
- **Phase 2:** fixes what the audit found and adds the missing `--help` texts. The conductor then moves the drafts into place and writes the generated blocks.
- **Phase 3:** wires the stale-block check into the build and records the caps, once the blocks exist.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### The draft rule

These rules hold for DC1, DW1, DP1, DR1 and DS1:

1. **Where.** Write each new definition to `docs/plans/run-state/meta-docs-always-loaded/agents/<name>.md`, never under `.claude/`. Start from a copy of the current file (`cp .claude/agents/<name>.md <draft>`). Keep the frontmatter byte for byte: the `name`, `description`, `tools`, `model`, `effort` and `omitClaudeMd` values stay as they are.
2. **Shape.** The body follows the six parts of *Always-loaded files* in `docs/meta/meta-docs.md` (lines 74-88), in this order:
   - **Role:** an opening paragraph saying who launches the agent, its input, what it may edit and decide, and what it never does.
   - **`## Read first`:** the procedure sections to read and those to skip, as pointers.
   - **Role deltas:** one or more headings of your choice, holding only where this role departs from its procedure.
   - **`## Repo rules`:** only the markers of [the rules file](#the-rules-file), `<!-- generated: agent-rules -->` and `<!-- /generated -->`, on two lines with nothing between them. Leave out the section for `run-merger.md`.
   - **`## Stop and report`:** the stop conditions and the report or result format the launcher reads. Each agent's own last step after classifier retries run out goes here.
   - **`## Harness`:** facts about the harness that no page owns and that are costly to miss. Leave the section out when there are none.
3. **Test each line.** A line stays only when most launches of this agent use it (`docs/meta/meta-docs.md#always-loaded-files`).
   - A conditional rule goes: to [the brief rules](#the-brief-rules) for a worker-side rule, or for a conductor rule, to the procedure section the reading list names.
   - A sentence that restates a procedure becomes a pointer to that procedure's section.
   - An incident citation goes, and its rule keeps a reason of one clause (decision 5).
   - The paused recall-check text goes.
   - A hook's rule stays only when the refused call is costly or the hook's message does not name the fix.
   - A rule's meaning never changes. A rule that looks wrong stays, and you name it in your report.
4. **Move before deleting.** A sentence whose carrier is a procedure section you may edit lands there in your unit, unless that section already states it. Cite the line that does. A carrier you may not edit is a **conductor edit**: report its exact old and new text, and keep the sentence in the draft until the conductor places it.
5. **Start from the report.** Run `npm run -s lint:meta-docs -- --report`, then grep `tmp/logs/meta-docs-report.txt` for `^.claude/agents/<name>` and for the procedures your unit edits. Resolve each finding in your draft, or name it in your report with the reason it stays.
6. **References.** Write repo paths in backticks from the repo root, as the current files do, and add no relative Markdown links. `lint:meta-docs` does not scan drafts. So check every path with `ls`, every `npm run NAME` against `package.json`, and every anchor against `npm run -s outline` of its page. Keep `conducting.md` step numbers as they are, since other pages cite them by number.
7. **The table.** Write one [removed-lines table](#the-removed-lines-table) per definition.
8. **Check.** Run `npm run -s outline -- <draft>` and report the tokens beside the before figure. For each procedure you edited, run `npm run -s lint:meta-docs -- <page>`: it must show `references 0`. Then run `npm run verify -- --changed`.

### The removed-lines table

`docs/plans/run-state/meta-docs-always-loaded/removed/<name>.md`, one per definition: a Markdown table with the columns **Old line** (`<name>.md:N` at `18991fb91`), **Text** (its first ten words or so), **Carrier**. One row for each sentence the draft drops or moves out. A sentence kept, even reworded, gets no row. **Carrier** is one of:

- `brief rule <id>`, an id of [the brief rules](#the-brief-rules);
- `rules file <id>`, an id of [the rules file](#the-rules-file);
- `<procedure path>#<anchor>`, with the line that states it;
- `hook <scripts/hooks/file>`;
- `--help of <script>`;
- `deleted: <reason of one clause>`.

A *Repo rules* bullet's row names the rules file id it falls under. Proof: the table has no row without a carrier or a reason (`meta-docs-trim.md#part-4-always-loaded-files`).

### The brief rules

[B1](#units) writes these into a brief after the rule digest. A rule applies when the unit's items, its **May edit** paths, or the plan's checks and digest name what it is about. Each rule's text is the source sentence, cut to its rule and its reason, with its anchor under `docs/meta/` where one exists. Sources are `worker.md` lines at `18991fb91`.

| Id | Applies when | Source |
|----|--------------|--------|
| `npm-test-file` | a May edit path ends `.test.ts` or `.test.mjs`, or an item names `npm test --` | 15: `timeout 90`, a hung run, the failure footer |
| `round-trip` | items, checks or digest name `round-trip` | 15: grep the saved log, never rerun with no edit |
| `grammar-markdown` | a May edit path is a `.md` under `docs/grammar/` | 16 |
| `forward-links` | a May edit path is under `docs/grammar/beginner/`, `intermediate/` or `advanced/` | 17 |
| `grammar-rows-prose` | a May edit path is a `.md` under `docs/grammar/` | 18 |
| `realizer-tables` | a May edit path is under `src/realize/`, or is `src/parse/gloss-leaf.ts` or a sibling whose name starts the same | 19, second sentence |
| `ageben-forms` | a May edit path is under `docs/grammar/` or is `data/lexicon-*.csv`, or an item names `parse.mjs` or `find.mjs` | 19, the `--batch` sentence; 47 |
| `parser-with-grammar` | a May edit path is under `src/parse/` | 22 |
| `source-size` | a May edit path is a `.ts` or `.mjs` under `src/` or `scripts/` | 23 |
| `browser-entries` | a May edit path is under `src/parse/` or `src/interpret/` | 24 |
| `data-json` | a May edit path is a `.json` under `data/` | 26, first sentence |
| `split-code` | an item names `deps`, `move-decl`, or splitting or moving code | 26, `deps` / `move-decl` |
| `sweep` | items or checks name `sweep` | 26, last part |
| `reading-probe` | an item names `reading.mjs`, or a May edit path is under `src/interpret/` | 48 |
| `data-tests` | a May edit path is under `data/` | 49, first sentence |
| `engine-diff` | items, checks or digest name `engine-diff` | 50 |
| `flaky` | an item names a flaky test | 51 |
| `stub` | the brief lists a stub file (`stubFiles`) | 45, last sentence |

Each of these leaves `worker.md`, and the rules file does not give it to `worker`. The worktree-prefix rule (line 52) and the generated-block rule (line 49, second sentence) are met by most launches, so they stay in `worker.md`.

### The rules file

`scripts/agent-rules.json`: `{ "rules": [ { "id", "text", "agents" } ] }`, in the order the blocks print them. `text` is one line of Markdown. `agents` lists agent names, each matching a file `.claude/agents/<name>.md`. The ids, from the current *Repo rules* sections (holders by file, then the `AGENTS.md` line each restates):

- **Every agent with a section:** `classifier-retry` (158; the generic part only, up to the five retries with their backoff), `no-backlog-links` (147).
- **Writing agents:**
  - `ageben-current-only` (5): style-editor, worker, researcher, conductor, checkpoint-writer.
  - `slash-spacing-bold` (150): style-editor, checkpoint-writer.
  - `orthography` (137): worker, checkpoint-writer.
  - `examples-self-slot` (138-139): worker, checkpoint-writer.
- **Reading:**
  - `large-output-saved` (153), `scratch-tmp-tiers` (152), `outline-long-files` (153): their current holders.
  - `grep-l-first` (153), `hook-long-md` (153): researcher, optimization-applier.
  - `agent-summaries` (154): researcher.
  - `agents-md-grep`: worker, conductor (the intro line of each).
- **Tools:**
  - `tsx-not-node` (132): worker, researcher.
  - `npm-test-only` (133): worker, optimization-applier.
  - `failure-footer` (133): conductor, optimization-applier.
  - `never-by-hand` (140): worker, checkpoint-writer.
  - `parse-find-not-grep` (140): worker, researcher, checkpoint-writer.
  - `batch-probes` (141): worker, researcher.
  - `no-prettier` (145): worker, optimization-applier.
  - `git-mv` (148): worker, conductor.
  - `verify-quiet` (142): conductor, optimization-applier.
  - `commit-around-write` (151), `no-cd-worktree`, `brief-names-procedure`, `parser-with-grammar` (135): conductor.
  - `explore-delegation` (156): conductor, planner.
  - `no-inline-scripts`, `docs-are-authority` (134): researcher.
  - `long-cmd-foreground`: auditor.
  - `hook-fire-log`, `commit-own-paths`: optimization-applier.
- **Judgment:**
  - `weighing-options` (162-164): worker, researcher, conductor. One text, with researcher's longer detail left in its draft as a role delta.
  - `zsh-quote-globs`: worker, researcher, conductor.

Every current holder keeps each rule. The one exception is `worker`: it does not get the ids its conditional rules moved to under [the brief rules](#the-brief-rules) (`round-trip-log`, `test-timeout-90`, `grammar-md-build`, `forward-links-lint`, `grammar-rows-prose`, `source-size`, `browser-entries`, `json-format`, `deps-move-decl`, `sweep-tools`, `parser-with-grammar`, `slash-spacing-bold`). Where two files word a rule differently, take the `AGENTS.md` wording cut to one line. A difference in meaning goes in the report.

### Phases

- **Phase 1, the carriers and the drafts.** Units: R1, B1, DC1, DW1, DP1, DR1, DS1, TN1. Tail: AU1. Each unit has its own files, and no file is on two lists. The drafting units cite [the brief rules](#the-brief-rules) and [the rules file](#the-rules-file) by id, so none of them needs another's output. The drafts change nothing an agent loads until phase 2 moves them, so every carrier lands before the lines it carries leave (`meta-docs-trim.md#method`, step 2).
- **Phase 2, the audit's fixes and the help texts.** Units: F1, TH1. Then [after phase 2](#after-phase-2) moves the drafts into place. F1 needs AU1's audit. TH1's `--help` texts must exist before `AGENTS.md` cuts the flags they state. F1 edits drafts and carriers, and TH1 three scripts, so they share no file.
- **Phase 3, the build check and the caps.** Units: W1, CP1. Then [after phase 3](#after-phase-3), which ends the story. W1's job fails on a definition with no markers, so it waits for the move. CP1 measures the definitions as moved and generated. They share no file.

### Units

**R1 The rules file and its generator** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/agents-md.md` (*Custom agents*), `meta-docs-trim.md#part-4-always-loaded-files`.
(1) Write `scripts/agent-rules.json` by [the rules file](#the-rules-file), reading each `## Repo rules` section of `.claude/agents/*.md` (`npm run -s outline` for its range) and the `AGENTS.md` lines the list names. Report each rule whose holders worded it with a different meaning.
(2) Write `scripts/agent-rules.ts`, modeled on `scripts/cheat-sheet-blocks.ts`, and add `"agent-rules": "tsx scripts/agent-rules.ts"` to `package.json`. With no flag it checks: it exits 1 and names each file whose block between `<!-- generated: agent-rules -->` and `<!-- /generated -->` differs from the rules file, each agent the file names whose definition has no markers, and each definition with markers that no rule names. `--write` rewrites the blocks; it is idempotent and touches nothing outside the markers. `--help` prints both modes. A block is one `- ` bullet per rule, in file order. Tests in `scripts/agent-rules.test.ts`, on fixture folders in a temp dir: fresh passes, stale fails, missing markers fail, unnamed markers fail, `--write` then check passes, and every agent `scripts/agent-rules.json` names has a file under `.claude/agents/`. Do not run the check on the real tree: its definitions get markers only in phase 2. Then update `docs/meta/agents-md.md` *Custom agents* (lines 35-40): the *Repo rules* sections are generated from `scripts/agent-rules.json` by `npm run agent-rules -- --write`. A changed `AGENTS.md` rule is changed there, and a new agent gets its rules by being named there. Check with `npm test -- scripts/agent-rules.test.ts`, `npm run -s lint:meta-docs -- docs/meta/agents-md.md` and `npm run verify -- --changed`.
**May edit:** `scripts/agent-rules.json`, `scripts/agent-rules.ts`, `scripts/agent-rules.test.ts`, `package.json`, `docs/meta/agents-md.md`.

**B1 Conditional rules in the brief** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `meta-docs-trim.md#part-4-always-loaded-files` (*Conditional rules*).
(1) Write `scripts/lib/brief-rules.ts`, which exports the rules of [the brief rules](#the-brief-rules), each with its id, its one-line text taken from the source line of `.claude/agents/worker.md`, and a matcher over the unit (`PlanUnit` of `scripts/lib/brief-plan.ts`: `items`, `mayEdit`) and the plan's checks and digest text. Add the field the rules need to `BriefInput` (`scripts/brief.ts` line 258), and have `briefText` (line 280) print the rules that apply under a heading of their own, right after the rule digest (line 298), with nothing printed when none apply. The `stub` rule's text goes beside the existing stub lines. Keep the texts free of history and measured numbers.
(2) Tests in `scripts/brief.test.ts`: one test per rule that it applies on its trigger and not on a unit without it, and one that a brief with no trigger has no rules heading. Update the part-order test (line 486). Check with `npm test -- scripts/brief.test.ts` and `npm run verify -- --changed`, and report each rule's final text.
**May edit:** `scripts/lib/brief-rules.ts`, `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/lib/brief-plan.ts`.

**DC1 Draft `conductor.md`; its conditional rules into the procedures** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/conducting.md` (the sections `conductor.md` line 10 names), `docs/meta/procedures/runs.md` (*Conductor*, *Agent decisions*, *Phase report*); [the draft rule](#the-draft-rule).
(1) Draft `conductor.md` by [the draft rule](#the-draft-rule). The conditional rules at lines 35, 37, 40, 42, 44, 45, 47, 48, 54, 56, 67 and 69 go into the `conducting.md` or `runs.md` section its reading list names, unless that section already states them. Line 10's extra-reading clauses stay in *Read first*. The incident citations at lines 35, 42, 48, 55, 56 and 67 go. Line 39 (the paused recall check) and the recall clause of line 82 go. Resolve the 25 `restated` findings against `conducting.md` and `runs.md` with pointers. Write the removed-lines table `removed/conductor.md`.
(2) In `conducting.md`, step 2 of *Running with workers* (line 204) gets one line saying the brief writes the conditional rules of `scripts/lib/brief-rules.ts` after the digest. Line 201's sentence on what the agent files restate is brought in line with that. In `runs.md`, the recall-check clause of the Phase report's **Checks:** field (line 94) goes. Renumber no step. Check by step 8 of [the draft rule](#the-draft-rule).
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/agents/conductor.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/conductor.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/runs.md`.

**DW1 Draft `worker.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; [the draft rule](#the-draft-rule), [the brief rules](#the-brief-rules).
(1) Draft `worker.md` by [the draft rule](#the-draft-rule). Each rule of [the brief rules](#the-brief-rules) leaves, with its row's carrier `brief rule <id>`. The *Repo rules* bullets (lines 10-32) leave for the markers, each row naming its rules file id, or its brief rule for the ids the rules file does not give `worker`. Keep the stop line, the report format, the turn and context limits, the worktree prefix (line 52) and the generated-block rule (line 49). Resolve the five `restated` findings against `conducting.md` with pointers to the brief instead, since a worker never reads that page. Write `removed/worker.md`.
(2) Check by step 8 of [the draft rule](#the-draft-rule) (`verify -- --changed` only; no procedure edits).
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/agents/worker.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/worker.md`.

**DP1 Draft `planner.md`, `run-merger.md` and `auditor.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/planning.md`, `docs/meta/procedures/queues.md` (*The planner*, *The plan check*), `docs/meta/procedures/standing-epics.md`; [the draft rule](#the-draft-rule).
(1) Draft `planner.md` by [the draft rule](#the-draft-rule). It keeps a rule headed **Revise** under *Revise and trim*, which `scripts/lib/run-queue-prompts.ts` line 78 names, and its `fableOverride` harness fact (line 36). Resolve its four `restated` findings (three against `planning.md`, one against `queues.md`). Keep the `blocked` result after classifier retries in *Stop and report*.
(2) Draft `run-merger.md` (no *Repo rules*; lines 11-14 are role rules, and the two `restated` findings against `conducting.md` become pointers to *Rebasing onto main*), and `auditor.md` (its `refactor` check, line 26, goes to `standing-epics.md` when that page does not already hold it). Write `removed/planner.md`, `removed/run-merger.md` and `removed/auditor.md`. Check by step 8 of [the draft rule](#the-draft-rule).
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/agents/planner.md`, `docs/plans/run-state/meta-docs-always-loaded/agents/run-merger.md`, `docs/plans/run-state/meta-docs-always-loaded/agents/auditor.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/planner.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/run-merger.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/auditor.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/standing-epics.md`.

**DR1 Draft `retro.md` and `optimization-applier.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/optimizations.md`; [the draft rule](#the-draft-rule).
(1) Draft `retro.md` and `optimization-applier.md` by [the draft rule](#the-draft-rule). Both are long procedure-like bodies (`retro.md` *What qualifies*, *Measure*, *Write*; `optimization-applier.md` *Steps*, lines 14-30). Keep the steps whose order matters and that no procedure states. A step `optimizations.md` already states becomes a pointer. A retro step whose home is `queues.md` or `runs.md` stays in the draft, and you name it as a conductor edit. Resolve the applier's `restated` finding against `optimizations.md`. Write `removed/retro.md` and `removed/optimization-applier.md`. Check by step 8 of [the draft rule](#the-draft-rule).
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/agents/retro.md`, `docs/plans/run-state/meta-docs-always-loaded/agents/optimization-applier.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/retro.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/optimization-applier.md`, `docs/meta/procedures/optimizations.md`.

**DS1 Draft `checkpoint-writer.md`, `style-editor.md` and `researcher.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/drill-generation.md`, `docs/meta/doc-style.md`; [the draft rule](#the-draft-rule).
(1) Draft `checkpoint-writer.md` and `style-editor.md` by [the draft rule](#the-draft-rule). Their conditional rules are the top-up rule (line 31), no `core-vocabulary` before a Practice section exists (line 34), the already-glossed labels (line 17), cue letters in cheat-sheet tables (line 37) and the expected `wording-only` failure (line 40). Each goes to `drill-generation.md` or `doc-style.md` when most launches skip it and that page is read for the task. Otherwise it stays. Resolve checkpoint-writer's three `restated` findings against `conducting.md` with pointers.
(2) Draft `researcher.md` (no reading list today: add one line saying it reads the procedure files its brief names). Its longer `weighing-options` text becomes a role delta beside the generated rule. Write `removed/checkpoint-writer.md`, `removed/style-editor.md` and `removed/researcher.md`. Check by step 8 of [the draft rule](#the-draft-rule).
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/agents/checkpoint-writer.md`, `docs/plans/run-state/meta-docs-always-loaded/agents/style-editor.md`, `docs/plans/run-state/meta-docs-always-loaded/agents/researcher.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/checkpoint-writer.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/style-editor.md`, `docs/plans/run-state/meta-docs-always-loaded/removed/researcher.md`, `docs/meta/procedures/drill-generation.md`, `docs/meta/doc-style.md`.

**TN1 Draft the `AGENTS.md` Tooling notes** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/agents-md.md` (*Include*, *Exclude*, *Size*), `meta-docs-trim.md#part-4-always-loaded-files` (*`AGENTS.md` Tooling notes*).
(1) Copy `AGENTS.md` to `docs/plans/run-state/meta-docs-always-loaded/AGENTS-draft.md` and change only its `## Tooling notes` (lines 130-158), so that each bullet is one rule of one line plus at most its link. Lines 142 (verify; `npm run -s verify -- --help` prints the flags), 143 (unit worktrees; `unit-worktree --help`), 144 (sweep; `sweep --help`, `grammar-tables.md`, `solver.md`), 135, 140, 149, 150 and 154 drop the detail their linked page or `--help` already holds. Line 156 keeps its 15k figure, and line 158 its backoff schedule, since that is the rule. Lines 133 (tests) and 153 (large output, the `outline` flags) keep their flag detail in the draft, because `npm test`, `npm run build` and `outline` print no usable `--help` until TH1 lands. Report the one-line text each will become in phase 2.
(2) Move what exists only in line 153 to a new section *Script output* in `docs/meta/code-layout.md`: a script that can print a lot prints a summary and writes the rest under `tmp/logs/` through `tmpPath()`, capping long lines with `clip()` from `scripts/lib/build-output.ts`. Line 153 then links it. The tmp tiers and the scratch sweep are already in `src/tmp-paths.ts` (lines 5 and 29), so line 152 links that file. Check: `npm run -s lint:meta-docs -- docs/meta/code-layout.md` shows `references 0`, every path and anchor of the draft's section resolves (`ls`, `npm run -s outline`), then `npm run verify -- --changed`. Report the section's tokens before and after.
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/AGENTS-draft.md`, `docs/meta/code-layout.md`.

**AU1 Audit the removed-lines tables** (phase 1 tail).
Agent `researcher`, `model: opus`, effort `high`. Procedure: no procedure; [the removed-lines table](#the-removed-lines-table), [the draft rule](#the-draft-rule).
(1) For each definition, compare the old file (`git show 18991fb91:.claude/agents/<name>.md`) with its draft and its table under `docs/plans/run-state/meta-docs-always-loaded/`. List every finding:
   - a dropped sentence with no row;
   - a row with no carrier or reason;
   - a `brief rule` id that `scripts/lib/brief-rules.ts` lacks;
   - a `rules file` id that `scripts/agent-rules.json` lacks or does not give that agent;
   - a procedure carrier whose line does not state the rule;
   - a draft that breaks the six-part order, changes the frontmatter, or (for `planner.md`) lacks the **Revise** rule;
   - an incident citation or recall-check text left in a draft.
   Write the findings to `docs/plans/run-state/meta-docs-always-loaded/audit.md`, one line each: file, old line, the finding, the fix. End with the row counts per table.
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/audit.md`.

**F1 Fix the audit's findings** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; [the draft rule](#the-draft-rule), [the removed-lines table](#the-removed-lines-table).
(1) Fix each finding of `docs/plans/run-state/meta-docs-always-loaded/audit.md`:
   - in the drafts and tables;
   - in a procedure carrier, adding the sentence to the section the table names;
   - in a `scripts/lib/brief-rules.ts` text, keeping the tests of `scripts/brief.test.ts` passing;
   - in a `scripts/agent-rules.json` holder.
   Mark each finding fixed in `audit.md`.
(2) Check every reference of the ten drafts and of `AGENTS-draft.md`'s Tooling notes: each path with `ls`, each `npm run NAME` against `package.json`, each flag against its script's source, each anchor against `npm run -s outline`. Fix each dead one. Then `npm test -- scripts/brief.test.ts scripts/agent-rules.test.ts` and `npm run verify -- --changed`.
**May edit:** `docs/plans/run-state/meta-docs-always-loaded/`, `scripts/lib/brief-rules.ts`, `scripts/agent-rules.json`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/standing-epics.md`, `docs/meta/procedures/optimizations.md`, `docs/meta/procedures/drill-generation.md`, `docs/meta/doc-style.md`.

**TH1 Help texts: tests, build, outline** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) `scripts/test.mjs` and `scripts/build.mjs`: `--help` and `-h` print usage to stdout and exit 0 before any other work (no lock, no shard, no build). `npm test` states running one file (`npm test -- FILE`), one test (`--test-name-pattern=NAME`), the failure footer and `tmp/logs/test-last.log`; it also states that a bare `tsx --test` is refused and that Vitest is not installed. `npm run build` states `BUILD_VERBOSE=1` and `tmp/logs/build-last.log`. Behavior without `--help` does not change. Take the meanings from `AGENTS.md` line 133 and the scripts' code; where they disagree, the code decides, and you report it.
(2) `scripts/outline.ts`: `--help` prints every flag its header comment states (`--min-tokens`, `--exports`, `--summaries` with `--band` / `--through`, directory mode), one line each, with a case in `scripts/outline.test.ts`. Check: each `--help` exits 0 and names those flags; `npm test -- scripts/outline.test.ts`; `npm run verify -- --changed`. Never run `npm test` or `npm run build` without `--help`.
**May edit:** `scripts/test.mjs`, `scripts/build.mjs`, `scripts/outline.ts`, `scripts/outline.test.ts`.

**W1 The stale-block check in the build** (phase 3).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure.
(1) Add the job `run("agent rules", bin("tsx"), ["scripts/agent-rules.ts"])` to `scripts/build.mjs` beside `cheat sheet blocks` and `page readers` (lines 147-148). Add the same entry to `LINT_JOBS` in `scripts/lib/changed-scope.ts` (lines 65-67, under the *Check mode* comment), so every `verify -- --changed` runs it. Add a case to `scripts/lib/changed-scope.test.ts` where that file lists the jobs. Check: `npm run -s agent-rules` exits 0 on the tree, `npm test -- scripts/lib/changed-scope.test.ts`, `npm run verify -- --changed`.
**May edit:** `scripts/build.mjs`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`.

**CP1 Record the caps and the sizes** (phase 3).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `meta-docs-trim.md#part-4-always-loaded-files` (*Caps*).
(1) For each of the ten definitions, measure the tokens now (`npm run -s outline -- .claude/agents/<name>.md`) and before. For the before figure, write `git show 18991fb91:.claude/agents/<name>.md` to `tmp/scratch/` and outline it. Do the same for `AGENTS.md`. Write `scripts/lib/meta-docs-agent-caps.json`, `{ "caps": { "<name>": N } }`, where N is the measured tokens times 1.1, rounded up to the next 50, for part 5 to enforce. Then run `npm run -s lint:meta-docs -- --report` and give each definition's summary line and `AGENTS.md`'s. Check with `npm run verify -- --changed`. Report a table of name, tokens before, tokens after and cap.
**May edit:** `scripts/lib/meta-docs-agent-caps.json`.

### After phase 1

1. `git diff --stat <the phase's first revision> HEAD` shows only the files on the units' **May edit** lines. No file under `.claude/` and no `AGENTS.md` changed.
2. `npm run -s lint:meta-docs` prints `OK`, and `npm run -s lint:anchors` exits 0.
3. `npm run -s test-doc-reads`: record each test it lists with `npm run -s test-doc-reads -- --write <file>`, and commit `scripts/lib/test-doc-reads.json` alone.
4. The full `npm run verify` against the phase's baseline. If the build stops at a missing `node_modules/.bin/vue-tsc` before the tests (as in the last stories' runs), also run a full `npm test` and report the build as blocked.
5. The phase report gives:
   - each draft's tokens beside the before figures in the survey;
   - each brief rule's final text;
   - the rules file's rule count;
   - AU1's finding count;
   - the conductor edits the units reported.

### After phase 2

1. Apply the conductor edits the units reported (exact old and new text) to their drafts or pages, in one commit.
2. **The move.** Before copying, run `git diff 18991fb91 HEAD -- .claude/agents AGENTS.md`. Any change there since the plan was written is carried into the draft first; when it cannot be, stop and alert. Then copy each `docs/plans/run-state/meta-docs-always-loaded/agents/<name>.md` over `.claude/agents/<name>.md`, and `AGENTS-draft.md` over `AGENTS.md`. Commit that alone (`meta-docs-always-loaded phase 2: the drafts into place`).
3. Run `npm run agent-rules -- --write`, then `npm run -s agent-rules`, which must exit 0. Commit that alone, as a fenced rewrite (`conducting.md#fence-automated-rewrites`).
4. Cut `AGENTS.md` lines 133 and 153 (as they stand in the draft) to the one-line texts TN1 reported, now that TH1's `--help` texts state the flags. Commit.
5. Steps 2 to 4 of [after phase 1](#after-phase-1).
6. The phase report gives:
   - each definition's tokens after the move;
   - the `--report` summary lines of `AGENTS.md` and the ten definitions;
   - what F1 fixed;
   - what each `--help` now states.

### After phase 3

1. Steps 1 to 4 of [after phase 1](#after-phase-1). This full verify is the final check; it runs the new `agent rules` job.
2. The proofs of `meta-docs-trim.md#part-4-always-loaded-files`:
   - each definition's tokens before and after, from CP1;
   - the removed-lines tables have no row without a carrier or a reason (AU1's audit, all fixed);
   - `npm test -- scripts/brief.test.ts` passes with the per-rule tests;
   - the generated blocks are fresh in the full verify's build;
   - `npm run -s lint:meta-docs` exits 0.
3. The landing:
   - Remove the plan and its run state.
   - Add the clause *plan `meta-docs-always-loaded.md` landed* to the Status line of `meta-docs-trim.md`, with the sizes, the caps file and each *Decided by agent* entry the user has not reviewed.
   - Add any rule a unit reported as wrong, and any content finding left on a definition, to `docs/backlog/follow-ups.md`.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 4: `AGENTS.md` and the agent definitions are brought to `docs/meta/meta-docs.md` *Always-loaded files*. A trim deletes, moves or shortens; it changes no rule's meaning and no engine output. The only code it changes is the brief generator, the rules generator, three `--help` texts and one build job.
> - Drafting units follow [the draft rule](#the-draft-rule), [the removed-lines table](#the-removed-lines-table), [the brief rules](#the-brief-rules) and [the rules file](#the-rules-file). These are binding. A unit that thinks a row wrong keeps to it and says so in its report.
> - Workers never edit `AGENTS.md` or a file under `.claude/`; drafts go under `docs/plans/run-state/meta-docs-always-loaded/`. Report each change you need there as exact old and new text.
> - Read slices: run `npm run -s outline -- <file>` first, then read the line ranges your item names. A hook refuses a Read of a long page with no `limit`. Never paste build or report output into your context; grep it.
> - Line numbers are of the tree at `18991fb91`. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under the scratch folder, never inline (no heredoc, `-c` or `-e`).
> - `lint:meta-docs` reads only tracked pages, and never the drafts: a new page needs `git add -N` before the lint sees it.
> - Never run `git stash`: every checkout and worktree shares the stash stack.
> - Check with `npm run verify -- --changed`, plus `npm test -- <file>` for each test file your item names. Never run the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A failure the phase baseline already holds is not yours: report the line and go on.
> - Stop and report, without working around, when a premise here no longer holds, when skipping would leave the tree broken, or when enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on; once it passes 100k, stop at the next item boundary. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words:
>   - **done:** one line.
>   - **counts:** per draft, tokens before and after, and the table's row count; or per script, what `--help` states; or per rule, its final text.
>   - **kept:** findings left, with reasons.
>   - **disagreements:** a page against the code, or two rule wordings that differ in meaning.
>   - **conductor edits:** exact old and new text, or none.
>   - **verify:** the line.
>   - **skips:** with reasons.
>   - **left.**
>   - **inefficient.**
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `data/`, `docs/grammar/` and `docs/backlog/`, the engine pages and record files, and every file under `src/` and `scripts/` your **May edit** line does not name.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse` (a full `npm run verify -- --baseline` when `--reuse` refuses), then `npm run unit-worktree -- add` with the phase's units.
- **Each unit:** `npm run verify -- --changed` before its commit, with the test files its items name and the check its items end with.
- **After the merge:** the steps of the phase's *After* section. The full verify there is the phase's check, and phase 3's is the final check. There is no engine item, so no `engine-diff` and no `round-trip`. No prose under `docs/grammar/` changes, so there is no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. Messages start `meta-docs-always-loaded R1:` and so on (`meta-docs-always-loaded phase N:` for the conductor's own), then the co-author line. `scripts/lib/test-doc-reads.json` is committed alone. A review-later decision gets its own commit before the edit that carries it out.

- **Phase 1:** eight unit commits and AU1's audit.
- **Phase 2:** F1 and TH1, then the conductor's edits, the move, the fenced `agent-rules --write` and the `AGENTS.md` cut, each in a commit of its own.
- **Phase 3:** W1 and CP1, then the landing.

## Open decisions

- **Autonomous: the rules file is `scripts/agent-rules.json`, with `npm run agent-rules`** (R1; *tooling*). The epic places it outside `.claude/agents/` but names no path. A JSON file beside its generator is read by code alone, so `lint:meta-docs` does not flag its texts as restated beside `AGENTS.md`. The block markers reuse `<!-- generated` … `<!-- /generated -->`, which the content check already skips. **Recommendation:** (high) as planned.
- **Autonomous: every rule keeps its current holders** ([the rules file](#the-rules-file); *scope*). The only exception is the worker rules that move to the brief. Narrowing who gets a rule would change what an agent is told, which a trim does not do. **Recommendation:** (high) as planned; a narrower list is a follow-up.
- **Review later: the caps go in `scripts/lib/meta-docs-agent-caps.json`** (CP1; *tooling*). Neither the epic nor `meta-docs-lint-shape.md` says where part 4 records them, and part 5 enforces them with a lint under `scripts/lib/meta-docs-*.ts`. Tokens are counted as `npm run -s outline` counts them, rounded up to the next 50. **Recommendation:** (medium) as planned.
- **Autonomous: the last line of the paused recall check goes** (DC1; *scope*). `meta-docs-procedures.md` left one line in `conductor.md` saying the check is paused. Part 4 says the paused instructions are deleted, and the policy's *Cut or move* table deletes a paused instruction. **Recommendation:** (high) delete it, and the report fields of `conductor.md` line 82 and `runs.md` line 94.
- **Autonomous: `npm test`, `npm run build` and `outline` get `--help` before `AGENTS.md` cuts their flags** (TH1, TN1; *pages and tools in line*). A flag's meaning leaves a page only once `--help` states it (`meta-docs-trim.md#method`, step 2), so lines 133 and 153 shrink in phase 2. **Recommendation:** (high) as planned.
- **Autonomous: the stale-block check joins the build in phase 3** (W1; *tooling*). `LINT_JOBS` runs on every scoped verify. A job added before the definitions have markers would fail in every unit worktree. **Recommendation:** (high) as planned.
