---
{
  "epic": "simplify-speech-spans.md",
  "after": [
    "simplify-speech-spans-replies"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "learner"
  ]
}
---
Fold `speech-manner.md` into `tone-marks.md`, as the user settled decision 4 (a) (`simplify-speech-spans.md#fold-manner`): move its section and practice, delete the page, add the `pageMoves` row in `scripts/site-redirects.json`, drop the sidebar item in `docs/grammar/.vitepress/lib/reading-order.ts`, and retarget every link and anchor cite. Edits `intermediate/speech-manner.md` and `intermediate/tone-marks.md`. Outside the cluster: `cheat-sheets/talking.md`, `say-reasons.md`, `intermediate/review-intermediate.md`, `advanced/numeric-derivation.md`, `src/grammar/speech/more-turns.ts`, `src/grammar/feelings/more.ts`, the cites in `src/realize/acts.ts`, `src/realize/frames-stance.ts`, `src/interpret/` and `src/parse/scope.ts`, and `scripts/lib/test-doc-reads.json`.

## Definition of Done

- `speech-manner.md`'s section and practice are in `tone-marks.md`, and the page is deleted.
- `scripts/site-redirects.json` has the `pageMoves` row, and `reading-order.ts` drops the sidebar item.
- Every link and anchor cite to `speech-manner` is retargeted.
- `npm run verify -- --changed` passes.
- `npm run build` is clean, with the redirect stub `dist/grammar/speech-manner.html` written.
