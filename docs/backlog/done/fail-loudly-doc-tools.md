---
{
  "epic": "fail-loudly.md",
  "after": [
    "fail-loudly-lint",
    "fail-loudly-helpers"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "language"
  ]
}
---
Fix the fallbacks in the doc tools and link checks. Findings: `fail-loudly.md#findings-doc-tools`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-doc-tools` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for `scripts/lint-*.ts`, `scripts/retie-docs.ts`, `scripts/lib/peel-band.ts`, `scripts/lib/deps.ts`, `scripts/lib/link-rewrite.ts` and `scripts/lib/meta-docs-*.ts`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
