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
    "engine",
    "learner",
    "language",
    "tooling"
  ]
}
---
Fix the fallbacks in find, the realizer, the round trip, retie and the English helper. Findings: `fail-loudly.md#findings-find-realize`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-find-realize` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for `src/find/`, `src/find-english/`, `src/realize/`, `src/round-trip/`, `src/english-helper/`, `src/retie/`, `src/pegs/` and `scripts/english-helper-*.ts`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
