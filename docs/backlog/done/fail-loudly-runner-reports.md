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
    "workflow",
    "tooling"
  ]
}
---
Fix the fallbacks in the runner, the backlog tools, the runner UI and the token reports. Findings: `fail-loudly.md#findings-runner-reports`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-runner-reports` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for `scripts/runner-ui/`, `scripts/run-*.ts`, `scripts/token-report*`, `scripts/phase5-metaphor-assign.ts`, `scripts/lib/token-report-*`, `scripts/lib/run-*`, `scripts/lib/backlog*`, `scripts/lib/full-runs-*` and `scripts/lib/verify-*`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
