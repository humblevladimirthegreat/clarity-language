---
{
  "epic": "fail-loudly.md",
  "after": [
    "fail-loudly-data-site",
    "fail-loudly-parse",
    "fail-loudly-checks",
    "fail-loudly-interpret",
    "fail-loudly-find-realize",
    "fail-loudly-doc-tools",
    "fail-loudly-runner-reports"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "learner",
    "workflow",
    "tooling"
  ]
}
---
The fallbacks lint's last baseline entries, in files no other story of the epic owned, are fixed or marked, and the baseline is retired. Design: `fail-loudly.md#the-lint`, `fail-loudly.md#cleanup`.

## Definition of Done

- Every entry left in `scripts/lint-fallbacks-baseline.json` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- The baseline file and the lint's baseline code are deleted, so the lint fails on any unmarked hit.
- `docs/meta/code-layout.md#fail-loudly` no longer mentions a baseline.
- `npm run verify -- --changed` passes, and a full `npm run build` passes.
