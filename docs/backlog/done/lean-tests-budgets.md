---
{
  "epic": "lean-tests.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
The per-test budget, the suite record and the area report: `lean-tests.md#budgets`, `lean-tests.md#measuring`.

## Definition of Done

- `npm run test-times -- --areas` prints each area's test files, tests and seconds from the last full run, and the seconds of its tests over the budget (`lean-tests.md#measuring`).
- The test cost check warns on a test over half a second whose file has no row in `scripts/lib/test-cost-allow.tsv`, as it warns on a file over 5 s (`lean-tests.md#budgets`).
- `test-times.tsv` holds the suite record; the check warns on a full run more than 15% over it, `--write` only lowers it, and `--raise-record` raises it (`lean-tests.md#budgets`).
- The handoff records the full-run `--areas` lines this story's run measured, as the epic's baseline.
- `docs/meta/code-layout.md#test-cost` describes the check as built.
- `npm run verify -- --changed` passes.
