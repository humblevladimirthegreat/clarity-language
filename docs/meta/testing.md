# Testing

Editors only. How tests are written so a full `npm test` stays fast: hooks and shards, lean tests and the test cost budget; the caches are in [test caches](test-caches.md).

| Task | Load it with `npm run -s procedure -- testing <task>` when you |
|------|------|
| `write-test` | write a test file, add a test, or speed up or trim a slow or redundant one |

## Test hooks
<!-- when: task=write-test; runs=test-times, lint:test-hooks -->

`npm test` runs each shard's test files in one process (`--test-isolation=none`), so a module, the sentence parser included, is loaded once per shard. In that mode the shard imports every file before its first test, and a hook registered at a file's top level belongs to the whole process: a top-level `beforeEach` or `afterEach` runs around every test of every file in the shard.

- **Register `beforeEach` and `afterEach` inside a `describe`.** When several `describe` blocks share the setup, name the functions at the top level and register them in each block.
- **The lint** (`npm run lint:test-hooks`, run by the build) fails on a top-level `beforeEach` or `afterEach` in a test file. A top-level `before` or `after` runs once and is allowed.
- **Warm a shared start in a top-level `before`.** A build a process pays once, on first use, would be charged to whichever test of the shard used it first. Each test file that uses one starts it in a top-level `before`, so it counts as the shard's setup: a file that solves registers `before(warmSolver)` (`src/interpret/solve-warm.ts`: the Clingo solver's start and the sentence parser), and `src/realize/meaning.test.ts` builds the doc examples' `corpus()` the same way.
- **Shard balance.** `npm test` packs the files into shards by the times in `scripts/lib/test-times.tsv`. After adding or speeding up a slow test file, run a full `npm test`, then `npm run test-times -- --write`. The file merges by union, and a stale row costs only balance.
- **Parser shards.** The packer (`planShards`, `scripts/lib/test-shards.ts`) puts the test files whose imports reach `src/parse/sentence-parser.ts` in the first shards only, so the shards after them never load the parser; the other files fill any shard. It reads import lines only (`scripts/lib/test-imports.ts`), and `import type` does not count. A file weighs its test-seconds plus its kind's load per file, the `@load` rows of `test-times.tsv`, which `--write` sets from the last full run's shards. `npm run test-times -- --parser=AREA` lists an area's files that reach the parser, each with its import chain. Import the module a test needs, not a barrel such as `src/parse/index.ts`.
- **Load seconds.** A shard's line gives its wall seconds and its seconds loading, until its first test; `npm run test-times -- --shards` prints them for each shard of the last full run, with its peak memory.
- **Heap kept per file.** `npm test -- --memory` is a full run that reads each shared shard's heap after a full collection, once its files are imported and each time a test of the next file starts (`scripts/lib/test-memory-preload.mjs`); `npm run test-times -- --memory` prints each shard's heap and the files that kept the most past their tests. Its collections slow the shards, so it records no times. Every shared shard runs under a heap cap (`TEST_HEAP_MB`, `scripts/test.mjs`), since uncapped its garbage grows toward V8's own limit. Where the memory guard's limit leaves no room for a whole build, on a machine of 16 GB, the build runs the shards three at a time (`testJobEnv`, `scripts/lib/build-jobs.ts`).
- **Shard groups.** A shard is one process, so a per-process cache (the helper data, the editor data, the doc example index and its cached parses, `src/parse/corpus-parse.ts`) is built once per shard that loads a file using it. Test files that share such a cache name a group on a line of their own after their imports, `// test-shard-group: NAME`, and the packer keeps a group's files in one shard. Group only files that pay for the same expensive build at load; a group is packed as one unit, so a large group costs balance.
- **A process of its own.** A test file that starts many short processes (`git`, a spawned script) names `// test-process: own` on a line of its own after its imports, and `npm test` runs it in a small process of its own (`planShards`, `scripts/lib/test-shards.ts`): a child forked from a shard, gigabytes once the parser is built, costs several times more.

## Ageben marks {#ageben-marks}
<!-- when: task=write-test; runs=lint:ageben-marks -->

