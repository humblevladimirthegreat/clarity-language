# Testing

Editors only. How tests are written so a full `npm test` stays fast: hooks and shards, lean tests, and the test cost budget.

| Task | Load it with `npm run -s procedure -- testing <task>` when you |
|------|------|
| `write-test` | write a test file, add a test, or speed up or trim a slow or redundant one |

## Test hooks
<!-- when: task=write-test; runs=test-times, lint:test-hooks -->

`npm test` runs each shard's test files in one process (`--test-isolation=none`), so the sentence parser is built once per shard. In that mode a hook registered at a file's top level belongs to the whole process: a top-level `beforeEach` or `afterEach` runs around every test of every file in the shard.

- **Register `beforeEach` and `afterEach` inside a `describe`.** When several `describe` blocks share the setup, name the functions at the top level and register them in each block.
- **The lint** (`scripts/lint-test-hooks.ts`, run by the build as `npm run lint:test-hooks`) fails on a top-level `beforeEach` or `afterEach` in a test file. A top-level `before` or `after` runs once and is allowed.
- **Shard balance.** `npm test` packs the files into shards by the times in `scripts/lib/test-times.tsv`. After adding or speeding up a slow test file, run a full `npm test`, then `npm run test-times -- --write`. The file merges by union, and a stale row costs only balance.
- **Shard groups.** A shard is one process, so a per-process cache (the helper data, the editor data, the doc example index) is built once per shard that loads a file using it. Test files that share such a cache name a group on a line of their own after their imports, `// test-shard-group: NAME`, and the packer keeps a group's files in one shard. Group only files that pay for the same expensive build at load; a group is packed as one unit, so a large group costs balance.
- **A process of its own.** A test file that starts many short processes (`git`, a spawned script) names `// test-process: own` on a line of its own after its imports, and `npm test` runs it in a small process of its own (`planShards`, `scripts/lib/test-shards.ts`): a child forked from a shard, gigabytes once the parser is built, costs several times more.

## Lean tests
<!-- when: task=write-test; runs=test -->

A test earns its place by catching a bug no other test catches. A redundant test is deleted, and a costly one is replaced by the cheapest test that catches the same bug.

- **Assert the value, once.** Assert the exact value, with one `deepEqual` on the whole result where it is small, rather than several `match` or `includes` calls on parts of it. A check that a value exists, is not `undefined` or `null`, has a type, a length or a key, or is truthy is deleted when a later assertion pins the value: that assertion fails on the same bug, and an `undefined` throws on its own.
- **No test that restates another.** Delete a test whose every failure another test also reports: the same branch on another input of the same shape, a wrapper's test that repeats its callee's, a property the type checker already proves, a constant compared with its own literal, or a table checked row by row where one test over the table does. Keep one test for each branch and each edge the code handles.
- **No test of code we did not write.** git, SQLite, npm, Node, Vite, Chevrotain and the browser do what their docs say. A test checks what our code asks of them and what it does with the answer, never that they keep their own promises (a push that fast-forwards, a transaction that rolls back, a bundle that builds).
- **Mock a known library with an existing package, never a hand-built fake.** `node:test`'s `mock` stands in for git through the `GitRun` seam (`scripts/lib/git-run.ts`), a mocked function answering each command; for a clock, a timer or a timeout (its mocked timers); and for a spawned process or a module (its mocked methods and modules). The backlog store opens SQLite in `:memory:`. Add a mocking package only for a library these cannot stand in for. A module that runs git keeps one test against a real `git init` repo, for its wiring, and a module that locks or waits keeps one test with real processes.
- **One spawn a script.** A behaviour is tested through the exported function. A spawned script (`node`, `tsx`, `npm`) costs up to a second to load, so a script's own tests spawn it once, for its wiring: that it reads its arguments, runs, and exits with the function's code. `--help`, usage errors and exit codes on a bad flag are `defineCli`'s, which `src/define-cli.test.ts` covers.
- **One pass over the corpus.** A test over every doc example, every lexicon row or every grammar row, or one that checks our code against a reference (Chevrotain's lookahead), is the language's safety net, and the costliest kind. Add one only when no test of a single example catches the bug, and add it to an existing pass over the same corpus rather than reading the corpus again.

## Test cost
<!-- when: task=write-test; runs=test -->

Every full build and verify waits for the slowest shard, so one slow test file slows them all.

- **Budget: half a second a test and 5 s a test file**, their seconds in a full `npm test` (`scripts/lib/test-times-reporter.mjs`; loading is not counted). A test or a file over it is made faster ([lean tests](#lean-tests)), or the file gets a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not (building the sentence parser, round-tripping every doc example).
- **No live state.** A test never reads this checkout's git history, `tmp/`, `~/.claude` or the network; it builds what it reads (a mocked `GitRun`, fixture files, an override such as `HOOK_FIRE_LOG`). Committed docs and data are fine when they are the subject. Live state is slow, and lets a test pass by luck.
- **The suite record** is the `@suite` row of `scripts/lib/test-times.tsv`, a full run's total test-seconds. `npm run test-times -- --write` only lowers it; a rise you mean takes `--raise-record`. Of two rows a merge leaves, the higher counts.
- **The check** (`scripts/lib/test-cost.ts`) runs after a passing full `npm test`, so in every full build and verify, and warns, never fails, since a busy machine can double a full run's times. It prints a line saying what to do when a file is over its budget with no row, then up to five of them, likely new ones first (all in `tmp/logs/test-cost.txt`); and any row with no reason, or whose file and slowest test now run well under their budgets. A likely new file is timed again alone. With `--budgets` (`TEST_BUDGETS=1` for the build and verify; [epic-only checks](procedures/planning.md#epic-only-checks)) it also warns on each test over its budget with no row for its file, and on a run more than 15% over the suite record. A run with warnings ends with a line saying it passed. `npm run verify` prints them under its PASS / FAIL line, or on a FAIL one line naming the list, so they never stand between the verdict and its keys.
- **On a warning**, a file or test your change added or slowed is fixed in the same change. Any other goes to `follow-ups.md` ([follow-ups](procedures/backlog.md#follow-ups)) unless an item there or an open story names it. The recorded time of the file from `test-times.tsv` tells them apart: none, or one within the budget, most likely means your change.
- **Where the time goes:** `npm run test-times -- --areas` prints each area's test files, tests and seconds in the last full run, and the seconds of its tests over the budget; `-- --tests` lists the slowest tests.
