# Code layout

Editors only. How large hand-written source files stay small, and how to split one.

| Task | Load it with `npm run -s procedure -- code-layout <task>` when you |
|------|------|
| `split-file` | have a source file near or past the size ceiling, or split one |
| `split-grammar` | split a Chevrotain grammar class by rule family |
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
- **Required input is required.** A file, folder, column or field the code needs is read so that a miss throws, and a row with the wrong field count or a required pattern that does not match throws too: `readRequired(path)` and `listDirRequired(path)` (`src/fs-required.ts`); `parseCsv(content, file, { requireCols })` (`src/csv.ts`), which throws on a row whose field count differs from the header's; and `parseJsonl` / `readJsonl` (`scripts/lib/jsonl.ts`) for transcripts and run logs, which drop only what a crash cut off: a cut-off record, and its NUL bytes. `existsSync` and skip-on-error are for what may truly be absent: a cache, a lock, an optional report.
- **A check never passes on what it could not read.** A lint, a test helper or a `--check` that cannot read a file, row or anchor fails; a crash is never a verdict. A guard hook that crashes blocks the call: every hook under `scripts/hooks/` runs its body under `failClosed` (`scripts/hooks/fail-closed.mjs`).
- **An error is an error.** A state that means bad data or a bug throws or exits non-zero. `console.warn` is for what the run can still finish correctly without.
- **An intended fallback is marked** `// fallback: <reason>` on its line or the line above, and the reason says which case it is: optional data, user or model input that is reported, best-effort cleanup, a stale lock or a process already gone, or a page showing a user what it lacks.
- **The lint** (`scripts/lint-fallbacks.ts`, run by the build as `npm run lint:fallbacks`; test files left out) fails on a `catch` that neither throws, calls a `never` function nor exits non-zero; a hook's `process.exit(0)` in a `catch`; a `default` over a closed union that returns or assigns a value; a literal default (`?? ""`, `?? []`, `?? 0`, `|| ""`, a placeholder) on a lookup into a module-level literal table, or by a closed key into a named-key table whose entry is not optional; and a `// fallback:` marker with no reason. Any finding fails it, so a new fallback is fixed or marked before it lands.

## Script arguments
<!-- when: task=write-script; edits=src/define-cli.mjs,scripts/lib/cli-entry-lint.ts -->

Every script reads its arguments with `defineCli` from `src/define-cli.mjs`. One spec in code drives parsing, refusal and help, so a script's flags are written down once. The spec holds a `summary`, the `flags` (each with its `type` and `help`, and as needed its `value` name, `short`, `default`, `multiple`, `choices`, `check` or `path`), the positional `args`, and the `exits`, where a code with several cases lists each. A string flag may have a `bare` value, for when it is given without `=value` (`--program`), or a `more` test for each next word it also takes (`--seq a=1 b=2`), or it `gathers`: each word after it that no other flag takes, up to the next flag that gathers, is one of its values (`--render --write a.md`). A script with subcommands gives `commands`, one spec per command, one level deep; flags or args beside them read a line that names no command. `parse` returns the `flags`, the `args`, and `given`, every flag in command-line order. The helper is plain JavaScript, so `.ts` scripts, `.mjs` scripts and the bundled `src/<name>/cli.ts` CLIs all import it; `src/define-cli.d.mts` types what `parse` returns from the spec. It loads Node's builtins only when a function of it runs, so the agent bundle (`src/agent/ageben.ts`), which a browser may import, can use it; no [browser entry](#browser-entries) calls it.

- **Help.** `--help` or `-h` prints the summary, each argument and flag with its help, and the exit codes, then exits 0 before the script's next line runs: no work, no file written. `--help=json` prints the spec as JSON, for tools that read it. A parent's help lists its commands with their summaries, and `<command> --help` prints that command's own help.
- **Refusal.** An unknown flag or command, a missing value or argument, an extra argument, or a value that its `choices` or `check` rejects is refused in one line on stderr that names it and what it wanted, with exit 2. A `check` returns `true`, or `false`, or a string naming what it wanted. A refusal found after parsing, such as two flags that do not combine, goes through `cli.refuse(message)`. `cli.read` throws each refusal as a `CliRefusal` instead, for a caller that reads lines of its own, such as a batch file.
- **Bundled CLIs.** A CLI that `scripts/lib/run-bundled.mjs` runs keeps its spec in `src/<name>/cli-args.ts`, exported as `cli`, importing only `src/define-cli.mjs` and leaf modules by their `.ts` name. On `--help` or `-h` the launcher loads that file with Node's type stripping and prints its help, never checking or building the bundle.
- **Paths.** A flag or argument marked `path` resolves against `INIT_CWD`, the folder npm was run from, or else the working directory.
- **The header comment** says what the script is for and nothing about its flags, which the spec and `--help` hold.
- **The CLI entry lint** (`scripts/lint-cli-entries.ts`, run by the build as `npm run lint:cli-entries`; the rule is `scripts/lib/cli-entry-lint.ts`) fails on a `package.json` script whose entry does not call `defineCli`, but for the five that run third-party tools or test files (`NOT_REPO_CLIS`), and on one whose entry does work before its `defineCli` parse. It reads the entry in the order it runs, following each call into a function of the same file, up to the first `parse` or `read` of a `defineCli` result. Up to there, an `await`, a loop, or a call to anything but a pure builder (a path or URL builder, a collection, a string or array method, a zod schema) is work: move it after the parse, or into a function called after it. A bundled CLI is read in its `cli-args.ts`, whole. What a module the entry imports does at load is not read, so a module's top level holds declarations, not work. What the help says, `--help=json`, `<command> --help`, refusals and their exit codes are the helper's alone: `src/define-cli.test.ts` covers them once, in process, and no other test checks them ([lean tests](testing.md#lean-tests)).

## Script output
<!-- when: task=write-script -->

A script that can print a lot prints a summary on stdout and writes the full output to a file under `tmp/logs/`, named in the summary. It builds that path with `tmpPath()` from `src/tmp-paths.ts`, and caps long lines with `clip()` from `scripts/lib/build-output.ts`.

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
