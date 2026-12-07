---
{
  "status": "merging",
  "epic": "optimization.md",
  "priority": 8,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "dead-code",
  "audit": "auto"
}
---
Delete three exported functions in the tool code that nothing imports or calls. No output changes.

**The change.** Delete each function with its doc comment:

- `spareCores`, `src/find/pool.ts` line 67. Its `availableParallelism` import (line 10) is then used only by a comment (line 60): drop the import if `tsc` reports it unused, and keep the comment, which describes the default.
- `markerSurface`, `src/find/rewrite.ts` line 338, a one-line wrapper around the private `surfaceMarkerOf`, which keeps its four other callers.
- `isTerminal`, `src/grammar-check/bnf.ts` line 49.

Nothing else changes.

**Evidence.** For each name, `npm run -s deps -- --uses NAME` prints *0 references in 0 files*, and `git grep -lw NAME` finds only the file that declares it, in code and in docs (checked 2026-12-06). Re-check both before deleting.

**Files:** `src/find/pool.ts`, `src/find/rewrite.ts`, `src/grammar-check/bnf.ts`.

**Definition of Done:** `npm run engine-diff -- --save --reuse` before; after, `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
