# hygiene-refill-2026-12-23 S

## Written

### hygiene-split-cli-tests

- `source-size: scripts/runner-ui.test.ts:1501: 1531 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: scripts/backlog.test.ts:1501: 1501 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-trim-queues-engine-pages

- `meta-size: docs/meta/procedures/queues.md:1: file-size: docs/meta/procedures/queues.md (38069 tokens, past its record of 20350 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:7: task-size: start-runner (4008 tokens, past its record of 2450 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:8: task-size: use-runner-ui (4150 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:9: task-size: edit-settings (4764 tokens, past its record of 3200 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:10: task-size: set-parallel (4937 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:11: task-size: plan-story (2812 tokens, past its record of 1700 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:13: task-size: merge-run (2590 tokens, past its record of 2250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:14: task-size: run-retro (1584 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:15: task-size: handle-stop (3594 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:16: task-size: cut-story (2483 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/queues.md)`
- `meta-size: docs/meta/procedures/queues.md:17: task-size: settle-park (1310 tokens, past its record of 1300 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:18: task-size: read-window (626 tokens, past its record of 500 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:19: task-size: read-costs (1818 tokens, past its record of 1350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:21: task-size: drive-sessions (3482 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/queues.md)`
- `meta-size: docs/meta/procedures/queues.md:22: task-size: change-runner (5707 tokens, past its record of 2900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:23: task-size: work-beside-runner (475 tokens, past its record of 350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:87: section-size: ### The runner UI (3799 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:421: section-size: ## The driver session (2596 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:479: section-size: ## Cutting a story (2367 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:568: section-size: ## Sessions and costs (1679 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/hygiene-checks.md:1: file-size: docs/meta/hygiene-checks.md (1259 tokens, past its record of 1250 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter-hosts.md:1: file-size: docs/meta/interpreter-hosts.md (2848 tokens, past its record of 2150 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter-hosts.md:5: section-size: ## The host (1580 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1544 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:1: file-size: docs/meta/solver-jobs.md (1964 tokens, past its record of 1800 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/structural-search.md:1: file-size: docs/meta/structural-search.md (2129 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/wizard-game.md:1: file-size: docs/meta/wizard-game.md (3351 tokens, past its record of 1050 in scripts/lib/meta-docs-sizes.json)`

### hygiene-meta-doc-models-search

- `meta-content: docs/meta/design-search.md:75: restated: as uses per 1 000 sentences of everyday talk and journal writing (12 words, also at docs/meta/procedures/design-search.md:91)`
- `meta-content: docs/meta/design-search.md:179: history: 200 s (duration)`
- `meta-content: docs/meta/design-search.md:179: history: 3 s (duration)`
- `meta-content: docs/meta/design-search.md:333: history: 1 h (duration)`
- `meta-content: docs/meta/model-providers.md:36: restated: in the main checkout's `.env` which a run or unit worktree reads too (13 words, also at docs/meta/procedures/planning.md:129)`
- `meta-content: docs/meta/model-providers.md:55: history: 1 h (duration)`

### hygiene-small-smells-2

- `smells: src/parse/slot-match.ts:307: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/calculated-points.ts:65: no-inverted-boolean-check: Use the opposite operator (<=) instead.`
- `smells: scripts/lib/live-locks.ts:78: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: scripts/lib/run-queue-planning.ts:173: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/spelling-boundary.ts:201: no-collapsible-if: Merge this if statement with the nested one.`

### hygiene-untangle-translate

- `smells: src/interpret/reply-clause.ts:303: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 121 to the 50 allowed.`
- `smells: src/interpret/translate-body.ts:79: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 53 to the 50 allowed.`
- `smells: src/interpret/translate-conditions.ts:46: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 78 to the 50 allowed.`
- `smells: src/interpret/translate-conditions.ts:194: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 107 to the 50 allowed.`
- `smells: src/interpret/translate-say.ts:125: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 74 to the 50 allowed.`

## Left

- `source-size`: 1
- `soft-target`: 32
- `dead-exports`: 10
- `meta-size`: 81
- `meta-content`: 69
- `copies`: 8
- `smells`: 66
- `test-cost`: not run. The user said to skip it this time, and the full `npm test` whose times it reads was stopped partway, so there is no count. The next refill runs it.

Dropped `copies` findings, whose copies only look alike and would change apart (both sides read):

- `copies: scripts/lib/runner-lock.ts:482: 27 lines repeated at scripts/run-queue.ts:176-196`: two interfaces with the same method names, the lock's hooks (`HeldLock`) and the runner's deps, each documented for its own side; the lock and the runner change apart.
- `copies: src/interpret/inspect-notes.ts:217: 12 lines repeated at src/interpret/read.ts:1416-1427`: two walks over readings that answer to different rules: the Inspect walk stops at a quote frame's content, and the read walk goes into quote frames and quote terms.
- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`: the two fakes' `put` already differ (which epics the store seeds, and whether a story's cloud part carries over), each for its own scenes.
- `copies: scripts/lib/git-scenes/run-story-launch.ts:22: 12 lines repeated at scripts/lib/run-story-watch-fakes.ts:24-35`: the scene file holds its stories' fixtures on purpose. A recording is stale when the text of its scene file changes (`staleRecordings`, `scripts/lib/git-scene.ts`), and fixtures in a shared module would change without that.

The other four `copies` findings are real repeats, fewer than a story's five: `callerOf` in the two model evals (files `effect-llm-clients.md` rewrites), the scenes' `IGNORE` and setup (files `backlog-store-field-raises.md` edits), the forwarded signals of a compute child in `sweep-base.ts` and `variant-fork-record.ts`, and the two table maps in `src/parse/classify.ts`.

Other findings left out, and why:

- `source-size`: `src/grammar/sets.generated.ts` is a generated file, so its split is its generator's.
- `dead-exports`: too few for a story. The four of `src/grammar/types.ts` are in a file `stance-word-b-jobs.md` edits, `loadLlmConfig` in one `effect-llm-clients.md` rewrites, `SCOPE_REACH_LEVELS` is named on `docs/meta/grammar-tables.md`, and the two of `src/parse/allstar/atn.ts` are members of a numbered set of type codes. `Caller` (`scripts/lib/design-search/estimate.ts`) and `codeJob` (`src/forms/word-codes.ts`) are free to go.
- `smells` of the possible-bug rules, both read and neither a bug: `src/interpret/evaluate.ts:389` passes its question to a callback whose placeholder takes none, and `src/interpret/read.ts:314` returns the verb it was given, whose details it fills. The rest are `untangle`, past this refill's one story of them.
- `meta-size` and `meta-content` on the other procedure pages, `AGENTS.md` and the agent definitions are procedure steps or `other`; those on `grammar-tables.md` and `grammar-exceptions.md` are in pages open stories edit, and `agent-permissions.md` and `generic-ui.md` are `permission-tool-word-roots.md`'s.
- `soft-target` ranks last, below the stories written.
