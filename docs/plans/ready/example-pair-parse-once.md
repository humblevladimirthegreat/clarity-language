# Parse each doc example once in `examplePair`

**Status:** READY, 2026-12-08; planned by the run queue.
**Epic:** `optimization.md`, the story `example-pair-parse-once.md` (all of it): `examplePair` parses its text once and hands the parse to `morphGlossLine` through `options.parsed`, instead of parsing it twice. Kind `refactor`, output byte-identical (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/llm-examples.ts`, `src/parse/morph-gloss.ts`, `scripts/lib/engine-diff-shard.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: a two-line change to one function, with the story's before-and-after proofs. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`78335ea0c`), 2026-12-08. `src/parse/llm-examples.ts` is 201 lines. `examplePair` is lines 63-87; its `try` block is lines 71-76, with `gloss = morphGlossLine(ageben, tables, { strict: true });` on line 72 and `constructions = parseWithTables(ageben, tables, { constructions: true }).constructions ?? [];` on line 73, and the `catch` returning `null` on lines 74-76. Both functions are already imported (lines 15-16). `buildExampleIndex` is line 100. In `src/parse/morph-gloss.ts`, `MorphGlossOptions` (lines 65-70) has `parsed?: ParseResult`, documented as used instead of parsing again; `morphGlossLineIn` passes `options` to `analyzeLine` (line 79, the function at line 280). `scripts/lib/engine-diff-shard.ts` line 39 already calls `morphGlossLine(text, tables, { strict: true, parsed: result })`. No test file sits beside `llm-examples.ts`.

### Phases

- **P1 One parse per example.** Units: E1. It is the only phase and the only unit, so no file is shared. Before launching E1, the conductor runs `npm run verify -- --baseline --reuse` in its own checkout (the pre-change tree), in the foreground. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**E1 Hand `examplePair`'s parse to `morphGlossLine`.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds`, `example-pair-parse-once.md` (the story's body: the change and its Definition of Done).
(1) Before any edit, in your unit worktree, each command in its own Bash call in the foreground: run `npm run engine-diff -- --save --reuse`. Then write `tmp/scratch/ex-dump.ts` with the Write tool: it imports `join` from `node:path`, `buildExampleIndex` from `../../src/parse/llm-examples.js` and `loadDefaultTables` from `../../src/parse/index.js` (relative imports, so `tsx` maps them), and prints `JSON.stringify(buildExampleIndex(join(process.cwd(), "docs/grammar"), loadDefaultTables()), null, 1)` with `console.log`. Run `npx --no-install tsx tmp/scratch/ex-dump.ts > tmp/scratch/ex-before.json` and check with `wc -c` that the file is not empty; never read it. Then, not as a check, run `time npx --no-install tsx tmp/scratch/ex-dump.ts > /dev/null` twice and note the times.
(2) Read `src/parse/llm-examples.ts` lines 63-87 with the Read tool, then by one Edit: replace lines 72-73 with `const parsed = parseWithTables(ageben, tables, { constructions: true });`, `gloss = morphGlossLine(ageben, tables, { strict: true, parsed });` and `constructions = parsed.constructions ?? [];`, all inside the existing `try`, so a throw from either call still returns `null`. Change no other line; if the function's doc comment says the text is parsed twice, update it. Read `git diff` once: one file, two lines removed, three added. Then run the dump again to `tmp/scratch/ex-after.json` and `cmp tmp/scratch/ex-before.json tmp/scratch/ex-after.json`: it prints nothing. A difference is a stop: report the first differing line (`cmp` gives its byte offset; show that one line with `sed -n`) and revert your edit. Time the dump twice as in item (1), not as a check; expect about 5.2 s before to 4.6 s after. Last, run, each in its own Bash call in the foreground: `npm run verify -- --changed`, then `npm run engine-diff -- --diff` (no difference), then `npm run round-trip -- --check` (no change to the ratchet). Report; the conductor commits.
**May edit:** `src/parse/llm-examples.ts`, `tmp/scratch/ex-dump.ts`.

### Rule digest

> Story `example-pair-parse-once` (epic `optimization.md`): in `examplePair` (`src/parse/llm-examples.ts`), parse the Ageben text once with `parseWithTables(…, { constructions: true })` and hand that parse to `morphGlossLine` through its `parsed` option, as `scripts/lib/engine-diff-shard.ts` already does, instead of letting `morphGlossLine` parse it a second time.
>
> - Output never changes: the example index that `buildExampleIndex` builds is byte-identical before and after (`cmp` prints nothing), `npm run engine-diff -- --diff` shows no difference, and `npm run round-trip -- --check` shows no change. A difference is a stop, not something to fix by changing the gloss or the parser.
> - Engine item: `npm run engine-diff -- --save --reuse` before the edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop.
> - A throw from either call still returns `null`: keep both calls inside the existing `try`. Touch nothing outside `examplePair`.
> - The scratch files (`tmp/scratch/ex-dump.ts`, `tmp/scratch/ex-*.json`) are not committed. Never read the JSON dumps; use `wc -c`, `cmp` and `sed -n` on one line.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit or Write calls, never a heredoc, `sed -i` or `-e`. Never use `git stash`. Run a `.ts` script with `npx --no-install tsx`, never plain `node`.
> - Read slices, not whole files. Run each long command (`npm run verify`, `engine-diff`, `round-trip`, each dump) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed | check: the dump's size, the `cmp` result, the two timings before and after, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`example-pair-parse-once.md`), run as below, each command in its own Bash call in the foreground.

- **Before E1's launch** (the conductor, pre-change tree): `npm run verify -- --baseline --reuse`.
- **E1:** `engine-diff --save --reuse`, the before dump, the edit, the after dump and `cmp` (nothing printed), its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), per its two items.
- **After the merge** (the conductor):
  1. `git diff --stat` against the commit before E1's: `src/parse/llm-examples.ts` only.
  2. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` before or after it.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. E1's commit, made by the conductor: `example-pair-parse-once E1: parse each doc example once in examplePair [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
