# One flag spec per script

**Status:** READY, 2026-12-10. Made from the idea at the user's request. User decisions, 2026-12-10: the one source is a spec in code (decision 1); the helper is plain JavaScript a `.mjs` file can import, and moving the `.mjs` scripts to `.ts` is a separate change (decision 2); a script with subcommands has one spec per subcommand, and the parent's `--help` lists them (decision 3); the `flags` lint checks only that the flags a page names exist, and does not require a page to point to `--help` (decision 4). User decision, 2026-12-11 (`cli-spec-run-tools`): `optimization-ledger` keeps one flat spec, since its modes are flags and not subcommands, so every documented call stays as it is. User decision, 2026-12-11 (`cli-spec-lint`): `src/define-cli.mjs` loads Node's builtins through `process.getBuiltinModule` only when called, so the browser-importable agent bundle (`src/agent/ageben.ts`) reads its arguments with it; the bundle's command line then needs Node 20.16+.

**Related:** [code layout](../../meta/code-layout.md) (*Script output*), [meta docs](../../meta/meta-docs.md), `scripts/lib/meta-docs-commands.ts` (the `flags` rule), `scripts/lib/run-bundled.mjs` (the bundled CLIs' launcher), `scripts/backlog.ts` (a header comment printed as help), `scripts/optimization-ledger.ts` (a `HELP` built in code), `package.json`. Stories `drift-guards.md` (other `lint:meta-docs` rules) and `script-small-fixes.md` (`outline` paths, `lint:prose` on a missing page).

**Areas:** `tooling`

**Design authority:** *none* (tooling: script arguments, help texts and a lint rule; no form or reading changes, and no script's output changes except its help and its refusals).

## Problem

The repo has 100 npm scripts and no shared way to read their arguments. About 51 handle `--help` by hand, in at least four styles (a `help` function, a `usage()` function, a `HELP` constant, the header comment printed as is), and 30 call `parseArgs` directly. Each script's flags are written down two or three times: in the code that reads them, in its help or header comment, and often again on a procedure page. Nothing checks that these copies agree, except the meta-docs `flags` rule, and that rule only checks that a `--flag` a page names occurs somewhere as text in the script's sources.

The copies drift, and agents pay for it: they read a help text that is wrong or missing, then the source. One refill alone took eight such items, which the stories quote: scripts with no help (`machine-load`, `flashcards`), a `--help` that does something else (`unit-cap` prints the cap; the bundled CLIs rebuild first), help and page that disagree (`lint:cheat-sheet-print`, `english-helper-eval`), and help that leaves things out (`optimize`'s exit cases, `run-queue --status`). Bad values show the same gap: `token-report --since` once accepted a date it could not read and filtered nothing, and `outline` resolves paths against the wrong folder.

## Goals

- Every repo script reads its arguments through one spec in code, which drives parsing, refusal and help, so no second copy of its flags exists to drift.
- `npm run <script> -- --help` (and `-h`) prints the summary, flags and exit codes, exits 0, does no work and writes no file, for every script.
- An unknown flag or a bad value is refused in one line with exit 2.
- A relative path argument means the path from where the user ran npm.
- The `flags` lint checks a page's `--flag` against the spec, and a test keeps every script's `--help` working.

## Non-goals

- Moving the `.mjs` scripts to `.ts` (decision 2).
- Changing what any script does with valid arguments, or its output other than help and refusals.
- Requiring a page to point to `--help` instead of naming flags (decision 4).
- The five commands that are not repo CLIs: `generate:word`, `dev`, `typecheck` and `docs:preview` run third-party tools, and `metaphor-assign-test` runs test files.

## Design

### Part 1: the helper
<a id="part-1-the-helper"></a>

`defineCli` wraps `node:util`'s `parseArgs`. It is plain JavaScript with a declaration file beside it (as `scripts/lib/heavy-lock.mjs` has `heavy-lock.d.mts`), so a `.ts` script, a `.mjs` script and a bundled CLI under `src/<name>/cli.ts` can all import it; the owner places it where `npm run deps` and the browser-entry rule ([code layout](../../meta/code-layout.md#browser-entries)) allow.

```ts
const cli = defineCli({
  summary: "Machine load samples: the runner's load log, summarized.",
  flags: {
    since: { type: "string", value: "DATE", help: "only samples at or after DATE", check: isDate },
    history: { type: "boolean", help: "print every sample, not the summary" },
  },
  args: [{ name: "file", path: true, optional: true, help: "the log to read" }],
  exits: { 1: "no samples in the window", 2: "a bad argument" },
});
const args = cli.parse(process.argv.slice(2));
```

- **Help.** `--help` / `-h` prints the summary, each argument and flag with its help, and the exit codes, then exits 0 before the script does any work (no rebuild, no log read, no file written). An exit code may carry several cases, each printed on its own line.
- **Refusal.** An unknown flag, a missing value, a missing required argument, or a value its `check` rejects is refused with one line on stderr naming the flag and what it wanted, and exit 2.
- **Paths.** A flag value or argument marked `path` is resolved against `INIT_CWD` when npm set it, else against the working directory.
- **Subcommands** (decision 3): `commands` maps each subcommand to its own spec. The parent's `--help` lists the subcommands with their summaries; `<script> <command> --help` prints that command's help.
- **Machine-readable help.** The spec can be read without running the script's work (for example `--help=json`), so the `flags` lint and the test read it; the owner picks the mechanism.
- **The header comment** says what the script is for and nothing about its flags.

`docs/meta/code-layout.md` gains a section on a script's arguments: every script reads them with `defineCli`, and help, refusal and path rules are the helper's.

### Part 2: the help test
<a id="part-2-the-help-test"></a>

A test spawns every `package.json` script except the five of the non-goals with `--help` and asserts exit 0, a help text that names each flag of its spec, no file written, and a time limit of a few seconds each. Until the last batch lands it covers only the scripts that already read their arguments with `defineCli` (for a bundled CLI, its `src/<name>/cli.ts`), so it needs no shared pending list; part 5 makes it cover every script. The owner keeps it from slowing `npm test` (its own shard, scripts run side by side), and proves *no file written* in a way a `verify` running beside it in the same checkout cannot break.

### Part 3: the bundled CLIs
<a id="part-3-the-bundled-clis"></a>

`parse`, `mind-map`, `reading`, `spec`, `find`, `find-english`, `pegs` and `english-helper` reach `src/<name>/cli.ts` (`reading` reaches `src/interpret/cli.ts`) through `scripts/lib/run-bundled.mjs`, which rebuilds the esbuild bundle when `src/` is newer. Their `--help` and `-h` print from the current sources, exit 0 and never rebuild the bundle or the Peggy parser. One way: each CLI's spec sits in a module that imports nothing of the parser, and the launcher, seeing `--help` or `-h`, loads only that module and prints, without checking the bundle. The mechanism is the owner's; the requirement is help from current sources with no rebuild.

### Part 4: moving the scripts over
<a id="part-4-moving-the-scripts-over"></a>

Each script moves to `defineCli`: its hand parsing, `parseArgs` options and help text go, its header comment drops its flags, its exit codes are listed, and each path argument is marked. A script's behaviour with valid arguments does not change. Where a page restates a flag differently from the new help, the help states what the code does and the page is brought in line with it in the same change. The batches, by `package.json` name:

- **First:** `machine-load`, `unit-cap`, `flashcards`.
- **Bundled:** the eight of part 3.
- **Run and build tooling (21):** `backlog`, `run-queue`, `run-story`, `runner-ui`, `conduct`, `optimize`, `optimization-ledger`, `unit-worktree`, `verify`, `token-report`, `usage-window`, `run-stats`, `fold-run-state`, `handoff-check`, `build`, `test`, `release`, `test-times`, `test-doc-reads`, `deps`, `move-decl`.
- **Doc tools and lints (27):** `lint:ageben`, `lint:forward-links`, `lint:anchors`, `lint:meta-docs`, `lint:source-size`, `lint:unused-results`, `lint:test-hooks`, `lint:prose`, `lint:agent-summaries`, `lint:cheat-sheet-print`, `lint:json-format`, `format-json`, `docs:publish`, `outline`, `procedure`, `page-refs`, `page-lines`, `page-readers`, `peel-band`, `peel-headings`, `move-heading`, `retarget-id`, `plan-units`, `changed-sections`, `wording-only`, `cheat-sheet-blocks`, `agent-rules`.
- **Language tools (36):** `grammar-check`, `parse-snapshot`, `free-english-review`, `llm-eval`, `convert-word`, `retie-docs`, `rename-language`, `grammar-map`, `grammar-rows`, `grammar-sets`, `unassigned-rows`, `engine-diff`, `inventory-jobs`, `core-vocabulary`, `regloss-docs`, `metaphor-assign`, `lexicon-review`, `lexicon-search`, `check-compounds`, `compound-fill`, `lint:lexicon`, `unused-roots`, `english-helper-recall`, `english-helper-eval`, `english-helper-wordnet`, `round-trip`, `realize`, `realizer-tables`, `reader-fields`, `spell-docs`, `sweep`, `scope-report`, `context-report`, `class-row`, `solve-rows`, `rejection-of`.

Two names of one file (`format-json` and `lint:json-format`) share one spec. A script added to `package.json` after this epic is written goes into whichever batch has not landed, or into part 5.

### Part 5: the lint and the closing check
<a id="part-5-the-lint-and-the-closing-check"></a>

- The meta-docs `flags` rule (`scripts/lib/meta-docs-commands.ts`) checks each `--flag` a page names after a command against that script's spec, subcommand included, not against its source text (decision 4: existence only).
- The help test covers every script but the five of the non-goals, and fails on a script that does not read its arguments with `defineCli`.
- No script keeps a hand-written help text, a hand `--help` branch or a direct `parseArgs` call.

## Open decisions

None.
