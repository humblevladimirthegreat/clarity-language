# A line index for the two lint paths

**Status:** READY, 2026-12-06; planned by the run queue.
**Epic:** `optimization.md`, the story `lint-line-index.md` (all of it): a per-text line index, `lineIndex`, in place of the repeated newline count of `lineNumberAt` in `lintPage` of `scripts/lint-ageben-docs.ts` and in `src/lint/morph-gloss-docs.ts`, with its test. Kind `lookup`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** [code layout](../../meta/code-layout.md), `src/retie/tokens.ts`, `scripts/lint-ageben-docs.ts`, `src/lint/morph-gloss-docs.ts`, `src/retie/retie-tokens.test.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit. The four files are one cluster: the two callers import the new `lineIndex`, so a split would put an order between units, and the whole change is about 40 lines. The story is small. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main`, 2026-12-06: every line the story names is where it says.

- `lineNumberAt(text, index)` is `src/retie/tokens.ts` 307 to 316 (the file has 316 lines). It clamps with `Math.min(index, text.length)` and counts `\n` only, so a `\r\n` line end counts once and a negative index gives 1.
- `src/find/english.ts` 268 to 279 builds `lineStarts` and a binary-search `lineOf` for its own job; it is the model, and it stays as it is.
- `lintPage` is `scripts/lint-ageben-docs.ts` 423 to 533 (its doc comment opens at 418); `const original = fillSelf(source);` is 431. It calls `lineNumberAt(original, …)` 11 times: 436, 449, 453, 455 (the `used` sink), 460, 465, 473, 480, 485, 489, 508. The import is at 111. Outside `lintPage`, 415 (`staleNameLines`), 557 to 585 and 630 call it on other texts; they stay.
- `src/lint/morph-gloss-docs.ts`: the import is at 4. `lintMorphGlossMarkdown(text, …)` (110) calls `lineNumberAt(text, …)` at 124, 142 and 166. `convertedExercises(markdown)` (242) calls `lineNumberAt(markdown, item.index)` at 246, inside its loop over `practiceItems(markdown).items`.
- `src/retie/retie-tokens.test.ts` (812 lines) imports `lineNumberAt` at 20 and tests it in `describe("lineNumberAt", …)` at 393.
- `lint:ageben` prints no timing or cache line (no `Date.now`, `performance.now` or cache-hit print in `scripts/lint-ageben-docs.ts`), so its outputs can be compared byte for byte.

### Phases

- **P1 The line index and its two lint callers.** Units: L1. It is the only phase, and the only unit, so no file is shared. Before launching L1, the conductor runs, in its own checkout (still at the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline`, `npm run engine-diff -- --save --reuse`, then the three "before" commands of [the checks](#checks). These run while L1 works in its unit worktree. After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase.

### Units

**L1 `lineIndex` in `src/retie/tokens.ts`, its test, and its use in the two lint paths.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [code layout](../../meta/code-layout.md). Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`lookup`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. In `src/retie/tokens.ts`, after `lineNumberAt` (307 to 316), add and export `lineIndex(text: string): (index: number) => number`, with a one-line doc comment saying it answers what `lineNumberAt(text, index)` answers, from line starts built once. It builds the start offset of each line once (0, then each offset just after a `\n`), as `src/find/english.ts` 268 to 272 do, and answers each lookup by binary search for the last start at or before `Math.min(index, text.length)`, returning that position + 1; a negative index returns 1, as `lineNumberAt` does. It must return exactly what `lineNumberAt(text, index)` returns for every index, including past the end. Leave `lineNumberAt` and its other callers unchanged. In `src/retie/retie-tokens.test.ts`, import `lineIndex` beside `lineNumberAt` (line 20) and add a case in `describe("lineNumberAt", …)` (393): on a text with blank lines, a `\r\n` line end and no final newline, `lineIndex(text)(i) === lineNumberAt(text, i)` for every `i` from 0 to `text.length + 1`; and one more text that ends in `\n`, checked the same way. Run `npm test -- src/retie/retie-tokens.test.ts`.
(2) Use it in the two lint paths. In `lintPage` of `scripts/lint-ageben-docs.ts`, add `const lineOf = lineIndex(original);` right after `const original = fillSelf(source);` (431), and replace each of the 11 `lineNumberAt(original, X)` calls inside `lintPage` (436, 449, 453, 455, 460, 465, 473, 480, 485, 489, 508) with `lineOf(X)`; the `used` sink at 455 is the one that matters. Leave the calls outside `lintPage` (415, and those from 557 on) as they are, and keep the `lineNumberAt` import at 111 while they use it. In `src/lint/morph-gloss-docs.ts`, in `lintMorphGlossMarkdown`, build `const lineOf = lineIndex(text);` once at the top and use it at 124, 142 and 166; in `convertedExercises`, build `const lineOf = lineIndex(markdown);` before the loop and use it at 246. Import `lineIndex` from `../retie/tokens.js` (line 4), and drop the `lineNumberAt` import there if nothing in the file still uses it. Then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground. Do not run the `lint:ageben` comparisons: the conductor runs them on the merge.
**May edit:** `src/retie/tokens.ts`, `src/retie/retie-tokens.test.ts`, `scripts/lint-ageben-docs.ts`, `src/lint/morph-gloss-docs.ts`.

### Rule digest

> Story `lint-line-index` (epic `optimization.md`): a per-text line index replaces the repeated newline count in two lint paths. No output changes.
>
> - Output never changes: no lint line, parse, reading, realization, built page or generated file differs. `lineIndex(text)(i)` equals `lineNumberAt(text, i)` for every `i`.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count | check: the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done, run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before L1's merge** (the pre-change tree):
  1. `npm run engine-diff -- --save --reuse`
  2. `npm run -s lint:ageben -- --no-cache > tmp/scratch/la-before.txt 2>&1`, timed with `time ( … )`, the time noted for the phase report
  3. `npm run -s lint:ageben -- --no-cache --order-report > tmp/scratch/la-order-before.txt 2>&1`
  4. `npm run -s lint:ageben -- --deps > tmp/scratch/la-deps-before.txt 2>&1`

  The exit code of these lint runs is not a check (the page lint may fail on a finding); only the files are compared.
- **L1:** its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. the same three `lint:ageben` commands to `tmp/scratch/la-after.txt`, `la-order-after.txt` and `la-deps-after.txt` (the first timed the same way), then `cmp tmp/scratch/la-before.txt tmp/scratch/la-after.txt`, and the same for the order and deps pairs: each `cmp` prints nothing. A difference is a stop: the change altered output.
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. `npm run -s lint:ageben` (cache on): passes.
  5. One full `npm run verify` against the phase's baseline. It runs the build and `npm test`, so it is the final check; don't run `npm test` or `npm run build` again after it.

  The two timings go in the phase report as information, not a check: the story expects about 7 s off a cold run, and L1's own checks may share the machine with the "before" runs.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. L1's commit, the four files: `lint-line-index L1: lineIndex, a per-text line index, in lintPage and the morph-gloss lint [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
