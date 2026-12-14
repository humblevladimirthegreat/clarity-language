# hygiene-refill-2026-12-14 S

## Written

### hygiene-slow-tests

- `test-cost: src/lexicon-published-lint.test.ts:1: test "gives every published root + ending its own morph gloss label" 3.7 s, over the 0.5 s test budget (its file recorded 4 s)`
- `test-cost: src/spec/check.test.ts:1: test "runs every check on the lending spec, findings sorted by level then line" 2.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/verify.test.ts:1: test "blocks while a baseline holds the lock, and prints the baseline's line once it ends" 2.3 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/meta-docs-identifiers.test.ts:1: test "reads the tree's sources" 2.2 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/sweep.test.ts:1: test "returns at once when no run is recorded" 2.1 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/solve-details.test.ts:1: test "two descriptions of a book are two acts: no clash" 1.7 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/realize/meaning.test.ts:1: test "projects every doc example, with no parse-tree word in the view" 1.7 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/solve-claims.test.ts:1: test "an -ln noun is one the name applies to, not the named one (proper-names.md#name-instance--ln)" 1.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/cli.test.ts:1: test "solve: no with why, unknown without defaults, yes under them, and could-be" 1.4 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/cli.test.ts:1: test "scripts/reading.mjs runs the same CLI from its bundle" 1.1 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: scripts/lint-unused-results.test.ts:1: test "prints `file:line: message` and a count, and exits 1 on a finding" 1.0 s, over the 0.5 s test budget (its file recorded 2 s)`

### hygiene-dedupe-engine

- `copies: src/find/edits.ts:168: 11 lines repeated at src/find/rewrite.ts:365-375`
- `copies: src/find/rewrite.ts:408: 13 lines repeated at src/find/rewrite.ts:445-457`
- `copies: src/interpret/translate-conditions.ts:402: 8 lines repeated at src/interpret/translate-sake.ts:58-65`
- `copies: src/interpret/translate-helpers.ts:204: 7 lines repeated at src/interpret/translate-helpers.ts:214-220`
- `copies: src/interpret/translate-say.ts:51: 7 lines repeated at src/interpret/translate-say.ts:88-94`
- `copies: src/parse/morph-gloss-tables.ts:164: 34 lines repeated at src/realize/details.ts:68-101`

### hygiene-dedupe-tooling

- `copies: scripts/lib/build-job-cache.ts:144: 19 lines repeated at scripts/lib/test-cache.ts:348-366`
- `copies: scripts/lib/git-scenes/heavy-lock.ts:10: 21 lines repeated at scripts/lib/git-scenes/verify-snapshot.ts:16-36`
- `copies: scripts/lib/git-scenes/run-story-land.ts:93: 8 lines repeated at scripts/lib/git-scenes/run-story-watch.ts:65-72`
- `copies: scripts/lib/heading-clusters.ts:66: 9 lines repeated at scripts/lib/peel-band.ts:274-282`
- `copies: scripts/move-decl.ts:137: 7 lines repeated at scripts/move-decl.ts:151-157`
- `copies: scripts/peel-band.ts:66: 22 lines repeated at scripts/peel-headings.ts:71-92`
- `copies: scripts/peel-band.ts:104: 8 lines repeated at scripts/peel-headings.ts:105-112`
- `copies: scripts/peel-band.ts:130: 16 lines repeated at scripts/peel-headings.ts:137-152`

### hygiene-small-smells

- `smells: src/english-helper/coverage.ts:121: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/find/walk.ts:68: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/game/gating.ts:49: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: src/game/gating.ts:51: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: src/interpret/translate-links.ts:374: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/parse/mark-context.ts:312: no-redundant-assignments: Review this redundant assignment: "next" already holds the assigned value along all execution paths.`
- `smells: src/parse/verbless.ts:94: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/parse/verbless.ts:99: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/english-helper-recall.ts:392: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/run-stats.ts:116: no-inverted-boolean-check: Use the opposite operator (<=) instead.`
- `smells: scripts/lib/token-report-parse.ts:448: no-commented-code: Remove this commented out code.`
- `smells: scripts/lib/token-report-parse.ts:449: no-commented-code: Remove this commented out code.`
- `smells: scripts/release.ts:89: no-redundant-assignments: Review this redundant assignment: "ahead" already holds the assigned value along all execution paths.`

### hygiene-untangle-interpret

- `smells: src/interpret/read.ts:1048: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 58 to the 50 allowed.`
- `smells: src/interpret/solve.ts:306: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 52 to the 50 allowed.`
- `smells: src/interpret/translate.ts:526: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 144 to the 50 allowed.`
- `smells: src/interpret/translate.ts:728: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 199 to the 50 allowed.`
- `smells: src/interpret/translate.ts:982: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 69 to the 50 allowed.`
- `smells: src/interpret/translate.ts:1314: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 58 to the 50 allowed.`

### hygiene-untangle-parse

- `smells: src/parse/construction-trace.ts:82: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 90 to the 50 allowed.`
- `smells: src/parse/morph-gloss-labels.ts:381: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 86 to the 50 allowed.`
- `smells: src/parse/morph-gloss-labels.ts:459: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 60 to the 50 allowed.`
- `smells: src/parse/morph-gloss.ts:468: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 63 to the 50 allowed.`
- `smells: src/parse/resolve.ts:596: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 75 to the 50 allowed.`
- `smells: src/parse/slot-match.ts:140: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 80 to the 50 allowed.`

## Left

- `soft-target`: 27
- `meta-size`: 5
- `meta-content`: 3
- `copies`: 5
- `test-cost`: 10
- `smells`: 46

Dropped `copies` findings, each pair answering to a different rule:

- `copies: scripts/lib/git-scenes/run-story-launch.ts:33: 19 lines repeated at scripts/lib/run-story-watch-fakes.ts:45-65`: the two `put` helpers seed different stores (every epic file at priority 1, against only `e.md` and the cloud parts kept), so they change apart.
- `copies: scripts/peel-band.ts:33: 10 lines repeated at scripts/peel-headings.ts:35-44`: each command's option spec carries its own help text, which differs; sharing it would change a command's output.
- `copies: src/interpret/inspect-notes.ts:217: 12 lines repeated at src/interpret/read.ts:1192-1203`: the two reading walks differ on quotes (one skips quote frames, the other visits quote terms), each for its own caller.

Not written, each group under the floor of 5 findings a story: the `other` group (4 possible bugs: `src/tts/numbers.ts:123` no-all-duplicated-branches, `scripts/lib/git-scenes/backlog-migrate.ts:244` and `:248` no-extra-arguments, `scripts/lib/git-scenes/cli-run-queue.ts:202` no-invariant-returns), `meta-size` (5, one of them, `queues.md` task `set-parallel`, cleared on `main` since), `meta-content` (3). Not written for the cap of 6 stories: `soft-target` and the rest of `smells`, `copies` and `test-cost`.
