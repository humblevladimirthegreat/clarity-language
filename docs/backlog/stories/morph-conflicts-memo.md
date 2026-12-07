---
{
  "status": "running",
  "epic": "optimization.md",
  "priority": 2,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "refactor",
  "audit": "auto"
}
---
Memoize the morphological ambiguity probe of a word by its surface, so that the parser's ambiguity check stops re-running five to eight Peggy parses on every repeat of the same word. No output changes.

**The change.** `collectAmbiguity` (`src/parse/ambiguity.ts` lines 87-118) calls `morphConflicts(surface)` (line 50) for each word of each text. `morphConflicts` calls `probeMorphWord` (`src/parse/word.ts` lines 97-123), which tries 5 Peggy start rules on the word, and 3 more on a prefixed word, through `tryStartRule` (line 66); most of them throw and are caught. The result depends on the surface alone: `src/parse/word.ts` imports only the generated word parser, `span-scan.ts` and types, and the word grammar reads no lexicon or closed-root state.

1. In `src/parse/ambiguity.ts`, keep a module-level `Map<string, AmbiguityConflict[]>` keyed by `surface`, filled the first time `morphConflicts` meets a surface. On a hit, return a fresh copy (`cached.map((c) => ({ ...c, sources: [...c.sources] }))`), so no caller can change the cache by mutating `collectAmbiguity`'s output.
2. Bound the map for the long-lived browser game and editor: clear it when it passes about 10,000 entries (the same cap as `number-stem-memo.md`). A cap changes nothing a caller sees.
3. Leave `classifyConflicts` and `parseWord` uncached: their results depend on more than the surface (`tables`), or callers mutate them.
4. Add a test to `src/parse/ambiguity.test.ts`: two calls of `collectAmbiguity` on the same text give equal results, and mutating the first result's conflicts does not change the second's.

**Evidence.** Measured on the shared 12-core machine, 2026-12-06, with CPU profiles (`NODE_OPTIONS="--cpu-prof --cpu-prof-dir=DIR"`, summed by function):

- Uncached lint: in `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` (69 s of samples), `tryStartRule < probeMorphWord < morphConflicts` takes 5.65 s; the caller is `src/lint/morph-gloss-docs.ts` line 179.
- Tests: in `npm test -- src/round-trip/round-trip.test.ts` (a 51.1 s shard), `collectAmbiguity` is 5.3 s inclusive and `probeMorphWord` 4.7 s; it runs from `parseWithTables` with ambiguity on (`src/parse/parse-core.ts` line 76). `test` is verify's critical path (137.0 s in `tmp/logs/verify-last.log`).
- Repetition: over the 3858 morph-glossed doc lines, 15,678 word calls cover 1939 distinct words, and probing the 1939 distinct words once takes 0.73 s. The code spans of the 176 pages under `docs/grammar/` hold 52,491 word tokens, 3,632 distinct (14 to 1).
- Other callers that gain: `src/game/engine.ts` line 144 (`lint game`, 19.3 s in verify) and `src/interpret/reply.ts` line 45 reach `collectAmbiguity` through `parseWithTables(…, { checkAmbiguity: true })`.
- To re-measure: `time (npm run -s lint:ageben -- --no-cache > /dev/null 2>&1)` and `time npm test -- src/round-trip/round-trip.test.ts`, before and after; expect about 5 s and 4 s off.

**Files:** `src/parse/ambiguity.ts`, `src/parse/ambiguity.test.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; `npm run -s lint:ageben -- --no-cache > tmp/scratch/amb-lint-before.txt 2>&1` (ambiguity findings print there).
- After it: `npm run engine-diff -- --diff` (no difference); the same lint command to `tmp/scratch/amb-lint-after.txt`, and `cmp` of the two prints nothing; `npm run round-trip -- --check` (no change); `npm test`.