A test says which of its text is Ageben, so that the [closed-form retie](procedures/retie-forms.md#tests) respells that text and no other. The marks are two functions of `src/ageben-marks.ts` that give their text back and do nothing else:

- **`ab("zazozon vowurol.")`** marks a string, a template or a pattern that is Ageben, a wrong form or an ending alone included.
- **A word beside a sign** no sentence has there (`ab(/^zazozon /)`, `ab("<blodozel>")`) moves too. An HTML tag and a foreign payload in the text stay.
- **`ab("marks a join -l as no blank", "-l")`** names the Ageben parts of a text that holds English, a gloss or a label. Each part moves wherever it stands as a word of its own.
- **A text with code spans** is read as a page is: its spans need no part, and the parts name what stands outside them.
- **`notAgeben("hal")`** marks a text that reads as Ageben and is none.
- **A key** that is an Ageben word is a computed one: `{ [ab("azozon")]: 1 }`.

`npm run lint:ageben-marks` names each text that reads as Ageben and has no mark, and each part that its text does not hold. With `--write` it adds the marks, and lists an *on* or *an* beside Ageben, which may be the hook or English. A mark keeps the type of its text as written, so a list or an object that holds other strings later states its type (`const own: readonly string[] = [ab("yel")]`). The tests of `src/forms/`, which hold both spellings, and a test with `// retie: skip` take no marks.

## Lean tests
<!-- when: task=write-test; runs=test, lint:test-children, lint:test-git, record-git -->

A test earns its place by catching a bug no other test catches. A redundant test is deleted, and a costly one is replaced by the cheapest test that catches the same bug.

- **Assert the value, once.** Assert the exact value, with one `deepEqual` on the whole result where it is small, rather than several `match` or `includes` calls on parts of it. A check that a value exists, is not `undefined` or `null`, has a type, a length or a key, or is truthy is deleted when a later assertion pins the value: that assertion fails on the same bug, and an `undefined` throws on its own.
- **No test that restates another.** Delete a test whose every failure another test also reports: the same branch on another input of the same shape, a wrapper's test that repeats its callee's, a property the type checker already proves, a constant compared with its own literal, or a table checked row by row where one test over the table does. Keep one test for each branch and each edge the code handles. Never merge cheap, independent tests into one to lower the count: one test checks several outcomes of one command only when they share a costly setup (a spawn, a server), and separate tests of one function with one assertion shape fold into one test over a table.
- **No test of code we did not write.** git, SQLite, npm, Node, Vite, Chevrotain and the browser do what their docs say. A test checks what our code asks of them and what it does with the answer, never that they keep their own promises (a push that fast-forwards, a transaction that rolls back, a bundle that builds).
- **Mock a known library with an existing package, never a hand-built fake.** `node:test`'s `mock` stands in for a clock, a timer or a timeout (its mocked timers), and for a spawned process or a module (its mocked methods and modules). The backlog store opens SQLite in `:memory:`. Add a mocking package only for a library these cannot stand in for. A module that locks or waits keeps one test with real processes.
- **A test replays recorded git, and never starts it.** A module runs git through a `GitRun` (`scripts/lib/git-run.ts`). Its scenes (`scripts/lib/git-scenes/<module>.ts`) each build a repo and call the module on it; `npm run record-git -- <module>` runs them on real git into `scripts/lib/git-answers/<module>.json`, and a test calls `replay(SCENES, name)` (`scripts/lib/git-replay.ts`). Record again after changing a module's git calls or a scene file, and after a git upgrade (`--all --check`, which `npm run release` runs). A test's scene files count as part of it for `npm run verify -- --changed` (`isSceneFile`, `scripts/lib/git-scene.ts`), so a change to a module a scene imports runs the test that replays it, and a replay that no longer matches names the `record-git` command. `mockGit` (`scripts/lib/git-mock.ts`) answers only a failure no scene can make git give, with a comment naming why. The build's lint (`npm run lint:test-git`) fails on a test file that starts git, itself or through a scene or test-only helper, unless a line after its imports says `// test-git: real: <why>`, as the seam's and the recorder's own tests and one spawning a git hook do.
- **One spawn a script.** A behaviour is tested through the exported function. A spawned script (`node`, `tsx`, `npm`) costs up to a second to load, so a script's own tests spawn it once, for its wiring: that it reads its arguments, runs, and exits with the function's code. `--help`, usage errors and exit codes on a bad flag are `defineCli`'s, which `src/define-cli.test.ts` covers.
- **A child process that cannot multiply.** A process a test starts never imports a test file: plain `node` runs the `node:test` tests it imports, so each child would start the test's children again, without end. A child is piped, not `detached`, unless a detached process is the subject. Only `heavy-lock.test.ts` and a script's one wiring spawn start a process that re-runs itself under `flock`; a lock's caller is tested in process, on `busyFlock` (`.runner/node_modules/story-runner/src/lib/heavy-lock-fake.ts`). The build's lint (`npm run lint:test-children`) fails on an import of a test file, on source built in a string that imports one, and on a test file that takes its own path (`import.meta.filename`, or `import.meta.url` outside `new URL(…)` and `dirname(…)`). A run whose processes multiply anyway is stopped whole by the memory guard (`.runner/node_modules/story-runner/src/lib/mem-guard.mjs`).
- **One pass over the corpus.** A test over every doc example, every lexicon row or every grammar row, or one that checks our code against a reference (Chevrotain's lookahead), is the language's safety net, and the costliest kind. Add one only when no test of a single example catches the bug, and add it to an existing pass over the same corpus rather than reading the corpus again.

## Full check cases
<!-- when: task=write-test; edits=scripts/lib/every-case.ts -->

A slow test file may run a few of its cases in `npm test` and leave the rest to [the full check](full-check.md). It may when all of these hold:

- its cases ask one thing of many inputs, each case is slow, and no cheaper test shows the same;
- the cases kept cover each kind of outcome, and any case that alone reaches a part of the code;
- a fault in a case left out is still cheap to fix when it is found days later, on a `main` that has moved on.

Make the file faster first ([lean tests](#lean-tests)).

- **In the test file,** take the cases to run from `casesToRun` (`scripts/lib/every-case.ts`), which is given every case and the kept ones by name, each with why it is kept. A new case is so left to the full check until someone names it, and a kept name that no case has fails the file.
- **In the full check,** add an entry to `CHECKS` that runs the file with `everyCase` ([adding a check](full-check.md#adding-a-check)). It sets `TEST_EVERY_CASE`, which makes `casesToRun` give every case.
- **By hand,** `TEST_EVERY_CASE=1 npm test -- FILE` runs every case, for a story that changes what the cases test. A run with it set neither reads nor saves the [result cache](test-caches.md#result-cache).
- **Its allow row** in `scripts/lib/test-cost-allow.tsv` goes once the file is within its budget, or says what the kept cases cover and which check runs the others.

## Test cost
<!-- when: task=write-test; runs=test -->

Every full build and verify waits for the slowest shard, so one slow test file slows them all.

- **Budget: half a second a test and 5 s a test file**, their seconds in a full `npm test` (`scripts/lib/test-times-reporter.mjs`; loading is not counted). A test or a file over it is made faster ([lean tests](#lean-tests)), or the file gets a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not (building the sentence parser, round-tripping every doc example).
- **No live state.** A test never reads this checkout's git history, `tmp/`, `~/.claude` or the network; it builds what it reads (a mocked `GitRun`, fixture files, an override such as `HOOK_FIRE_LOG`). Committed docs and data are fine when they are the subject. Live state is slow, and lets a test pass by luck.
- **The suite record** is the `@suite` row of `scripts/lib/test-times.tsv`, a full run's total test-seconds. `npm run test-times -- --write` only lowers it; a rise you mean takes `--raise-record`. Of two rows a merge leaves, the higher counts.
- **Processes.** A full `npm test` counts the processes each test file starts, its children's children included, through a preload (`scripts/lib/test-processes-preload.cjs` says how): each process the repo's own code asks for, whether a test or a helper it calls makes the spawn, counts against the test file. A process a tool starts for itself (tsx's esbuild service, npm's shell) comes and goes with that tool's caches, and does not count. `scripts/lib/test-processes.tsv` keeps each file's count run alone, and a file with no row may start none. A full run's count above the row is a finding of the check below, since a count, unlike a time, is the same on every run; a file's full-run count can only be lower, since a shard's files share a process, and a spawn a module makes once per process counts against the first file that needs it. `npm run test-processes -- FILE` prints a file's count alone and the file and line of each spawn; its `--write` sets the named files' rows, the way to record a rise you mean. `npm run test-times -- --write` only lowers a row, to its file's count alone. A test file that adds a process records it in the same change.
- **The check** (`scripts/lib/test-cost.ts`, whose header says what it finds) reads the last full `npm test` and never fails, since a busy machine can double a full run's times. A new file over its budget in a full run but within it alone is no finding: `npm run test-times -- --alone FILE` times it by itself and says which, before you tune it or add a row. By default its findings are [hygiene](hygiene-checks.md) findings: `npm run hygiene` reports them, and no build, verify or test prints them. `npm test -- --budgets` (`TEST_BUDGETS=1` for the build and verify) prints them as warnings after a passing full run, for work that is cutting the suite's time.
- **On a warning** with the flag set, a file or test your change added or slowed is fixed in the same change, and any other is left to hygiene. The recorded time of the file from `test-times.tsv` tells them apart: none, or one within the budget, most likely means your change.
- **Where the time goes:** `npm run test-times` reads the last full run's times, by area or by test.
