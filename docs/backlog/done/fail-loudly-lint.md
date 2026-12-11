---
{
  "epic": "fail-loudly.md",
  "after": [
    "fail-loudly-hooks",
    "fail-loudly-helpers"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
The fallbacks lint, with a baseline that only goes down. Design: `fail-loudly.md#the-lint`.

## Definition of Done

- `scripts/lint-fallbacks.ts` reports rules 1, 2 and 3 of `fail-loudly.md#the-lint`, built on the compiler API as `scripts/lint-unused-results.ts` is, and is run by `scripts/build.mjs` as `lint fallbacks` and by `npm run lint:fallbacks`.
- Rule 4 is measured on a sample of its hits; it is added if few are false positives, and the count, the sample and the decision are recorded in the handoff and the epic's Status line.
- A line marked `// fallback: <reason>` on it or the line above is not a finding; a marker with no reason is a finding.
- `scripts/lint-fallbacks-baseline.json` holds a count per file and rule; the lint fails when a file's count rises above its entry, and when it falls without the entry being lowered, with a message naming the file, the rule and the command that rewrites the baseline.
- Tests cover each rule, the marker with and without a reason, and a baseline count that rises and one that falls.
- Rule 2 has no baseline entry (the hooks story removed its hits).
- `docs/meta/code-layout.md#fail-loudly` gains the lint's line: what it fails on, the marker, the baseline.
- `npm run verify -- --changed` passes, and a full `npm run build` runs the lint.
