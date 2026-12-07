---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "refactor",
  "audit": "auto"
}
---
Memoize `parseNumberStem` by its input string, so that the word-shape matcher stops re-parsing the same slices of a rejected word once per shape row and per backtracking path. No output changes.

**The change.** Every failed parse computes a reservation-row shape: `parseWithTables` calls `wordShapeHit` on a word error (`src/parse/parse-core.ts` lines 29 and 54). `wordShapeHit` (`src/parse/word-shape-rows.ts` lines 62-63) tries the 49 shape rows one at a time, 23 of which have a number `body` position, and each of those reruns `bodyEnds` (`src/parse/word-shape.ts` lines 35-42), which calls `parseNumberStem` (`src/parse/word.ts` lines 77-83) on every slice `text.slice(from, end)`. That is a Peggy parse that usually throws a `SyntaxError` whose message is built and thrown away. `parseNumberStem` has one caller in `src/` (`word-shape.ts` line 38), and its result depends on the string alone (the grammar is compiled in).

1. In `src/parse/word.ts`, keep a module-level `Map<string, NumberStem | undefined>` for `parseNumberStem`, filled on first use from the Peggy parse; cache a miss (`undefined`) as well as a hit, so check with `has`, not by truthiness.
2. Bound it for the long-lived browser game and editor: clear the map when it passes about 10,000 entries (the same cap as `morph-conflicts-memo.md`). A cap changes nothing a caller sees.
3. The cached stem object is shared between callers. Confirm that its readers (`bodyMatches` in `src/parse/number-body.ts`, reached from `bodyEnds`) only read it, and say so in the doc comment of `parseNumberStem` (the result is shared; do not mutate it).
4. Add a test to `src/parse/word.test.ts` (its `parseNumberStem` tests start near line 683): a repeat call returns an equal result, for a stem and for a non-stem.

Out of this story: setting `Error.stackTraceLimit = 0` around the throwing Peggy calls, which a scout bench showed cuts their cost further (0.90 s to 0.52 s on a mixed bench); it changes global state and wants its own look.

**Evidence.** Measured on the shared 12-core machine, 2026-12-06:

- Uncached lint: in a CPU profile of `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` (69 s of samples), `peg$parse` under `parseNumberStem < bodyEnds < positionEnds` takes 5.4 s; `wordShapeHit` is 3.2 s inclusive in a second profile of the same run. Nearly all of it comes from `traceTemplate` (`src/lint/template-trace.ts` lines 88-108), which calls `parseWithTables` on slot fillings and drops each failure, shape and all (lines 95-101).
- Call counts in `npx --no-install tsx scripts/lint-agent-summaries.ts`: `parseNumberStem` 40,043 calls on 204 distinct strings, `bodyEnds` 8,660 calls, `wordShapeHit` 376 calls on 234 distinct words; this path is 759 ms of the run's 9.1 s.
- A bench of 200 `wordShapeHit` calls on failed words took 1.128 s, while parsing every distinct slice of the same words once took 0.201 s: caching cuts at least 80% of the shape pass.
- To re-measure: `time (npm run -s lint:ageben -- --no-cache > /dev/null 2>&1)` before and after, alternated, on an idle machine; expect about 2.5-5 s off.

**Files:** `src/parse/word.ts`, `src/parse/word.test.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; `npm run -s lint:ageben -- --no-cache > tmp/scratch/stem-lint-before.txt 2>&1`; `npx --no-install tsx scripts/lint-agent-summaries.ts > tmp/scratch/stem-summaries-before.txt 2>&1`.
- After it: `npm run engine-diff -- --diff` (no difference); the same two commands to `-after` files, and `cmp` of each pair prints nothing; `npm run round-trip -- --check` (no change); `npm test` (it includes `src/parse/word.test.ts`, `src/parse/word-shape.test.ts` and `src/parse/word-shape-rows.test.ts`).
