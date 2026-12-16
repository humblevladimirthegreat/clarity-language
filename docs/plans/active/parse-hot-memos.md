# parse-hot-memos

**Status:** IN PROGRESS, 2026-12-16, phase 1 preflight.

## Work map

One cluster, C1: `src/parse/enforce-rows.ts` (lines 71-99), `src/parse/enforce-rows.test.ts`, `src/parse/construction-trace.ts` (lines 171-198).

- D1: before-records (engine-diff start save via the baseline's `--harness`, two lint outputs into `tmp/scratch/phm-*-before.txt`). C1, done at preflight.
- D2: engine-diff shows no difference, the two lint `-after` files `cmp` equal. C1, open.
- D3: `npm run grammar-check` passes. C1, open.
- D4: `npm run round-trip -- --check` reports no change. C1, open.
- D5: `npm test -- src/parse/enforce-rows.test.ts`, then `npm test`. C1, open.
- D6: `npm run verify -- --changed`, then the full `npm run verify`. C1, open.

## Done items that hold

- D1: recorded at preflight, phase 1.

## Closed files

none

## Clusters left

- C1: `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/construction-trace.ts`; settles D2, D3, D4, D5, D6.

## Open files

none

## Facts

- `CHECKED` keyed by id alone, with a shape check on hit; `traceRule` becomes a `Map` memo over `traceRuleOf`.

## Decisions settled

none: the story leaves no decision open.
