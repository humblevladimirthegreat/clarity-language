---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "dedupe",
  "audit": "auto"
}
---
Move eight blocks of code repeated under `scripts/` into one function each, and call it from every copy.

**Findings:**

- `copies: scripts/lib/build-job-cache.ts:144: 19 lines repeated at scripts/lib/test-cache.ts:348-366`
- `copies: scripts/lib/git-scenes/heavy-lock.ts:10: 21 lines repeated at scripts/lib/git-scenes/verify-snapshot.ts:16-36`
- `copies: scripts/lib/git-scenes/run-story-land.ts:93: 8 lines repeated at scripts/lib/git-scenes/run-story-watch.ts:65-72`
- `copies: scripts/lib/heading-clusters.ts:66: 9 lines repeated at scripts/lib/peel-band.ts:274-282`
- `copies: scripts/move-decl.ts:137: 7 lines repeated at scripts/move-decl.ts:151-157`
- `copies: scripts/peel-band.ts:66: 22 lines repeated at scripts/peel-headings.ts:71-92`
- `copies: scripts/peel-band.ts:104: 8 lines repeated at scripts/peel-headings.ts:105-112`
- `copies: scripts/peel-band.ts:130: 16 lines repeated at scripts/peel-headings.ts:137-152`

**The change.**

1. `scripts/lib/build-job-cache.ts:144-162` and `scripts/lib/test-cache.ts:348-366` hold the same `readJson` and `writeJson`: keep them in one module (`test-cache.ts`, which the build cache already reads, or a new `scripts/lib/json-file.ts` beside both), export them, and import them in the other; each caller's fallback comment stays true.
2. `scripts/lib/git-scenes/heavy-lock.ts:10-30` and `scripts/lib/git-scenes/verify-snapshot.ts:16-36` hold the same `logged` and `thrown` helpers: move them to one module under `scripts/lib/git-scenes/` and import them in both.
3. `scripts/lib/git-scenes/run-story-land.ts:93-100` inlines `pushTips` from `scripts/lib/git-scenes/run-story-watch.ts:65-72`: export `pushTips` and call it.
4. `scripts/lib/heading-clusters.ts:66-74` exports `idsInRange`; `scripts/lib/peel-band.ts:274-282` repeats it: import it.
5. `scripts/move-decl.ts:137-143` (`maskImportsOf`) and `:151-157` (`dropSelfImports`) walk the import declarations that resolve to one file the same way: one function that yields those declarations, each caller keeping its own edit (blank the lines, or drop them).
6. `scripts/peel-band.ts:66-87`, `:104-111` and `:130-145` repeat `scripts/peel-headings.ts:71-92`, `:105-112` and `:137-152` (`normalizePage`, the sidebar row step, the link rewrite and the error exit): move each into one module under `scripts/lib/` beside both commands, and call it from both; each command keeps its own options and help text.
7. Every command's output stays the same: run each changed module's tests with `npm test -- FILE`.

**Files:** `scripts/lib/build-job-cache.ts`, `scripts/lib/test-cache.ts`, `scripts/lib/git-scenes/heavy-lock.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`, `scripts/lib/git-scenes/run-story-land.ts`, `scripts/lib/git-scenes/run-story-watch.ts`, `scripts/lib/heading-clusters.ts`, `scripts/lib/peel-band.ts`, `scripts/move-decl.ts`, `scripts/peel-band.ts`, `scripts/peel-headings.ts`

## Definition of Done

- `npm run -s hygiene -- --check copies` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
