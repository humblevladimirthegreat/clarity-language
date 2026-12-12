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
    "engine"
  ]
}
---
Fix the fallbacks in the interpreter, the solver, the spec checks and the mind map. Findings: `fail-loudly.md#findings-interpret`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-interpret` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for `src/interpret/`, `src/spec/`, `src/mind-map/` and `src/agent/`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
