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
    "learner",
    "engine",
    "tooling"
  ]
}
---
Fix the fallbacks in the data loaders, flashcards, the game, TTS and the site's data loaders. Findings: `fail-loudly.md#findings-data-site`; how each is fixed and proved: `fail-loudly.md#cleanup`.

## Definition of Done

- Each finding in `fail-loudly.md#findings-data-site` is fixed, or read, found intended, and marked `// fallback: <reason>`.
- Each fix to a high or medium finding has a test that feeds its unexpected state and expects the throw or the failure (`fail-loudly.md#cleanup`).
- `scripts/lint-fallbacks-baseline.json` holds no entry for the top-level `src/*.ts` files, `src/game/`, `src/tts/`, `src/claritish-editor/`, `docs/grammar/.vitepress/`, `scripts/convert-word.ts`, `scripts/merge-drivers/`, `scripts/lib/metaphor-*` and `scripts/lib/lexicon-review-*`: every remaining hit there is fixed or marked.
- `npm run verify -- --changed` passes.
