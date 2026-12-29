# Code layout

Editors only. How large hand-written source files stay small, and how to split one.

| Task | Load it with `npm run -s procedure -- code-layout <task>` when you |
|------|------|
| `split-file` | have a source file near or past the size ceiling, or split one |
| `split-grammar` | split a Chevrotain grammar class by rule family |
| `write-script` | write a script or change the arguments it reads, or write one that prints a lot or runs git or npm |
| `add-browser-entry` | add a browser entry, or change what `src/parse` or `src/interpret` imports or how data reaches them |

## Limits
<!-- when: task=split-file -->

- **Soft target: about 800 lines** for hand-written source. Past it, a file marks its sections with `// ── Title ──` banners, so `outline` and `deps` see the seams.
- **Ceiling: 1500 lines** for hand-written `.ts` and `.mjs` under `src/` and `scripts/`, tests included. Generated files (`src/generated/`, `*.generated.ts`) are exempt.
- **The check** is `npm run hygiene` (`source-size` and `soft-target`), which nothing runs on its own and which fails nothing ([hygiene checks](hygiene-checks.md)). There is no allowlist.
- **Past the ceiling**, a story of the hygiene epic splits the file at the next clean point ([splitting a file](#splitting-a-file)); a session working on something else leaves it. Never squeeze code (joined lines, dropped blanks or banners) and never put code in an unrelated file to stay under: new code goes where it belongs (a new realizer or gloss-leaf family in a file of its own, [the realizer's code](realizer.md#code)), and the finding stays until the split.

## Unread results
<!-- when: task=write-script; runs=lint:unused-results -->

- **The lint** (`scripts/lint-unused-results.ts`, run by the build as `npm run lint:unused-results`) fails on a git or npm result thrown away unread anywhere under `scripts/`: an expression statement whose type is the git result of `.runner/node_modules/story-runner/src/lib/run-queue-procs.ts`, or the `Promise<boolean>` of a `Deps.npm` call, awaited or not.
- **A deliberate discard** is written `void deps.git(...)`, with a comment on the line above saying why. A `void` discard with no comment is a finding too.
- **A dropped promise** under `scripts/` or `src/` is a finding of the same lint: a statement whose value is a promise that is not awaited, not assigned, and not handled by `.catch(handler)` or `.then(onFulfilled, onRejected)`. A deliberate discard is written `void promise`, with no comment needed; node's test runner calls (`it`, `describe`) pass.
- **The run-queue rule** in the same lint: outside tests a call of `stop`, `halt`, `giveUpSlot` or `blocked` is returned (`return stop(tr, ...)`), since each ends the step.

## Fail loudly
<!-- when: edits=src/**, scripts/**, .runner/node_modules/story-runner/src/**, docs/grammar/.vitepress/lib/**; runs=lint:fallbacks -->

Code that meets a state it was not written for throws, naming the state, and never carries on with a placeholder: a fallback that hides a bug comes out as wrong output (a gloss, a generated table, a passing check) far from its cause.

- **Catch only what you expect.** Narrow by class or code and rethrow the rest. A parse rejection is a `WordParseError`, a `SentenceParseError` (with its `ConstructionError`) or an `UnknownWordError`: `tryParse`, `tryParseWord` and `unlessRejected` (`src/parse/try-parse.ts`; `tryParse` with the default tables in `src/parse/index.ts`) turn exactly those into `undefined`, and `isParseRejection` tests for them. A missing file is `code === "ENOENT"`. A bare `catch {}` around a call that can also fail through a bug is never right.
- **A lookup that must hit throws on a miss.** A key from a closed table or set, a CSV row, or a map built from the same data gets no `?? ""`, `?? []`, `?? 0` or placeholder (`"?"`, `"unknown"`, a raw form standing in for an English label). `rowOf(key)` (`src/interpret/classes.ts`) and `membersOf(set)` (`src/grammar/sets.generated.ts`) throw on a miss; `classOf` is for keys built from words, whose callers record `noRow`. Any other must-hit check is `invariant(cond, message)` (`src/assert.ts`). `??` is for a value whose type and meaning are optional, and for accumulators (`map.get(k) ?? []` before a push).
- **A switch over a union ends in `default: return assertNever(x)`** (`src/assert.ts`), never in a default value.
- **Required input is required.** A file, folder, column or field the code needs is read so that a miss throws, and a row with the wrong field count or a required pattern that does not match throws too: `readRequired(path)` and `listDirRequired(path)` (`src/fs-required.ts`); `parseCsv(content, file, { requireCols })` (`src/csv.ts`), which throws on a row whose field count differs from the header's; and `parseJsonl` / `readJsonl` (`scripts/lib/jsonl.ts`) for transcripts and run logs, which drop only what a crash cut off: a cut-off record, and its NUL bytes. `existsSync` and skip-on-error are for what may truly be absent: a cache, a lock, an optional report.
- **A check never passes on what it could not read.** A lint, a test helper or a `--check` that cannot read a file, row or anchor fails; a crash is never a verdict. A guard hook that crashes blocks the call: every hook (`.runner/node_modules/story-runner/src/hooks/`, and this project's own in `scripts/hooks/`) runs its body under `failClosed` (`.runner/node_modules/story-runner/src/hooks/fail-closed.mjs`), and [the launcher](#hook-launcher) blocks for a hook that cannot load.
- **What may skip a check runs it when in doubt.** A cache, a scope or a reuse that meets a state it does not know runs the check, never takes the state as unchanged. It has a test that compares what it reads with the real thing, one case for each kind of change, on recorded output and never on lines typed by hand: `scripts/lib/test-cache.test.ts` holds the tree the caches read against the files on disk.
- **An error is an error.** A state that means bad data or a bug throws or exits non-zero. `console.warn` is for what the run can still finish correctly without.
- **An intended fallback is marked** `// fallback: <reason>` on its line or the line above (for a `catch`, its line is the `catch` keyword's, so a marker on the block's first line does not count), and the reason says which case it is: optional data, user or model input that is reported, best-effort cleanup, a stale lock or a process already gone, or a page showing a user what it lacks.
- **The lint** (`scripts/lint-fallbacks.ts`, run by the build as `npm run lint:fallbacks`; test files left out) fails on a `catch` that neither throws, calls a `never` function nor exits non-zero; a hook's `process.exit(0)` in a `catch`; a `default` over a closed union that returns or assigns a value; a literal default (`?? ""`, `?? []`, `?? 0`, `|| ""`, a placeholder) on a lookup into a module-level literal table, or by a closed key into a named-key table whose entry is not optional; and a `// fallback:` marker with no reason. Any finding fails it, so a new fallback is fixed or marked before it lands.

## Workarounds
<!-- when: edits=src/**, scripts/**, .runner/node_modules/story-runner/src/**, docs/grammar/.vitepress/lib/**; runs=lint:workarounds -->

Code shaped around what a function of ours does to its caller (it trims, drops, reorders, or gives a default) is a finding about that function, even when its comment says it does so. A comment beside the workaround reaches nobody who calls the function next.

- **Fix the function, or log it, before you commit.** Fix it when it needs no decision and lies in a file you may change. Otherwise add an item to `docs/backlog/follow-ups.md` that names it as `<file>#<name>` ([follow-ups](../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups)), urgent only by the test there.
- **Mark the workaround** `// works around: <file>#<name>: <what it does>`, the file from the repo's root. The fix takes out the marker and the workaround.
- **The lint** (`scripts/lint-workarounds.ts`, run by the build as `npm run lint:workarounds`) fails on a marker of another shape, one whose file declares no such name, one no file under `docs/backlog/` names, and on a second marker for the same function: the second time, change the function. It sees only what is marked.
- **Code that is not ours** (Node, git, a package) takes no marker. Put what it needs in one function every caller uses, as `scripts/lib/git-status.ts` reads git's status, and give the command [one reader](#one-reader).

## One reader for a command
<a id="one-reader"></a>
<!-- when: edits=scripts/lib/command-readers.ts,scripts/lint-command-readers.ts; runs=lint:command-readers -->

Two pieces of code that each take one command's output apart come to disagree, and one of them is then wrong. So a command with an owner is run only in the module that owns it, and every other file calls that module's functions. `COMMAND_OWNERS` in `scripts/lib/command-readers.ts` lists the owners.

- **The lint** (`npm run lint:command-readers`, run by the build in `lint typed`) fails on any other file that runs an owned command, whether or not it takes the output apart, and on a row whose module no longer runs its command. It has no exception: a caller that needs something else gets a function in the owning module. It leaves out test files and what only they import.
- **Giving a command an owner.** Move every run of it into one module, with a function for each thing the callers ask. First run the old readers on the same recorded output and settle each case where they disagree. Then add the command's row: its name as `npm run lint:command-readers -- --list` prints it, the module, and the functions to call. A row covers the command with more flags too.
- **What it cannot see.** `--list` prints every place that runs a command, among them those whose command it cannot name, since a variable holds it. A command run there passes the lint.

## The runner's edge
<a id="runner-edge"></a>

The queue runner is in `runner/` (its code in `src/`, its pages in `docs/`, its agents in `agents/`), which is to be copied to a repository of its own, so nothing in it leans on this project's code, and this project uses it only by what it exports.

- **From inside,** a file of `runner/` imports files of `runner/` and the packages that `.runner/node_modules/story-runner/package.json` names. It finds the project it runs for with `checkoutRoot()` (`.runner/node_modules/story-runner/src/lib/checkout-root.ts`), never by counting folders up, and what it must know about that project is a [setting](../../.runner/node_modules/story-runner/docs/project-settings.md). A small helper that both sides need is in each as a copy of its own.
- **From outside,** a script runs the runner's command (`npm run backlog`) or imports a module of `.runner/node_modules/story-runner/src/exports/`, by a relative path, since a worktree's `node_modules` is the main checkout's. Each name exported there has a sentence on what it promises. A script that has nothing to do with the runner imports none.
- **Names.** No file of `runner/`, a test or a sample included, names this project, its grammar or its engines, and none but a test, a scene or the sample project names a file or folder outside `runner/`, except where every project has one: `.claude/`, `.runner/`, and the default folders of the settings. A recorded run keeps the names of its stories.
- **The lint** (`scripts/lint-runner-edge.ts`, run by the build) fails on an import across the edge that is none of these, on an export with no sentence, and on a name (`scripts/lib/runner-names.ts`).
- **The runner's tests** pass on this project's settings, in `npm test`, and in a project that is not this one: `npm --prefix runner test` copies `.runner/node_modules/story-runner/sample/`, a small project, to a temporary folder with the runner in it and runs them there. So a test reads no file or setting that only this project has: it makes the files it needs, and takes an area, a hub or a path that both projects name. The [full check](full-check.md#checks) runs them so (`runner-alone`). The projects in `.runner/node_modules/story-runner/samples/` are another thing: each is the whole of a small project in another language, and a test (`.runner/node_modules/story-runner/src/sample-*.test.ts`) installs the runner in it and runs its stories from start to merge. What the agent does there is a shell script for each step, in the sample's `agent/`, which `.runner/node_modules/story-runner/samples/claude.mjs` runs in the agent's place. The machine needs `python3` for one of them.

## The hooks' launcher
<a id="hook-launcher"></a>
<!-- when: edits=.runner/node_modules/story-runner/src/hooks/**, scripts/hooks/**, .claude/settings.json -->

`.claude/settings.json`, where [`npm run setup`](agents-md.md) writes the runner's hooks, starts every hook, on every event, as `launch.mjs NAME` (`.runner/node_modules/story-runner/src/hooks/launch.mjs`), a hook of this project's own by its path, and a test fails on one wired another way. The launcher imports nothing but Node's own modules. When the hook cannot load (a merge marker, a syntax error, a missing import), it blocks as a crash does and names the file at fault. Until that file loads, `Read`, `Edit` and `Write` pass on it and on any file under `.runner/node_modules/story-runner/src/hooks/`, so the session that meets the break can repair it.

A Bash call starts one hook, `.runner/node_modules/story-runner/src/hooks/bash.mjs`, which asks each rule in its `RULES` and joins the answers (`.runner/node_modules/story-runner/src/hooks/rules.mjs`, whose header says what a rule answers). A new rule about Bash is a file with its own test and a row in `RULES`, or, when it is about this project and not the runner, an entry of `hooks.bash` in `.runner/project.json`, never a second hook wired on `Bash`. Every Bash call waits for whatever these files import, so a rule loads a library only some commands need when a command needs it.

## One reader for shell text
<a id="shell-reader"></a>
<!-- when: edits=.runner/node_modules/story-runner/src/hooks/**, scripts/hooks/** -->

A hook that judges a Bash call asks `.runner/node_modules/story-runner/src/hooks/shell-read.mjs` for the call's commands and applies its own rule to them. A hook that refuses a command it cannot read asks `readCommand`, whose reading holds the error; one that lets it through asks `commandsIn`, which then gives no commands. No hook splits the text. A regex over the whole text reads quoted text and a heredoc's body as commands, so a hook has one only where its rule means that text too (a URL, the code of an inline script), and says so beside it.

A shell case the reader gets wrong is fixed there, once for every hook, with a line in the table of `shell-read.test.ts`. The header of `shell-read.mjs` says what a reading holds.

The reader parses with the package `unbash`. While that is not installed, the hooks block each Bash call but a lone command that installs it: the project's setup (`node scripts/npm-ci.mjs`) or `npm ci`.

## Script arguments
<!-- when: task=write-script; edits=src/define-cli.mjs,scripts/lib/cli-entry-lint.ts -->

Every script reads its arguments with `defineCli` from `src/define-cli.mjs`. One spec drives parsing, refusal and help; `src/define-cli.d.mts` documents its fields. The helper is plain JavaScript, so every script and bundled CLI imports it, and it loads Node's builtins only when a function of it runs, so the agent bundle may import it; no browser entry calls it.

- **Help.** `--help` or `-h` prints the help and exits 0 before any work. `<command> --help` prints a command's own help.
- **Refusal.** A bad flag, command, argument or value is refused in one line on stderr that names it and what it wanted, with exit 2. A refusal found after parsing, such as two flags that do not combine, goes through `cli.refuse(message)`; `cli.refuse(message, io, command)` prefixes the subcommand, as `reading ask: …`.
- **Output.** After the parse, all that a script prints reaches its reader, even through a pipe and right before a `process.exit`.
- **Bundled CLIs.** A CLI that `scripts/lib/run-bundled.mjs` runs keeps its spec in `src/<name>/cli-args.ts`, exported as `cli`, importing only `src/define-cli.mjs` and leaf modules by their `.ts` name, so its help never builds the bundle.
- **Paths.** A flag or argument marked `path` resolves against `INIT_CWD`, the folder npm was run from, or else the working directory.
- **The header comment** says what the script is for, not its flags, which the spec holds.
- **The CLI entry lint** (`npm run lint:cli-entries`, `scripts/lib/cli-entry-lint.ts`) fails on a `package.json` script whose entry does not call `defineCli`, but for the few that run third-party tools or test files, and on one whose entry does work before its `defineCli` parse: move such work after the parse. An entry may keep its spec in a module it imports by name, which exports `cli = defineCli(…)`; the lint reads that module whole, as it reads a bundled `cli-args.ts`, and the entry up to its parse of `cli`. A module's top level holds declarations, not work. No test but the helper's own checks help, refusals and their exit codes, though a CLI's test may assert the lines its `cli.refuse` calls print ([lean tests](testing.md#lean-tests)).

## Script output
<!-- when: task=write-script -->

A script that can print a lot prints a summary on stdout and writes the full output to a file under `tmp/logs/`, named in the summary. It builds that path with `tmpPath()` from `src/tmp-paths.ts`, and caps long lines with `clip()` from `scripts/lib/build-output.ts`.

## Browser entries
<!-- when: task=add-browser-entry; edits=src/*/browser.ts -->

The docs site bundles some `src/` files for the browser: each alias in `docs/grammar/.vitepress/config.ts` that points into `src/` (`@parse-browser` for `src/parse/browser.ts`, `@interpret-browser` for `src/interpret/browser.ts`, and the others). Nothing such an entry reaches may import a Node API: no `node:*` module, and not `src/repo-paths.ts` or a `load*()` helper that reads a file through it, such as `loadClosedWords()` or `loadDefaultTables()`.

- **Data** reaches the parser and the reader as arguments: `ClassifyTables` (the site builds them with `createClassifyTables` from CSV text) and `ReadOptions.tables`, or as a module that `src/generated/` holds, written by a tool. A brief that moves data into `src/parse` or `src/interpret` says which of these carries it.
- **The check:** `src/browser-entries.test.ts` bundles every entry with esbuild for the browser and fails on any import the browser cannot load, naming the file that makes it, and on any module its `NOT_IN_BROWSER` lists (`src/forms/word-grammar.ts`, which runs `peggy` in memory and is for tools and tests only, and the [MCP adapter](generic-ui-adapters.md#mcp), which is for Node only). `npm run verify -- --changed` runs it on any `src/` code change.

## Splitting a file
<!-- when: task=split-file; runs=deps, move-decl -->

1. **Measure.** `npm run -s outline -- FILE` lists the declarations, and `npm run -s outline -- DIR --exports` prints a code map of header and doc comments. For the map, a file's header says what the file is for, and an export's doc comment opens with one sentence on what it returns or does. `npm run -s deps -- FILE` prints the edges between the file's groups, which default to its banners.
2. **Check the mapping.** `npm run -s deps -- --split FILE "new-a.ts:a-b,c-d;new-b.ts:e-f"` prints the import graph the split would give. Cycles among function-only code are allowed. A **load-time read** is a top-level initializer (a `const`, a static field, a top-level call) that reads an imported binding while the module loads; across a cycle it is not allowed, so move the const with what it reads. A type-only import never makes a cycle.

   **The load-order lint** (`npm run lint:load-order`, run by the build in `lint typed`; `scripts/lib/load-order.ts`) checks the same rule over the whole import graph of `src/` and `scripts/`: each read a load-time initializer makes, or a function it calls makes, of a binding another member of its value-import cycle declares. It has no allow list, since a full `npm test` loads a shard's files in the shard packer's order, so a read that is safe in one order throws when its test file runs alone. A script's entry guard (`if (import.meta.url === …) main()`) is not load-time code: an entry runs after every module of its cycles. Move the read's declaration with `npm run move-decl`.
3. **Move bodies by a tool**, never by retyping. `npm run -s move-decl` moves top-level declarations, each with the comment lines directly above it, and writes the imports in every file it touches; it refuses, writing nothing, a move it cannot make safely, and runs the step 5 comparison itself. A banner stays in the old file: move it by hand with the code under it. A new file gets a leading doc comment (one or two lines on what it holds).
   **Fallback**, for what the tool refuses: a script under `tmp/scratch/` that copies line ranges and asserts that each range starts and ends where expected; then fix imports from the `tsc` errors. Never edit a moved body, except for the [methods-to-functions](#methods-to-functions) change.
4. **Apply the renames rule.** A file that keeps its public path keeps its name, and new files are new. A split that moves most of a file's content to a new name is the exception: commit the `git mv` alone with importers repointed, then make the new file at the old path and repoint importers back, so history follows the class. Never re-export a moved name from its old file; repoint the importers.
5. **Check the move.** `npm run -s deps -- --check-move REV:FILE NEWFILES…` compares the old file at REV with the union of the new files, ignoring imports, blank lines and indentation. Its one blind spot is whitespace inside a multi-line template literal: check such a literal by eye if a move reindents it.
6. **Verify.** `npm run verify`, plus `npm run grammar-check` for parser files.

### Methods to functions

A class that grows past the ceiling can hand methods to plain functions in a new file, by `move-decl`'s `--method`. Each method becomes a function that takes the instance as its first parameter in place of `this`, and the new file imports the class as a type only, so there is no runtime cycle. Only the signature, call-site and `this` lines change.

### Chevrotain rule families
<!-- when: task=split-grammar -->

A Chevrotain grammar class splits by rule family: each family is a definer function in its own file under `src/parse/grammar/`, called from the constructor of `src/parse/sentence-grammar.ts` before `performSelfAnalysis()`. The DSL methods (`RULE`, `SUBRULE`, …) are `protected` in `CstParser`, so the handle `dsl` returns `this` cast once to `GrammarParser`, the class's public members plus each DSL method the rules use; a DSL method no rule uses yet is added to that type before a rule can use it.

**Check:** save the parser instance's `getSerializedGastProductions()` as JSON before the move and after it; the two files must be byte-identical. That proves the rules, their names and their order are unchanged, so no syntax tree can change.
