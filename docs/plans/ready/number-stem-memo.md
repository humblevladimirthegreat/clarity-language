# Memoize the number-stem parse by its input string

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `number-stem-memo.md` (all of it): a bounded module-level memo of `parseNumberStem` by its input string in `src/parse/word.ts`, caching misses as well as hits, with its test. Kind `refactor`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/word.ts`, `src/parse/word.test.ts`, `src/parse/word-shape.ts`, `src/parse/number-body.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the change is about 15 lines in one source file and its test, one cluster, so it cannot split. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`09f9dcdbe`), 2026-12-07:

- `src/parse/word.ts` has 124 lines. It imports `NumberStem` (type) from `./types.js` at line 4. `tryStartRule` is 66 to 72. `parseNumberStem(text)` has its doc comment at 73 to 76 and its body at 77 to 83: a Peggy parse with `startRule: "probe_numberStem"`, returning `undefined` on any throw. Its result depends on `text` alone (the grammar is the compiled `../generated/word-parser.js`).
- Its one caller anywhere under `src/` and `scripts/`, tests aside, is `bodyEnds` in `src/parse/word-shape.ts` (34 to 42, the call at 38; the import at 8). `bodyEnds` wraps the stem in a local `LexWord` for `bodyMatches` and keeps only the end offsets, never the stem.
- The stem's readers: `bodyMatches` (`src/parse/number-body.ts` 128 to 167) and the helpers it calls (`bodyStem` 15, `plainDigits` 28, `foldedDigits` 40, `bodyDigits` 50, `bodyTail` 60, `bodySign` 74, `bodyExponents` 88, `bodyDigitValue` 103, `exponentMatches` 115) only read it: the two `push` calls (91, 94) are on `bodyExponents`'s own local `exponents` array. So a shared cached stem is safe.
- `src/parse/word.test.ts` has 700 lines. It imports `parseNumberStem` at line 7. `describe("parseNumberStem — a number stem read alone", …)` runs 683 to 700, with three cases; the stem `rado` reads `{ marker: "+", groups: [{ mantissa: "2" }] }`, and `radox`, `radobe`, `olama` and `""` read `undefined`.
- The pattern to match is `morphConflictMemo` in `src/parse/ambiguity.ts` 50 to 58 (a `Map`, a `_CAP` of `10_000`, cleared when full before a `set`). The difference: this memo returns the stored object itself, not a copy, because no reader mutates it.

### Phases

- **P1 The memo and its test.** Units: N1. It is the only phase and the only unit, so no file is shared. Before launching N1, the conductor runs, in its own checkout (still the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then the "before" commands of [the checks](#checks). After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase.

### Units

**N1 A bounded memo of `parseNumberStem` by its input, and its test.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [code layout](../../meta/code-layout.md). Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`refactor`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. In `src/parse/word.ts`, above `parseNumberStem` (73 to 83), add `const numberStemMemo = new Map<string, NumberStem | undefined>()` and `const NUMBER_STEM_MEMO_CAP = 10_000`, with a one-line comment (number stems by input string, which is all they depend on; misses cached too; cleared past the cap for the long-lived browser game and editor). Make `parseNumberStem` look up the memo with `has` (a cached miss is `undefined`, so never test the `get` result for truthiness); on a miss, run the existing Peggy parse unchanged, then, if `numberStemMemo.size >= NUMBER_STEM_MEMO_CAP`, call `numberStemMemo.clear()`, then `set` the result, hit or `undefined`, and return it. Return the stored stem itself, not a copy: `bodyMatches` in `src/parse/number-body.ts` and its helpers only read it (see the plan's survey; check it before you rely on it). Add to the doc comment of `parseNumberStem` that the result is memoized by `text` and shared between callers, so a caller must not mutate it. Change nothing else in `word.ts` and nothing in `word-shape.ts`.
(2) In `src/parse/word.test.ts`, add a fourth case to the `describe("parseNumberStem — a number stem read alone", …)` block (683 to 700): a repeat call returns an equal result, for a stem (`parseNumberStem("rado")` twice, each `deepEqual` to `{ marker: "+", groups: [{ mantissa: "2" }] }`) and for a non-stem (`parseNumberStem("radobe")` twice, each `undefined`, which proves a cached miss reads as a miss). Run `npm test -- src/parse/word.test.ts`, `npm test -- src/parse/word-shape.test.ts` and `npm test -- src/parse/word-shape-rows.test.ts`, then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Do not run the lint comparisons: the conductor runs them on the merge.
**May edit:** `src/parse/word.ts`, `src/parse/word.test.ts`.

### Rule digest

> Story `number-stem-memo` (epic `optimization.md`): memoize `parseNumberStem` by its input string. No output changes.
>
> - Output never changes: no lint line, parse, reading, realization, built page or generated file differs. A memo hit returns what the uncached parse returns for that string, a miss included; the cap only clears the memo.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Out of scope: `Error.stackTraceLimit` or any other global state around the Peggy calls, and memos of any other function.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. A test file registers `beforeEach` / `afterEach` inside a `describe`, never at its top level. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count | check: the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`number-stem-memo.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before N1's merge** (the pre-change tree):
  1. `npm run engine-diff -- --save --reuse`
  2. `time (npm run -s lint:ageben -- --no-cache > tmp/scratch/stem-lint-before.txt 2>&1)`, the time noted for the phase report
  3. `npx --no-install tsx scripts/lint-agent-summaries.ts > tmp/scratch/stem-summaries-before.txt 2>&1`

  Neither lint's exit code is a check; only the files are compared.
- **N1:** its three test files, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `time (npm run -s lint:ageben -- --no-cache > tmp/scratch/stem-lint-after.txt 2>&1)`, then `cmp tmp/scratch/stem-lint-before.txt tmp/scratch/stem-lint-after.txt`: it prints nothing.
  2. `npx --no-install tsx scripts/lint-agent-summaries.ts > tmp/scratch/stem-summaries-after.txt 2>&1`, then `cmp tmp/scratch/stem-summaries-before.txt tmp/scratch/stem-summaries-after.txt`: it prints nothing.

     A difference in either `cmp` is a stop: the change altered output.
  3. `npm run engine-diff -- --diff`: no difference.
  4. `npm run round-trip -- --check`: no change.
  5. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command, which includes `src/parse/word.test.ts`, `src/parse/word-shape.test.ts` and `src/parse/word-shape-rows.test.ts`), so it is the final check; don't run `npm test` or `npm run build` again after it.

  The two lint timings go in the phase report as information, not a check: the story expects about 2.5 to 5 s off the uncached lint, and N1's own checks may share the machine with the "before" run.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. N1's commit, the two files: `number-stem-memo N1: memoize parseNumberStem by input, bounded, misses too [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
