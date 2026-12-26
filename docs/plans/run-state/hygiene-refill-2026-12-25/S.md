# hygiene-refill-2026-12-25 S

## Written

### hygiene-one-reader-ls-files

- ``many-readers: scripts/backlog.ts:511: `git ls-files` is taken apart in 10 files (scripts/flashcards.ts:55, scripts/lib/backlog-migrate.ts:256, scripts/lib/backlog-migrate.ts:436, scripts/lib/grammar-git.ts:31, scripts/lib/meta-docs-code-cites.ts:397, scripts/lib/meta-docs-pages.ts:34, scripts/lib/meta-docs-tasks.ts:38, scripts/lib/story-abort.ts:97, scripts/rename-language.ts:107, scripts/unit-worktree.ts:344): give it one reader``
- ``many-readers: scripts/lib/main-commit.ts:41: `git ls-files --stage` is taken apart in 3 files (scripts/lib/run-queue-branch-files.ts:25, scripts/lib/test-cache.ts:105): give it one reader``

### hygiene-split-translate-read

- `source-size: src/interpret/translate.ts:1501: 1712 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: src/interpret/read.ts:1501: 1518 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-trim-solver-layout-pages

- `meta-size: docs/meta/code-layout.md:1: file-size: docs/meta/code-layout.md (4939 tokens, past its record of 3750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/code-layout.md:1: task-size: (core) (493 tokens, past its record of 50 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:7: task-size: split-file (1595 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:8: task-size: split-grammar (686 tokens, past its record of 250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:9: task-size: write-script (1368 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:10: task-size: add-browser-entry (803 tokens, past its record of 350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/generic-ui.md:1: file-size: docs/meta/generic-ui.md (7392 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (10217 tokens, past its record of 3950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:174: section-size: ## Encoding (1984 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/design-search.md:1: file-size: docs/meta/procedures/design-search.md (2753 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/procedures/design-search.md:1: task-size: (core) (180 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:7: task-size: run-audit (758 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:8: task-size: run-feature (849 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:9: task-size: run-dossier (811 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:10: task-size: run-frequency (703 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/fresh-reader.md:1: file-size: docs/meta/procedures/fresh-reader.md (2126 tokens, past its record of 950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:1: task-size: (core) (201 tokens, past its record of 100 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:10: task-size: run-test (924 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:11: task-size: run-guess-test (1299 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/fresh-reader.md)`
- `meta-size: docs/meta/procedures/standing-epics.md:1: file-size: docs/meta/procedures/standing-epics.md (3590 tokens, past its record of 2700 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:10: task-size: write-refill (1440 tokens, past its record of 950 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:11: task-size: write-refill-plan (1793 tokens, past its record of 1600 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:12: task-size: audit-story (1161 tokens, past its record of 1050 in scripts/lib/meta-docs-task-sizes.json)`

### hygiene-test-cost-solver-tests

- `test-cost: src/solver-laws/laws.test.ts:1: 7.7 s, 10.7 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: 7.9 s, over the 5 s file budget (recorded 7 s)`
- `test-cost: src/solver-laws/laws.test.ts:1: test "solver laws: a short part of each law, over the sentences of the truth rules and the rows' pairs" 7.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/truth-check/truth-rules.test.ts:1: test "the solver answers a plain question right after a sentence of each truth rule, or a mark covers its answer" 3.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/knowledge/core-pack.test.ts:1: test "says that whoever carries a thing holds that thing, and whoever finds one knows that one" 2.0 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/knowledge/stored-hashes.test.ts:1: test "holds the hash of every entry and sample, under the code's version" 1.4 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/knowledge/core-pack.test.ts:1: test "says that whoever is given a thing holds that thing" 0.8 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds back a read of a file in a banned folder, however the file and the folder are written" 1.5 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds back a read through a link to the folder, to a file in it, or to one banned file" 1.3 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds a list back under a ban on reading the folder, and under a ban on the query's own verb" 0.9 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "lists what a folder holds, and says whether it holds one thing" 0.7 s, over the 0.5 s test budget (its file recorded 7 s)`

### hygiene-reword-editor-pages

- `meta-content: docs/meta/form-tables.md:110: history: 3 s (duration)`
- `meta-content: docs/meta/forms-drill.md:29: history: 4 minutes (duration)`
- `meta-content: docs/meta/knowledge-store.md:254: history: 0.4 s (duration)`
- `meta-content: docs/meta/releases.md:11: history: 14 days (duration)`
- ``meta-content: docs/meta/procedures/backlog.md:98: restated: adds the new story to the `after` of each story not done whose `after` names the parent (17 words, also at docs/meta/procedures/final-phase.md:23)``
- ``meta-content: docs/meta/procedures/backlog.md:237: restated: sets the keyword to `READY` with the day's date in the same commit (13 words, also at docs/meta/procedures/planning.md:38)``
- ``meta-content: docs/meta/procedures/decisions.md:126: restated: its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts` with the meaning of each on the type `AgentDecision` (15 words, also at docs/meta/procedures/refinement.md:23)``
- ``meta-content: docs/meta/procedures/decisions.md:153: restated: becomes a `reject` witness of the row that cites the sentence and the engine rejects it (16 words, also at docs/meta/grammar-tables.md:326)``
- `meta-content: docs/meta/procedures/final-phase.md:13: restated: final phase ends with the definition of done holding or at a landable (13 words, also at docs/meta/procedures/planning.md:111)`
- `meta-content: docs/meta/procedures/final-phase.md:13: restated: the branch merges with the done items that hold and the rest (12 words, also at docs/meta/procedures/planning.md:111)`
- ``meta-content: docs/meta/procedures/final-phase.md:23: restated: adds the new story to the `after` of each story not done whose `after` names the parent (17 words, also at docs/meta/procedures/backlog.md:98)``
- ``meta-content: docs/meta/procedures/final-phase.md:23: restated: naming a story file on the run branch whose `from` names the story any other `- Split:` stops the story with the reason (22 words, also at docs/meta/procedures/runs.md:91)``
- `meta-content: docs/meta/procedures/ideas.md:13: restated: one cause that several fixes made one case at a time share (12 words, also at docs/meta/procedures/conducting.md:26)`

### hygiene-wrong-findings

- `source-size: src/grammar/sets.generated.ts:1501: 1914 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `test-cost: scripts/plan.test.ts:1: 0.0 s with no test near the budget: remove its row from scripts/lib/test-cost-allow.tsv`
- `dead-exports: src/parse/allstar/atn.ts:39: ATN_INVALID_TYPE is exported but nothing imports or uses it`
- `dead-exports: src/parse/allstar/atn.ts:45: ATN_TOKEN_START is exported but nothing imports or uses it`
- `smells: src/interpret/evaluate.ts:540: no-extra-arguments: This function expects no arguments, but 1 was provided.`
- `smells: src/interpret/read.ts:324: no-invariant-returns: Refactor this function to not always return the same value.`
- `copies: scripts/lib/git-scenes/run-story-launch.ts:22: 12 lines repeated at scripts/lib/run-story-watch-fakes.ts:24-35`
- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`
- `copies: scripts/lib/runner-lock.ts:482: 27 lines repeated at scripts/run-queue.ts:184-204`

## Left

- `source-size`: 1
- `soft-target`: 36
- `dead-exports`: 2
- `meta-size`: 63
- `meta-content`: 21
- `copies`: 3
- `smells`: 75
- `many-readers`: 5
- `test-cost`: 78

No `copies` finding was dropped this time: the three whose copies only look alike are in `hygiene-wrong-findings`, which gives each its row and reason. The three left are the real repeats earlier refills named (`callerOf` in the two model evals, whose files `effect-llm-clients.md` rewrites; the scenes' setup; the two table maps in `src/parse/classify.ts`), fewer than the five findings a story needs.

Other findings left out, and why:

- `source-size`: `src/grammar/types.ts`, since `claims-not-follow.md` adds a kind of claim to it. Its *solver* group (1028-1191) can move to a file of its own with no cycle.
- `dead-exports`: `loadLlmConfig` is in a file `effect-llm-clients.md` rewrites, and `SCOPE_REACH_LEVELS` is named on `docs/meta/grammar-tables.md`.
- `many-readers`: a second `one-reader` story would edit `scripts/lib/command-readers.ts` too, and `scripts/unit-worktree.ts` for two of the commands. `git diff --name-only`, read in the most files, has its shared reader in `scripts/lib/run-queue-procs.ts`, which `agent-event-log.md` and `agent-runtime.md` edit, so its story would wait on two stories with no priority. Its readers disagree as well: `scripts/test-doc-reads.ts:50` takes an empty answer for one file with an empty name, and seven of the files ask without `-z`.
- `meta-size`: one `trim` story, because a second would edit the same size records. `retie.md`, `planning.md`, `grammar-docs.md`, `test-caches.md`, `full-check.md`, `plan-executor.md`, `model-providers.md`, `AGENTS.md`, `phase-owner.md` and `worker.md` are files open stories edit, and a trim of the other agent definitions is an `other` story.
- `meta-content`: `full-check.md`, `grammar-tables.md`, `conducting.md` and `planning.md` are pages open stories edit; `solver.md` and `standing-epics.md` are in this refill's `trim` story; the two on `session-builds.md` are in procedure steps, which `meta-doc` leaves alone. Those on `planning.md` but one, and those on `runs.md`, `refinement.md`, `conducting.md:26` and `grammar-tables.md:326`, go with `hygiene-reword-editor-pages`, which edits the other page of each pair.
- `smells`: `lint-form-literals.ts:148`, `standing.ts:680` and `driver.ts:568` are small and no bugs, too few for a story. The rest are `untangle`, which ranks below the stories written.
- `test-cost`: the full run shared the machine with another story, and 8 test files under `src/plan/` and `scripts/` could not load, since the main checkout's packages lack `xstate` (an urgent item of `follow-ups.md`), so they have no times. The suite total and most tests just over half a second come from the load. The claims tests belong to the code `claims-not-follow.md` changes. The process counts are 20 files, most of them tests of hooks.
- `soft-target` ranks last, below the stories written.
