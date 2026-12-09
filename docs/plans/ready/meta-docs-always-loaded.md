# Bring the always-loaded files to the meta docs policy

**Status:** IN PROGRESS, planned by the run queue 2026-12-09. Phase 1 (the carriers and the drafts: R1, B1, DC1, DW1, DP1, DR1, DS1, TN1, tail AU1) done 2026-12-09: the rules file holds 34 rules; `scripts/lib/brief-rules.ts` holds the 18 brief rules; the ten drafts, their tables, `AGENTS-draft.md` and `audit.md` (21 findings) are under `docs/plans/run-state/meta-docs-always-loaded/`. Settled in phase 1 (autonomous, high): the rules file is `scripts/agent-rules.json` with `npm run agent-rules`; every rule keeps its current holders but the worker rules that moved to the brief; the paused recall check's last line and report fields are deleted; `scripts/lib/brief-rules.ts` joins `WHOLE_SITE` in `scripts/page-readers.ts`, as `changed-scope.ts` did, since it sorts paths under `docs/grammar/`. The full verify's build still stops at the missing `node_modules/.bin/vue-tsc`; a full `npm test` passed.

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

Every current holder keeps each rule. The one exception is `worker`: it does not get the rules that moved to [the brief rules](#the-brief-rules), and a rule only `worker` held is in no rules-file entry (its carrier is `brief rule <id>`, with the brief-rule id). `parser-with-grammar` stays for `conductor`, and `slash-spacing-bold` for `style-editor` and `checkpoint-writer`. The conductor's round-trip clause is carried by `conducting.md` *Commits* step 3, not by a rules-file id. `verify-quiet`'s shared text is the output part only; the applier's `--changed`-only rule is a role delta in its draft. `checkpoint-writer` gains `no-backlog-links`.

### Phases

- **Phase 2, the audit's fixes and the help texts.** Units: F1, TH1. Then [after phase 2](#after-phase-2) moves the drafts into place. F1 needs AU1's audit. TH1's `--help` texts must exist before `AGENTS.md` cuts the flags they state. F1 edits drafts and carriers, and TH1 three scripts, so they share no file.
- **Phase 3, the build check and the caps.** Units: W1, CP1. Then [after phase 3](#after-phase-3), which ends the story. W1's job fails on a definition with no markers, so it waits for the move. CP1 measures the definitions as moved and generated. They share no file.

### Units

**F1 Fix the audit's findings** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; [the draft rule](#the-draft-rule), [the removed-lines table](#the-removed-lines-table).
(1) Fix each finding of `docs/plans/run-state/meta-docs-always-loaded/audit.md`:
   - in the drafts and tables;
   - in a procedure carrier, adding the sentence to the section the table names;
   - in a `scripts/lib/brief-rules.ts` text, keeping the tests of `scripts/brief.test.ts` passing;
   - in a `scripts/agent-rules.json` holder.
   Mark each finding fixed in `audit.md`. Its high finding: the `optimization-applier.md` draft lost old line 45 (run only `npm run verify -- --changed`, never the full verify, `npm run build` or a bare `npm test`) and has no role-delta heading; put the sentence back under one. The `planner.md` line 41 finding is fixed in `queues.md` *The planner* (line 172), which this unit may edit. The brief-rule matchers ignore a mention after *no*, *not* or *without*, so the plan's own Checks line triggers no rule; keep that when you edit a text.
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

### After phase 2

1. Apply the conductor edits the units reported (exact old and new text) to their drafts or pages, in one commit. Phase 1 reported one, from DR1, in `docs/meta/procedures/queues.md` line 104: old `and each step's cost, so it covers planning as well as the phases`, new `and each step's cost in dollars, planning first, so it covers planning as well as the phases`; then drop that clause from the `retro.md` draft's role paragraph.
2. **The move.** Before copying, run `git diff 18991fb91 HEAD -- .claude/agents AGENTS.md`. Any change there since the plan was written is carried into the draft first; when it cannot be, stop and alert. Then copy each `docs/plans/run-state/meta-docs-always-loaded/agents/<name>.md` over `.claude/agents/<name>.md`, and `AGENTS-draft.md` over `AGENTS.md`. Commit that alone (`meta-docs-always-loaded phase 2: the drafts into place`).
3. Run `npm run agent-rules -- --write`, then `npm run -s agent-rules`, which must exit 0. Commit that alone, as a fenced rewrite (`conducting.md#fence-automated-rewrites`).
4. Cut `AGENTS.md` lines 133 and 153 (as they stand in the draft) to the one-line texts TN1 reported, now that TH1's `--help` texts state the flags, adjusting each `--help` mention to what TH1 made. Commit. The texts:
   - 133: `- Tests run with **\`npm test\`** (\`npm test -- --help\` prints its flags), never a bare \`tsx --test\`, \`npx vitest\` (not installed) or \`npx <tool>\` for a tool the repo does not depend on; read the failure footer of \`npm test\` and \`npm run build\` instead of rerunning.`
   - 153: `- **Large output:** grep or slice a file that a result says was saved as *Output too large*, list a long page's headings with \`npm run -s outline -- <file>\` (\`--help\` prints its flags) and read only the ranges you need, read a changed file's \`git diff\` instead of the file, and run a repo-wide grep with \`-l\` or \`-c\` first; a script's own output follows [script output](docs/meta/code-layout.md#script-output).`
   - 154 still names the `--summaries` scopes (`--band NAME`, `--through PAGE`); cut them to *(`outline --help`)* once TH1's `--help` states them.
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
   - Add any rule a unit reported as wrong, and any content finding left on a definition, to `docs/backlog/follow-ups.md`. Phase 1 reported: the `flaky` brief rule's trigger misses a check that fails and then passes in an ordinary unit; the "run `engine-diff` and `sweep` in the foreground" sentence is only in the `engine-diff` brief rule, so a sweep-only unit misses it; the old `conductor.md` line 42 on a continuation's `--save --reuse` may lag `engine-diff --help` (moved unchanged to `conducting.md`); under the queue's `--in-place` the applier runs in the run worktree, not its own from `main`, and a deferred entry's **Applied:** lookup (`git log … main -- <tips file>`) finds no commit.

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

- **Phase 2:** F1 and TH1, then the conductor's edits, the move, the fenced `agent-rules --write` and the `AGENTS.md` cut, each in a commit of its own.
- **Phase 3:** W1 and CP1, then the landing.

## Open decisions

- **Review later: the caps go in `scripts/lib/meta-docs-agent-caps.json`** (CP1; *tooling*). Neither the epic nor `meta-docs-lint-shape.md` says where part 4 records them, and part 5 enforces them with a lint under `scripts/lib/meta-docs-*.ts`. Tokens are counted as `npm run -s outline` counts them, rounded up to the next 50. **Recommendation:** (medium) as planned.
- **Autonomous: `npm test`, `npm run build` and `outline` get `--help` before `AGENTS.md` cuts their flags** (TH1, TN1; *pages and tools in line*). A flag's meaning leaves a page only once `--help` states it (`meta-docs-trim.md#method`, step 2), so lines 133 and 153 shrink in phase 2. **Recommendation:** (high) as planned.
- **Autonomous: the stale-block check joins the build in phase 3** (W1; *tooling*). `LINT_JOBS` runs on every scoped verify. A job added before the definitions have markers would fail in every unit worktree. **Recommendation:** (high) as planned.
