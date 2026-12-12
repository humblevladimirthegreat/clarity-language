# Code layout

Editors only. How large hand-written source files stay small, and how to split one.

| Task | Load it with `npm run -s procedure -- code-layout <task>` when you |
|------|------|
| `split-file` | have a source file near or past the size ceiling, or split one |
| `split-grammar` | split a Chevrotain grammar class by rule family |
| `write-test` | write a test file, add a test, or speed up or trim a slow or redundant one |
| `write-script` | write a script or change the arguments it reads, or write one that prints a lot or runs git or npm |
| `add-browser-entry` | add a browser entry, or change what `src/parse` or `src/interpret` imports or how data reaches them |

## Limits
<!-- when: task=split-file; runs=lint:source-size -->

- **Soft target: about 800 lines** for hand-written source. Past it, a file marks its sections with `// ── Title ──` banners, so `outline` and `deps` see the seams.
- **Ceiling: 1500 lines** for hand-written `.ts` and `.mjs` under `src/` and `scripts/`, tests included. `src/generated/` is exempt. The ceiling is a warning, not a failure.
- **The lint** (`scripts/lint-source-size.ts`, run by the build as `npm run lint:source-size`) prints one `warning: ` line for each file over the ceiling and exits 0. There is no allowlist. The build prints the line, and `npm run verify` prints it under its PASS / FAIL line, so a subagent sees it.
- **Past the ceiling**, split the file at the next clean point ([splitting a file](#splitting-a-file)). Never squeeze code (joined lines, dropped blanks or banners) and never put code in an unrelated file to stay under: new code goes where it belongs (a new realizer or gloss-leaf family in a file of its own, [the realizer's code](realizer.md#code)), and the warning stays until the split.

## Unread results
<!-- when: task=write-script; runs=lint:unused-results -->

- **The lint** (`scripts/lint-unused-results.ts`, run by the build as `npm run lint:unused-results`) fails on a git or npm result thrown away unread anywhere under `scripts/`: an expression statement whose type is the git result of `scripts/lib/run-queue-procs.ts`, or the `Promise<boolean>` of a `Deps.npm` call, awaited or not.
- **A deliberate discard** is written `void deps.git(...)`, with a comment on the line above saying why. A `void` discard with no comment is a finding too.
- **The run-queue rules** in the same lint: a statement that drops the unawaited promise of a `QueueRun` method, `runPhases` or `merge` is a finding, and outside tests a call of `stop`, `halt`, `yieldSlot` or `blocked` is returned (`return tr.stop(...)`), since each ends the step.

## Fail loudly
<!-- when: edits=src/**, scripts/**, docs/grammar/.vitepress/lib/**; runs=lint:fallbacks -->

Code that meets a state it was not written for throws, naming the state, and never carries on with a placeholder: a fallback that hides a bug comes out as wrong output (a gloss, a generated table, a passing check) far from its cause.

- **Catch only what you expect.** Narrow by class or code and rethrow the rest. A parse rejection is a `WordParseError`, a `SentenceParseError` (with its `ConstructionError`) or an `UnknownWordError`: `tryParse`, `tryParseWord` and `unlessRejected` (`src/parse/try-parse.ts`; `tryParse` with the default tables in `src/parse/index.ts`) turn exactly those into `undefined`, and `isParseRejection` tests for them. A missing file is `code === "ENOENT"`. A bare `catch {}` around a call that can also fail through a bug is never right.
- **A lookup that must hit throws on a miss.** A key from a closed table or set, a CSV row, or a map built from the same data gets no `?? ""`, `?? []`, `?? 0` or placeholder (`"?"`, `"unknown"`, a raw form standing in for an English label). `rowOf(key)` (`src/interpret/classes.ts`) and `membersOf(set)` (`src/grammar/sets.generated.ts`) throw on a miss; `classOf` is for keys built from words, whose callers record `noRow`. Any other must-hit check is `invariant(cond, message)` (`src/assert.ts`). `??` is for a value whose type and meaning are optional, and for accumulators (`map.get(k) ?? []` before a push).
- **A switch over a union ends in `default: return assertNever(x)`** (`src/assert.ts`), never in a default value.
- **Required input is required.** A file, folder, column or field the code needs is read so that a miss throws, and a row with the wrong field count or a required pattern that does not match throws too: `readRequired(path)` and `listDirRequired(path)` (`src/fs-required.ts`); `parseCsv(content, file, { requireCols })` (`src/csv.ts`), which throws on a row whose field count differs from the header's; and `parseJsonl` / `readJsonl` (`scripts/lib/jsonl.ts`) for transcripts and run logs, which drop only a cut-off last line. `existsSync` and skip-on-error are for what may truly be absent: a cache, a lock, an optional report.
- **A check never passes on what it could not read.** A lint, a test helper or a `--check` that cannot read a file, row or anchor fails; a crash is never a verdict. A guard hook that crashes blocks the call: every hook under `scripts/hooks/` runs its body under `failClosed` (`scripts/hooks/fail-closed.mjs`).
- **An error is an error.** A state that means bad data or a bug throws or exits non-zero. `console.warn` is for what the run can still finish correctly without.
- **An intended fallback is marked** `// fallback: <reason>` on its line or the line above, and the reason says which case it is: optional data, user or model input that is reported, best-effort cleanup, a stale lock or a process already gone, or a page showing a user what it lacks.
- **The lint** (`scripts/lint-fallbacks.ts`, run by the build as `npm run lint:fallbacks`; test files left out) fails on a `catch` that neither throws, calls a `never` function nor exits non-zero; a hook's `process.exit(0)` in a `catch`; a `default` over a closed union that returns or assigns a value; a literal default (`?? ""`, `?? []`, `?? 0`, `|| ""`, a placeholder) on a lookup into a module-level literal table, or by a closed key into a named-key table whose entry is not optional; and a `// fallback:` marker with no reason. Old hits sit in `scripts/lint-fallbacks-baseline.json`, a count per file and rule: a count that rises fails, and one that falls fails until `npm run lint:fallbacks -- --write-baseline` lowers it (it never raises one).

## Script arguments
<!-- when: task=write-script; edits=src/define-cli.mjs,scripts/script-help.test.ts -->

Every script reads its arguments with `defineCli` from `src/define-cli.mjs`. One spec in code drives parsing, refusal and help, so a script's flags are written down once. The spec holds a `summary`, the `flags` (each with its `type` and `help`, and as needed its `value` name, `short`, `default`, `multiple`, `choices`, `check` or `path`), the positional `args`, and the `exits`, where a code with several cases lists each. A string flag may have a `bare` value, for when it is given without `=value` (`--program`), or a `more` test for each next word it also takes (`--seq a=1 b=2`), or it `gathers`: each word after it that no other flag takes, up to the next flag that gathers, is one of its values (`--render --write a.md`). A script with subcommands gives `commands`, one spec per command, one level deep; flags or args beside them read a line that names no command. `parse` returns the `flags`, the `args`, and `given`, every flag in command-line order. The helper is plain JavaScript, so `.ts` scripts, `.mjs` scripts and the bundled `src/<name>/cli.ts` CLIs all import it; `src/define-cli.d.mts` types what `parse` returns from the spec. It loads Node's builtins only when a function of it runs, so the agent bundle (`src/agent/ageben.ts`), which a browser may import, can use it; no [browser entry](#browser-entries) calls it.

- **Help.** `--help` or `-h` prints the summary, each argument and flag with its help, and the exit codes, then exits 0 before the script's next line runs: no work, no file written. `--help=json` prints the spec as JSON, for tools that read it. A parent's help lists its commands with their summaries, and `<command> --help` prints that command's own help.
- **Refusal.** An unknown flag or command, a missing value or argument, an extra argument, or a value that its `choices` or `check` rejects is refused in one line on stderr that names it and what it wanted, with exit 2. A `check` returns `true`, or `false`, or a string naming what it wanted. A refusal found after parsing, such as two flags that do not combine, goes through `cli.refuse(message)`. `cli.read` throws each refusal as a `CliRefusal` instead, for a caller that reads lines of its own, such as a batch file.
- **Bundled CLIs.** A CLI that `scripts/lib/run-bundled.mjs` runs keeps its spec in `src/<name>/cli-args.ts`, exported as `cli`, importing only `src/define-cli.mjs` and leaf modules by their `.ts` name. On `--help` or `-h` the launcher loads that file with Node's type stripping and prints its help, never checking or building the bundle.
- **Paths.** A flag or argument marked `path` resolves against `INIT_CWD`, the folder npm was run from, or else the working directory.
- **The header comment** says what the script is for and nothing about its flags, which the spec and `--help` hold.
- **The help test** (`scripts/script-help.test.ts`) fails on a `package.json` script whose entry does not call `defineCli`, but for the five that run third-party tools or test files (`NOT_REPO_CLIS`). It runs each script once with `--help`, side by side, and fails on an exit other than 0, a run over its time limit (set to catch a hang, not a slow start), or a file written under the repo, which `scripts/lib/no-write-guard.mjs` refuses and logs outside the repo. That shows nothing the script loads does work before `defineCli` reads the line. What the help says, `--help=json` and `<command> --help` are the helper's alone, so `src/define-cli.test.ts` covers them once, in process.

## Script output
<!-- when: task=write-script -->

A script that can print a lot prints a summary on stdout and writes the full output to a file under `tmp/logs/`, named in the summary. It builds that path with `tmpPath()` from `src/tmp-paths.ts`, and caps long lines with `clip()` from `scripts/lib/build-output.ts`.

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

## Browser entries
<!-- when: task=add-browser-entry; edits=src/*/browser.ts -->

The docs site bundles some `src/` files for the browser: each alias in `docs/grammar/.vitepress/config.ts` that points into `src/` (`@parse-browser` for `src/parse/browser.ts`, `@interpret-browser` for `src/interpret/browser.ts`, and the others). Nothing such an entry reaches may import a Node API: no `node:*` module, and not `src/repo-paths.ts` or a `load*()` helper that reads a file through it, such as `loadClosedWords()` or `loadDefaultTables()`.

- **Data** reaches the parser and the reader as arguments: `ClassifyTables` (the site builds them with `createClassifyTables` from CSV text) and `ReadOptions.tables`, or as a module that `src/generated/` holds, written by a tool. A brief that moves data into `src/parse` or `src/interpret` says which of these carries it.
- **The check:** `src/browser-entries.test.ts` bundles every entry with esbuild for the browser and fails on any import the browser cannot load, naming the file that makes it. `npm run verify -- --changed` runs it on any `src/` code change.

## Splitting a file
<!-- when: task=split-file; runs=deps, move-decl -->

1. **Measure.** `npm run -s outline -- FILE` lists the declarations, each with the first sentence of its doc comment, and `npm run -s outline -- DIR --exports` prints a code map of header and doc comments. The map is only as good as the comments: a file's header says what the file is for, and an export's doc comment opens with one sentence on what it returns or does. `npm run -s outline -- DIR --exports --undocumented` lists only the gaps: each file with no header and each export with no doc comment. `npm run -s deps -- FILE` prints the edges between the file's groups, which default to its banners.
2. **Check the mapping.** `npm run -s deps -- --split FILE "new-a.ts:a-b,c-d;new-b.ts:e-f"` prints the import graph the split would give. Cycles among function-only code are allowed. A **load-time read** is a top-level initializer (a `const`, a static field, a top-level call) that reads an imported binding while the module loads; across a cycle it is not allowed, so move the const with what it reads. A type-only import never makes a cycle.
3. **Move bodies by a tool**, never by retyping. `npm run -s move-decl` moves top-level declarations, each with the comment lines directly above it, and writes the imports in every file it touches; it refuses, writing nothing, a move it cannot make safely, and runs the step 5 comparison itself. A banner stays in the old file: move it by hand with the code under it. A new file gets a leading doc comment (one or two lines on what it holds). Methods of a class move as functions ([methods to functions](#methods-to-functions)).
   **Fallback**, for what the tool refuses: a script under `tmp/scratch/` that copies line ranges and asserts that each range starts and ends where expected; then fix imports from the `tsc` errors. Never edit a moved body, except for the [methods-to-functions](#methods-to-functions) change. Keep each new file's leading doc comment and keep banners with the code under them.
4. **Apply the renames rule.** A file that keeps its public path keeps its name, and new files are new. A split that moves most of a file's content to a new name is the exception: commit the `git mv` alone with importers repointed, then make the new file at the old path and repoint importers back, so history follows the class. Never re-export a moved name from its old file; repoint the importers.
5. **Check the move.** `npm run -s deps -- --check-move REV:FILE NEWFILES…` compares the old file at REV with the union of the new files, ignoring imports, blank lines and indentation; a pure move prints nothing. The one blind spot is whitespace inside a multi-line template literal, where indentation is content; check such a literal by eye if a move reindents it.
6. **Verify.** Run `npm run verify`; the file's size warning is gone. For parser files also run `npm run grammar-check`.

### Methods to functions

A class that grows past the ceiling can hand methods to plain functions in a new file, by `move-decl`'s `--method`. Each method becomes a function that takes the instance as its first parameter in place of `this`, and the new file imports the class as a type only, so there is no runtime cycle. Only the signature, call-site and `this` lines change.

### Chevrotain rule families
<!-- when: task=split-grammar -->

A Chevrotain grammar class splits by rule family: each family is a definer function in its own file under `src/parse/grammar/`, called from the constructor of `src/parse/sentence-grammar.ts` before `performSelfAnalysis()`. The DSL methods (`RULE`, `SUBRULE`, …) are `protected` in `CstParser`, so the handle `dsl` returns `this` cast once to `GrammarParser`, the class's public members plus each DSL method the rules use; a DSL method no rule uses yet is added to that type before a rule can use it.

**Check:** save the parser instance's `getSerializedGastProductions()` as JSON before the move and after it; the two files must be byte-identical. That proves the rules, their names and their order are unchanged, so no syntax tree can change.
