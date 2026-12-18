# hygiene-refill-2026-12-18 S

## Written

### hygiene-split-resolve-read-test

- `source-size: src/parse/resolve.ts:1501: 1561 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: src/interpret/read.test.ts:1501: 1523 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

### hygiene-dead-code-engine

- `dead-exports: src/find/english.ts:19: ENTRY_KINDS is exported but nothing imports or uses it`
- `dead-exports: src/game/build.ts:32: pathPages is exported but nothing imports or uses it`
- `dead-exports: src/lint/allowlist.ts:15: Checkpoint is exported but nothing imports or uses it`
- `dead-exports: src/parse/llm-examples.ts:43: splitFreeEnglish is exported but nothing imports or uses it`
- `dead-exports: src/parse/morph-gloss.ts:178: parseForGloss is exported but nothing imports or uses it`
- `dead-exports: src/parse/tokenize.ts:183: TokenPayload is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: AnaphorKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: LinkKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: PairKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: ReadingId is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: SharedRole is exported but nothing imports or uses it`
- `dead-exports: src/realize/numbers.ts:140: numberOnRLeaf is exported but nothing imports or uses it`

### hygiene-dead-code-tooling

- `dead-exports: scripts/echo-metric.ts:15: echo is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: loadPron is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: WEIGHTS is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: Weights is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/full-runs-line.ts:28: Window is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/full-runs-line.ts:47: UnitLine is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/handoff-check.ts:26: USER_DECISIONS_SECTION is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/ledger-probe.ts:32: ProbeKind is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/page-readers.ts:23: READ_BY_OPEN is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/runner-api.ts:20: Stop is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/runner-api.ts:24: DecisionAnswer is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/story-stage.ts:55: PhaseStep is exported but nothing imports or uses it`
- `dead-exports: scripts/optimization-ledger.ts:29: EntryStatusKind is exported but nothing imports or uses it`

### hygiene-trim-engine-pages

- `meta-size: docs/meta/code-layout.md:1: file-size: docs/meta/code-layout.md (3785 tokens, past its record of 3750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/code-layout.md:7: task-size: split-file (1209 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:9: task-size: write-script (998 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/hygiene-checks.md:1: file-size: docs/meta/hygiene-checks.md (1251 tokens, past its record of 1250 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:1: file-size: docs/meta/interpreter.md (9874 tokens, past its record of 6750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1520 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:232: section-size: ### Equal readings (1556 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/realizer.md:1: file-size: docs/meta/realizer.md (4942 tokens, past its record of 4300 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (4708 tokens, past its record of 3950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:100: section-size: ## Jobs (1589 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:1: file-size: docs/meta/testing.md (4613 tokens, past its record of 3450 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:7: task-size: write-test (2766 tokens, past its record of 2600 in scripts/lib/meta-docs-task-sizes.json)`

### hygiene-test-cost-slowest

- `test-cost: src/forms/inventory-isolation.test.ts:1: 8.0 s, 14.4 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/interpret/solve-rounds.test.ts:1: 7.3 s, 12.7 s alone, over the 5 s file budget (recorded 4 s)`
- `test-cost: src/interpret/solve.test.ts:1: 6.8 s, 10.0 s alone, over the 5 s file budget (recorded 4 s)`
- `test-cost: src/realize/act-and-denial.test.ts:1: 6.2 s, 7.8 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/realize/act-and-denial.test.ts:1: test "orders the body by the job the tables' inventory gives the written word, and spells it so" 3.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/realize/act-and-denial.test.ts:1: test "tells the statement act by its job, under a traded inventory too" 2.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/realize/terms-bar.test.ts:1: test "spells a bar the rows put on -r by its written form, under overlay rows that trade a plan's senses" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/round-trip/round-trip.test.ts:1: test "realizes each kind of part in its preferred writing and order, to a text that reads the same" 1.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-because.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-links.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-holders.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/hooks/check-new-skills.test.ts:1: test "as a hook, warns once per session and only once a listing is in the transcript" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-maybe.txt" 0.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-hinges.txt" 0.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/heavy-lock.test.ts:1: started 55 process(es); its row in scripts/lib/test-processes.tsv allows 50 (where: npm run test-processes -- scripts/lib/heavy-lock.test.ts)`
- `test-cost: scripts/hooks/check-new-skills.test.ts:1: started 3 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/hooks/check-new-skills.test.ts)`
- `test-cost: scripts/verify.test.ts:1: started 11 process(es); its row in scripts/lib/test-processes.tsv allows 8 (where: npm run test-processes -- scripts/verify.test.ts)`

## Left

- `source-size`: 1
- `soft-target`: 28
- `dead-exports`: 13
- `meta-size`: 68
- `meta-content`: 41
- `copies`: 5
- `test-cost`: 41
- `smells`: 57

Dropped `copies` findings, whose copies only look alike and would change apart:

- `copies: scripts/lib/runner-lock.ts:385: 20 lines repeated at scripts/run-queue.ts:164-180`: two interfaces of the same method names, the lock's hooks (`HeldLock`) and the runner's deps, each documented for its own side; the lock and the runner change apart.
- `copies: src/interpret/inspect-notes.ts:217: 12 lines repeated at src/interpret/read.ts:1384-1395`: two reading walks that answer to different rules: the inspect walk stops at a quote frame's content, and the read walk visits a quote term's readings.
- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`: the two fakes' `put` already differ (which epics the store seeds, and whether a story's cloud state carries over), each for its own scenes.

The other two `copies` findings stand, fewer than a story's five. Other findings left out: `src/grammar/sets.generated.ts` (`source-size`) is a generated file, so its split is the generator's (`other`); the `dead-exports` of `src/grammar/types.ts` and `src/grammar/traits.ts` are in files `grammar-exceptions-audit.md` edits or a page names; those of `scripts/lib/design-search/` are in the `design-search.md` epic's way; `src/parse/allstar/atn.ts`'s two constants are members of a numbered set of ATN type codes; those on the always-review list (`scripts/lib/run-queue-*.ts`, `scripts/runner-ui/`) are too few for a review story; `src/forms/drill.test.ts` is `forms-word-grammar.md`'s to make cheaper; the `meta-content` findings sit mostly on procedure pages that open stories of `recall-check-in-runs.md` edit.
