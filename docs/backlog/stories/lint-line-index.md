---
{
  "status": "merging",
  "epic": "optimization.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "lookup",
  "audit": "auto"
}
---
Replace the repeated newline count behind `lineNumberAt` with a per-text line index in the two lint paths that call it once per construction use, so a cold `lint:ageben` run spends about 7 s less. No output changes.

**The change.** `lineNumberAt(text, index)` (`src/retie/tokens.ts` lines 307-316) counts the newlines from the start of `text` on every call, so each call costs O(index), and a loop over a page's uses is quadratic in the page's length.

1. In `src/retie/tokens.ts`, add and export `lineIndex(text: string): (index: number) => number`. It builds the start offset of each line of `text` once (offset 0, then each offset just after a `\n`), as `src/find/english.ts` lines 268-272 already do for their own job, and answers each lookup by binary search for the last start at or before `Math.min(index, text.length)`, returning that position + 1. It must return exactly what `lineNumberAt(text, index)` returns for every index, including an index past the end (both clamp to `text.length`). Leave `lineNumberAt` unchanged for its other callers (45 call sites in 13 files); moving them over is a later story, if any.
2. In `lintPage` of `scripts/lint-ageben-docs.ts` (from line 423), build `const lineOf = lineIndex(original)` once, right after `const original = fillSelf(source);`, and use it in the `used` sink (line 455, `uses.push({ id, index, line: lineNumberAt(original, index), text })`) and in the free-english print (line 453). Other `lineNumberAt(original, …)` calls in `lintPage` may switch too.
3. In `src/lint/morph-gloss-docs.ts`, build one index per markdown text and use it in place of the `lineNumberAt(text, …)` calls (lines 124, 142, 166) and `lineNumberAt(markdown, …)` (line 246), where the text is the same one the index was built from.
4. Add a test to `src/retie/retie-tokens.test.ts` (it already tests `lineNumberAt`): on a text with blank lines, a `\r\n` line end and no final newline, `lineIndex(text)(i) === lineNumberAt(text, i)` for every `i` from 0 to `text.length + 1`.

**Evidence.** Measured on the shared 12-core machine, 2026-12-06:

- A CPU profile of `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` (`NODE_OPTIONS="--cpu-prof --cpu-prof-dir=DIR"`, self time summed by function) puts 5.4 s of self time in the `used` callback at `scripts/lint-ageben-docs.ts` line 455 under `parseSpan`, 1.1 s under `addWordSpanConstructions` and 0.3 s under `lintTraced` (V8 inlines the newline loop into it); `lineNumberAt` itself adds 0.45 s, 305 ms of it under `lintMorphGlossMarkdown` (`src/lint/morph-gloss-docs.ts` lines 124, 142). About 7 s of a 69 s profile.
- A scratch copy of the script with only line 455's call replaced by a per-page index ran in 23.9 s and 24.6 s against 31.2 s and 31.8 s for the original, alternated back to back, with byte-identical stdout and stderr: about 23% off every cold run.
- Why it matters: `lint ageben` took 79.8 s in the last full verify (`tmp/logs/verify-last.log`), the third-longest job, and its page cache (`CACHE_CODE`, `scripts/lint-ageben-docs.ts` line 383) is keyed on all of `src/` and `data/`, so every engine unit's verify runs it cold.
- To re-measure: `time (npm run -s lint:ageben -- --no-cache > /dev/null 2>&1)` before and after, alternated, on an idle machine.

**Files:** `src/retie/tokens.ts`, `scripts/lint-ageben-docs.ts`, `src/lint/morph-gloss-docs.ts`, `src/retie/retie-tokens.test.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; `npm run -s lint:ageben -- --no-cache > tmp/scratch/la-before.txt 2>&1`; `npm run -s lint:ageben -- --no-cache --order-report > tmp/scratch/la-order-before.txt 2>&1`; `npm run -s lint:ageben -- --deps > tmp/scratch/la-deps-before.txt 2>&1` (the `uses` records feed the order and dependency reports).
- After it: the same three commands to `-after` files, and `cmp` of each pair prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`; `npm run -s lint:ageben` (cache on) passes.
