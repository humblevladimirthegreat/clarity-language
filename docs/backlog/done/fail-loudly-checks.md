---
{
  "epic": "fail-loudly.md",
  "after": [
    "fail-loudly-lint",
    "fail-loudly-helpers"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
Fix the fallbacks in the grammar row checks, the lints under src/lint and the table generators. Findings: `fail-loudly.md#findings-checks`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-checks` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for `src/grammar/`, `src/grammar-check/`, `src/lint/`, `scripts/grammar-rows.ts`, `scripts/engine-diff.ts` and `scripts/cheat-sheet-blocks.ts`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
