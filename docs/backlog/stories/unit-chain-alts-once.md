---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
Build each unit-chain rule's alternatives once, on the rule's first entry, instead of rebuilding the kinds table, filtering it and making fresh closures every time the parser enters the rule. Every parse pays the current cost. Output never changes: the grammar accepted and every parse stay the same.

**Design authority:** none (code and tooling only; output unchanged)

## Evidence

- `unitChainRule` (`src/parse/grammar/unit-rules.ts`, about lines 245-268) defines the 36 unit-chain rules (`unit`, `unitAfterZ`, …). Chevrotain runs a rule's body on every entry, and this body each time rebuilds the whole kinds table `unitKinds(p)` (about lines 183-239: three `np(level)` lists of spread objects plus 22 rows), filters it with five conditions that depend only on the rule's fixed `state`, `end` and `hooks`, and maps the result to fresh `ALT` closures.
- A counting hook saw 58,305 `unitKinds` calls in one `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` run. In that run's CPU profile (13.9 s of samples), `unit-rules.ts` code had 742 ms of self time: `__name` (tsx's keep-names wrapper on each new closure) 354 ms, the anonymous closures 295 ms, `unitKinds` 93 ms.
- A load hook that rewrote the file in memory to cache each rule's filtered kinds and alts after the first entry cut `unitKinds` calls to 36, `unit-rules.ts` self time to 25 ms and total samples to 12.9 s; three of five paired uncached lint runs went from 15.1-17.5 s to 12.7-13.6 s (the machine was loaded); output byte-identical. Scout file: `docs/plans/run-state/optimization-refill-2026-12-14/S3.md` (gone once this refill lands; read it from git history).

## The change

- In `unitChainRule`, declare `let alts: … | undefined` outside the `p.RULE` callback.
- Inside the callback, on the first entry, compute today's `kinds` (the same `unitKinds(p).filter(…)`) and the `kinds.map(…)` alternatives array, and keep them. Every entry then calls `p.or(1, alts)`.
- Fill the cache at the first entry, never at definition time: chevrotain's first entry is its recording pass in `performSelfAnalysis`, after every rule (`p.islandUnit`, `p.hookUnitPlain`, …) exists.
- The `ALT` closures take only `kind` and `i`, and call `p.subrule`, `p.option` and `unitChain(…)` when they run, so a cached closure behaves exactly as a fresh one. One alts array kept per `or` is chevrotain's own speed advice.
- Optional: `unitChain(p, state, end)` (about lines 132-176) builds its 40-entry `rules` object on each call; it may keep it per parser in a `WeakMap<GrammarParser, …>`, filled on first use.

## Files

- `src/parse/grammar/unit-rules.ts` (one file; the parser tests cover the result)

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`, and the output and exit code of `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` saved under `tmp/scratch/`.
- `npm run engine-diff -- --diff` reports no difference.
- `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` output and exit code are byte-identical to the saved copy (`cmp`).
- `npm run grammar-check` passes.
- `npm run round-trip -- --check` reports no change.
- `npm test` passes.
