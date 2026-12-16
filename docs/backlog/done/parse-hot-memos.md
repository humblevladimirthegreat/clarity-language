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
    "engine"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
Two memo fixes on the parser's hottest lookups, both in what every parse pays (tests, `engine-diff`, `round-trip`, the lint, the site): key `rejectionRow`'s memo by id with a shape check, and memoize `traceRule`. About 0.6 to 1.3 s off each uncached Ageben docs lint, and 0.3 s off each `grammar-rows` run.

## 1. `rejectionRow` keyed by id

**Evidence.** `rejectionRow` (`src/parse/enforce-rows.ts`, about lines 88-99) keys its memo `CHECKED` (about line 72) by `` `${shape} ${id}` ``, so every hit builds and hashes a new string. One `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` run makes 2,138,376 calls over 92 ids (528 ms self time); one `grammar-rows --rulings --check --render --prose` run makes 613,706 (338 ms). A benchmark of 2.14M lookups over 92 rows: 818 to 1,328 ms with the template key, 86 to 181 ms with an id key and a shape check. The callers are `enforceWordRow` (one call per word row per word, from `src/parse/enforce-word.ts`) and several other sites in `enforce-rows.ts`.

**Change.** Key `CHECKED` by `id` alone (`ROWS` is keyed by id, so an id names one row). In `rejectionRow`, drop the `key` line, look up `CHECKED.get(id)` and return it only when `cached.shape === shape`; on a miss or another shape, fall through to today's checks, which throw the same `grammar row ${id}: no ${shape} row with a rejection` error for a wrong shape. `CHECKED.set(id, row)` only after the checks pass, as today, so a failing row is never cached. Update the memo's comment. Add a test to `src/parse/enforce-rows.test.ts`: a row looked up under its own shape, then under a wrong shape, throws on the second call.

## 2. `traceRule` memo

**Evidence.** `traceRule(name)` (`src/parse/construction-trace.ts`, about lines 175-198) maps a CST rule name to its trace name through up to 25 regex tests; a name matching none, the common case, runs them all. It is a pure function of `name`, called from `traceId` and five other sites for every node of every traced sentence: 520,258 calls over 161 names in one uncached lint (205 ms inclusive in the profile). Replaying those calls took 87 to 102 ms through the function and 7 to 13 ms through a `Map` memo, with the same results.

**Change.** Rename today's `traceRule` to `traceRuleOf`, unchanged, and add `const TRACE_RULES = new Map<string, string>()` and a new `traceRule(name)` that returns the cached value or computes, stores and returns `traceRuleOf(name)`. Rule names come from the fixed grammar, so the map holds at most the grammar's rule names. The construction tests cover the result.

## Files

`src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/construction-trace.ts`.

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > tmp/scratch/phm-lint-before.txt 2>&1; echo $? >> tmp/scratch/phm-lint-before.txt`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache --order-report > tmp/scratch/phm-order-before.txt 2>&1`.
- After it: `npm run engine-diff -- --diff` shows no difference, and the same two lint commands into `-after` files give `cmp` with no output.
- `npm run grammar-check` passes.
- `npm run round-trip -- --check` reports no change.
- `npm test -- src/parse/enforce-rows.test.ts` passes, then `npm test`.
- `npm run verify -- --changed` passes, then the full `npm run verify`.
