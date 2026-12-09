---
{
  "status": "finishing",
  "epic": "optimization.md",
  "priority": 12,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "lookup",
  "audit": "auto"
}
---
Cache the checked row that `rejectionRow` returns, so that the parser stops checking the same grammar row's slots again on every word of every parse. The verdict for an id cannot change during a run, so no output changes.

**The change.** `rejectionRow(id, shape)` (`src/parse/enforce-rows.ts` lines 81-88) looks the row up in `ROWS` and then checks each of its slots with `checkSlot` (`src/parse/slot-match.ts` lines 95-106: `Object.keys` filters, `includes` and `find` over `UNIT_KINDS`) on every call. `ROWS` is a module constant built once from `GRAMMAR_FILES` (line 65), so the same id and shape give the same result for the whole run. Its callers are at lines 156, 267, 456, 672, 729 and 801; `enforceWordRow` (line 155) calls it for every word a word row's site finds, on every parse.

1. Keep a module-level `Map<string, RejectionRow>` keyed by `` `${shape} ${id}` ``, filled the first time a row passes its checks; later calls return the cached row.
2. Do not cache a row that fails: it throws the same error on every call, as today.
3. Leave `readWordRow` (line 160) uncached, since it takes a test's row by value.
4. Add a test to `src/parse/enforce-rows.test.ts`: a bad id or shape still throws its error on a second call.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, with CPU profiles (`--cpu-prof`, summed by function and caller): in `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` (17.9 s of samples), `rejectionRow` takes 381 ms inclusive (185 ms self, plus `checkSlot` at 197 ms) of the 715 ms under `enforceWordRow`, 2.1% of the run. Every path that parses pays the same share: tests, engine-diff, round-trip, `lint game` and the site.

**Files:** `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > tmp/scratch/rejection-lint-before.txt 2>&1`.
- After it: the same command to `tmp/scratch/rejection-lint-after.txt`, and `cmp` of the pair prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm run grammar-check` (a parser-stage file); `npm test` (it includes `src/parse/enforce-rows.test.ts`).
