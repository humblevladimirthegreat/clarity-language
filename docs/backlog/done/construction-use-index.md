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
    "tooling"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
Replace three repeated scans of the full construction-use list in the `lint:ageben` post-pass checks with one by-id index built per call. Every result, count, gap, `usedOn` list and finding, and their order, stays the same.

**Design authority:** none (code and tooling only; output unchanged)

## Evidence

`lint:ageben` runs three checks after the page cache hands back each page's uses (`scripts/lint-ageben-docs.ts`, about lines 607-609), so the cache never saves them. Each scans the whole use list (200,714 uses in a measured run) once per registry entry or family:

- `constructionCoverageGaps` (`src/lint/construction-order.ts`, about lines 37-56): `uses.some((u) => u.id === id && …)` for each of 405 static constructions (about line 51).
- `learningOrderFindings` (same file, about lines 76-153): `uses.some((u) => ids.includes(u.id) && withinSection(…))` per family (about line 114), families built from 655 homes; and `order.readingOrder.includes(s.page)` once per use in `checked` (about line 95).
- `drillCoverage` (`src/lint/drill-coverage.ts`, about lines 75-98): `uses.some((u) => family.ids.includes(u.id) && drills.some(…))` for each of 229 families (about line 94).

In the profile of a cached `npx --no-install tsx scripts/lint-ageben-docs.ts` run, the three report functions take 273 ms (`reportLearningOrder`), 222 ms (`checkConstructionCoverage`) and 234 ms (`reportDrillCoverage`): 729 ms of 2,259 ms of samples, 32%. Nothing else calls them (they are exported for their tests). Scout file: `docs/plans/run-state/optimization-refill-2026-12-14/S3.md` (read it from git history).

## The change

- In `src/lint/drill-coverage.ts`, next to `ConstructionUse`, export `usesById(uses): Map<string, ConstructionUse[]>`, built in one pass, each id's uses in input order. It is built at each call from its `uses` argument and never stored.
- `constructionCoverageGaps`: build the index once; test `(byId.get(id) ?? []).some((u) => pages.has(u.section.page))`, and take `usedOn` from the same list (the same order as today's `uses.filter`).
- `learningOrderFindings`: build the index from the already-filtered `uses`; the family test becomes `ids.some((id) => (byId.get(id) ?? []).some((u) => withinSection(home, u.section)))`. Keep the `usedIn` line as it is (it runs only for a failing family, and its order follows `uses`). Turn `order.readingOrder` into a `Set` once per call for `checked`.
- `drillCoverage`: the same per-id test, with `drills.some(…)` inside.

## Files

- `src/lint/drill-coverage.ts`, `src/lint/construction-order.ts`
- one test in `src/lint/drill-coverage.test.ts` or `src/lint/construction-order.test.ts`: `usesById` keeps input order, and a gap's `usedOn` matches the old filter.

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`, and the output and exit code of `npx --no-install tsx scripts/lint-ageben-docs.ts` (cached), of the same with `--no-cache`, and with `--order-report`, saved under `tmp/scratch/`.
- `npm run engine-diff -- --diff` reports no difference.
- Each of the three lint outputs and exit codes is byte-identical to its saved copy (`cmp`).
- `npm test -- src/lint/construction-order.test.ts src/lint/drill-coverage.test.ts` passes.
- `npm run round-trip -- --check` reports no change.
- `npm test` passes.
