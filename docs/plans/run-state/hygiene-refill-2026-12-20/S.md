# hygiene-refill-2026-12-20 S

## Written

### hygiene-split-translate

- `source-size: src/interpret/translate.ts:1501: 1504 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-split-run-queue

- `source-size: scripts/run-queue.ts:1501: 1615 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-dead-code-runner

- `dead-exports: scripts/lib/checkouts.ts:71: mainCheckoutOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-park.ts:18: settled is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-state.ts:90: Limits is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-state.ts:93: points is exported but nothing imports or uses it`
- `dead-exports: scripts/runner-ui/live-log-view.ts:10: LiveTurn is exported but nothing imports or uses it`
- `dead-exports: src/interpret/list-walk.ts:168: readingWords is exported but nothing imports or uses it`
- `dead-exports: src/lint/grammar-absolutes.ts:273: quotes is exported but nothing imports or uses it`

### hygiene-trim-tool-pages

- `meta-size: docs/meta/agent-permissions.md:1: file-size: docs/meta/agent-permissions.md (3651 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/design-search.md:1: file-size: docs/meta/design-search.md (10467 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/flashcards.md:1: file-size: docs/meta/flashcards.md (2276 tokens, past its record of 2200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/parser-pipeline.md:1: file-size: docs/meta/parser-pipeline.md (2080 tokens, past its record of 1600 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/structure-highlighting.md:1: file-size: docs/meta/structure-highlighting.md (2480 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`

### hygiene-test-cost-runner-spawns

- `test-cost: scripts/run-queue.test.ts:1: started 115 process(es); its row in scripts/lib/test-processes.tsv allows 1 (where: npm run test-processes -- scripts/run-queue.test.ts)`
- `test-cost: scripts/run-queue-parallel.test.ts:1: started 66 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-parallel.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-later.test.ts:1: started 40 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-later.test.ts)`
- `test-cost: scripts/lib/run-queue-stops.test.ts:1: started 28 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stops.test.ts)`
- `test-cost: scripts/run-queue-stop-now.test.ts:1: started 26 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-stop-now.test.ts)`
- `test-cost: scripts/run-queue-driver.test.ts:1: started 22 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-driver.test.ts)`
- `test-cost: scripts/run-queue-cloud.test.ts:1: started 16 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-cloud.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-slots.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-slots.test.ts)`
- `test-cost: scripts/run-queue-park.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-park.test.ts)`
- `test-cost: scripts/run-queue-standing.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-standing.test.ts)`

### hygiene-meta-doc-engine-pages

- `meta-content: docs/meta/hygiene-checks.md:27: history: 5 s (duration)`
- `meta-content: docs/meta/hygiene-checks.md:28: history: 100 tokens (token count)`
- `meta-content: docs/meta/interpreter-hosts.md:34: restated: needs the fix is a classification row on a grammar row classification table (13 words, also at docs/meta/interpreter.md:171)`
- `meta-content: docs/meta/interpreter.md:171: restated: needs the fix is a classification row on a grammar row classification table (13 words, also at docs/meta/interpreter-hosts.md:34)`
- ``  ``
- `meta-content: docs/meta/structural-search.md:48: history: 2026-12-20 (date)`
- `meta-content: docs/meta/structural-search.md:48: history: 4 s (duration)`
- `meta-content: docs/meta/structural-search.md:48: history: 6 s (duration)`
- ``  ``

## Left

- `source-size`: 1
- `soft-target`: 31
- `dead-exports`: 8
- `meta-size`: 87
- `meta-content`: 66
- `copies`: 5
- `test-cost`: 36
- `smells`: 60

Dropped `copies` findings, whose copies only look alike and would change apart (the same pairs the 2026-12-18 refill dropped, read again):

- `copies: scripts/lib/runner-lock.ts:404: 27 lines repeated at scripts/run-queue.ts:178-198`: two interfaces of the same method names, the lock's hooks (`HeldLock`) and the runner's deps, each documented for its own side; the lock and the runner change apart.
- `copies: src/interpret/inspect-notes.ts:217: 12 lines repeated at src/interpret/read.ts:1406-1417`: two reading walks that answer to different rules: the inspect walk stops at a quote frame's content, and the read walk visits a quote term's readings.
- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`: the two fakes' `put` already differ (which epics the store seeds, and whether a story's cloud state carries over), each for its own scenes.

The other two `copies` findings stand, fewer than a story's five. Other findings left out: `src/grammar/sets.generated.ts` (`source-size`) is a generated file, so its split is the generator's (`other`); the `dead-exports` of `src/grammar/types.ts`, the `meta-size` findings of `docs/meta/grammar-tables.md` and `grammar-exceptions.md`, and the `meta-content` findings of `grammar-tables.md` are in files `grammar-exceptions-audit.md` edits; `docs/meta/grammar-docs.md` is `forms-fragment-check.md`'s; `scripts/lib/design-search/estimate.ts` is `design-search-spend-measure.md`'s; `SCOPE_REACH_LEVELS` (`src/grammar/traits.ts`) is named on `docs/meta/grammar-tables.md`; `src/parse/allstar/atn.ts`'s two constants are members of a numbered set of ATN type codes; the `meta-size` finding of `structural-search.md` went unwritten so that `hygiene-meta-doc-engine-pages` could hold its page; the findings on `AGENTS.md`, agent definitions and procedure pages are `other` or procedure steps; the slow-test `test-cost` findings and the other process findings wait for the next refill, past this one's one `test-cost` story; `smells` (one `no-invariant-returns` at `src/interpret/read.ts:314`, five small smells with `scripts/lib/run-queue-planning.ts` among them, the rest `untangle`) and `soft-target` rank below the six stories written.
