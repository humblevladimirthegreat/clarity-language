# hygiene-refill-2026-12-29 S

## Written

### hygiene-one-reader-git-diff

- ``many-readers: scripts/flashcards.ts:55: `git diff --name-only` is taken apart in 8 files (scripts/forms.ts:239, scripts/free-english-diff-guard.ts:51, scripts/free-english-diff-guard.ts:54, scripts/lib/full-check-passes.ts:33, scripts/lib/grammar-git.ts:31, scripts/lib/verify-reuse.ts:113, scripts/test-doc-reads.ts:52, scripts/verify.ts:387): give it one reader``

### hygiene-split-grammar-types

- `source-size: src/grammar/types.ts:1501: 1629 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-dead-exports-3

- `dead-exports: scripts/lib/checkouts.ts:29: gitDirOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:50: runCheckout is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:69: cloneCheckouts is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:74: mainOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/git-run.ts:69: gitPatient is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/git-run.ts:115: gitInput is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/models/adapters/openai-compatible.ts:94: loadLlmConfig is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/models/names.ts:29: isModelName is exported but nothing imports or uses it`
- `dead-exports: src/plan/unknowns.ts:126: allSteps is exported but nothing imports or uses it`

### hygiene-trim-engine-pages-2

- `meta-size: docs/meta/ageben-plan.md:1: file-size: docs/meta/ageben-plan.md (3306 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/agent-permissions.md:1: file-size: docs/meta/agent-permissions.md (5156 tokens, past its record of 4050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/argument-map.md:1: file-size: docs/meta/argument-map.md (3958 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/interpreter.md:1: file-size: docs/meta/interpreter.md (12190 tokens, past its record of 10100 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1858 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/knowledge-store.md:1: file-size: docs/meta/knowledge-store.md (6564 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/plan-executor.md:1: file-size: docs/meta/plan-executor.md (6549 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:1: file-size: docs/meta/procedures/cheat-sheets.md (2320 tokens, past its record of 2200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:7: task-size: add-sheet (1439 tokens, past its record of 1250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:8: task-size: change-sheet (1380 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:1: file-size: docs/meta/procedures/retie.md (7566 tokens, past its record of 2700 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:9: task-size: retie (7432 tokens, past its record of 2550 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:21: section-size: ## Closed forms {#closed-forms} (4998 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:1: file-size: docs/meta/solver-jobs.md (2408 tokens, past its record of 2050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:23: section-size: ## How a question is answered (1506 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (9525 tokens, past its record of 8050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:1: file-size: docs/meta/testing.md (3503 tokens, past its record of 3200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:7: task-size: write-test (3392 tokens, past its record of 3100 in scripts/lib/meta-docs-task-sizes.json)`

### hygiene-test-cost-plan-game

- `test-cost: scripts/plan-make-files.test.ts:1: 36.1 s, 15.6 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: 20.8 s, 10.6 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: 19.4 s, 15.3 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: 9.9 s, 12.5 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: 9.7 s, 16.4 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: 8.5 s, 12.5 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: 7.6 s, 8.8 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: 5.2 s, 8.7 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "reads a file whose place is given, however its path is written" 12.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "stops the read of an approved plan, in each spelling of the path" 10.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "keeps a banned file out in every spelling of its path, and all of a banned folder" 6.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: test "tells nothing that the world denies when half of the facts were left out" 6.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: test "may be one method twice, or two that share a thing, with more things than there are tags" 6.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: after an act" 4.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "has no plan for every file where a rule bans one of them, their folder or the list, nor for all that a folder with a folder in it holds" 3.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "has no plan that changes a file, reads a folder, or reads a file that isn't there" 3.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "tries few states where no way is short enough, since the act takes many steps" 3.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/quest-model.test.ts:1: test "deliver-book: the goal is reachable from the start and from every reachable state" 2.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "works wherever the thing is: the goal is reached, or the run is not done and says why" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/application.test.ts:1: test "an act that is refused changes nothing but the turn, as each act's binding says" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: test "stays right over 24 sequences of four acts, drawn from what the game takes" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says that it can't be held to an instruction about a file that may be one of the set" 2.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: before an act" 2.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is asked again, with no word from the person, when a program died before its answer" 2.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "tell: the handler does what its description says, and refuses when one need fails" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "reads every file of a folder by one step, whatever is in it when it runs" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: never after an act" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "looks up the one file that a folder holds, and passes over a folder in it" 1.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: test "are each followed for a goal, or listed with the reason" 1.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "every result is not confirmed, since the server says nothing that could confirm one, and the log claims none" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says what a plan does for a folder with no file, and does that" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: after what an act brings about" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "doesn't pick one of several files, nor one where there is none" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for after either way where it can't be told which was taken" 1.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for in the one of two ways that asks for it" 1.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "stops the read of a file that the plan looked up, and one that comes up in a set" 1.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "find: the handler does what its description says, and refuses when one need fails" 1.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads every file that a folder holds, and no folder in it, with leave to list" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: test "each-backup: resumed after each line, the same calls and the same end" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks where whoever acts is, which a query tells only when it is so: the goal is reached, or the run is not done and says why" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "tries few states where the act that is asked for is one that the goal takes too, and each of many things would do" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for before its step" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks before each step, and takes none where the goal is so already: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "tries, with a backup: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "see: the handler does what its description says, and refuses when one need fails" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "asks, and goes by the answer: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks first, and has no way where Alazun holds the thing: the goal is reached, or the run is not done and says why" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for after its step" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is rehearsed with no file read, and the files of a folder nobody may list are not known" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "makes a set's plan without the list too, and says that nobody knows how many there are" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads a file that it had to look up" 0.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "pour: the handler does what its description says, and refuses when one need fails" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "peek: the handler does what its description says, and refuses when one need fails" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says which list it had no leave for, and doesn't guess" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: test "each-backup: the machine's way, the loop's calls, and the same end from the record" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is the record's when a run goes on: another one, or another application, is refused" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads the backup when the file is not there" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "unmake: the handler does what its description says, and refuses when one need fails" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "write: the handler does what its description says, and refuses when one need fails" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: started 38 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/plan-files.test.ts)`
- `test-cost: scripts/plan-make-files.test.ts:1: started 35 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/plan-make-files.test.ts)`

### hygiene-reword-tool-pages

- `meta-content: docs/meta/full-check.md:39: history: 4 minutes (duration)`
- `meta-content: docs/meta/full-check.md:41: history: 4 minutes (duration)`
- `meta-content: docs/meta/full-check.md:50: history: 14 days (duration)`
- `meta-content: docs/meta/plan-planner.md:116: history: 6 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 19.6 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 20.7 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 2026-12-26 (date)`
- `meta-content: docs/meta/test-caches.md:34: history: 209 s (duration)`
- `meta-content: docs/meta/test-caches.md:34: history: 218 s (duration)`

## Left

| Check | Found | Left | Note |
|-------|-------|------|------|
| `source-size` | 1 | 0 |  |
| `soft-target` | 33 | 33 | ranked last, past the cap of 6 stories |
| `dead-exports` | 10 | 1 | `SCOPE_REACH_LEVELS` (`src/grammar/traits.ts:38`), which `docs/meta/grammar-tables.md` names as the scale of a scope's reach, so the rules of `dead-code` leave it |
| `meta-size` | 61 | 43 | `AGENTS.md`, the agent definitions and the generated `grammar-exceptions.md` are `other`; `full-check.md`, `plan-planner.md`, `test-caches.md`, `grammar-tables.md` and `design-search.md` are files of two other stories here; the rest, `grammar-docs.md` with 8 findings first, for the kind's limit |
| `meta-content` | 17 | 8 | 2 on `grammar-tables.md`, a file of `hygiene-split-grammar-types`; 6 on procedures and on this project's rules for the runner, which `meta-doc` leaves alone |
| `many-readers` | 1 | 0 |  |
| `copies` | 1 | 1 | a real copy (`createClassifyTables` and `createClassifyTablesFromRows`), one finding, under a story's five |
| `test-cost` | 145 | 84 | past the kind's limit of 5 files a phase; two of them are on the run itself: it came before the commit of the handoff, and the busy machine put the suite over its record |
| `smells` | 67 | 67 | past the cap of 6 stories; no possible bug among them: the one `no-duplicated-branches` is two ways to the same check |

**`copies` findings dropped as only alike:** None.
