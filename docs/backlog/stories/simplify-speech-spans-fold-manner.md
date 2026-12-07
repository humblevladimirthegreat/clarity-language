---
{
  "status": "todo",
  "epic": "simplify-speech-spans.md",
  "priority": null,
  "after": [
    "simplify-speech-spans-replies"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Fold `speech-manner.md` as the user settles decision 4 (`simplify-speech-spans.md#fold-manner`): move its section and practice, delete the page, add the `pageMoves` row in `scripts/site-redirects.json`, drop the sidebar item in `docs/grammar/.vitepress/lib/reading-order.ts`, and retarget every link and anchor cite. Edits `intermediate/speech-manner.md` and `intermediate/tone-marks.md` (option a) or `intermediate/feelings.md` (option b, a feelings-cluster page). Outside the cluster: `cheat-sheets/talking.md`, `say-reasons.md`, `intermediate/review-intermediate.md`, `advanced/numeric-derivation.md`, `src/grammar/speech/more-turns.ts`, `src/grammar/feelings/more.ts`, the cites in `src/realize/acts.ts`, `src/realize/frames-stance.ts`, `src/interpret/` and `src/parse/scope.ts`, and `scripts/lib/test-doc-reads.json`.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run build` clean, with the redirect stub `dist/grammar/speech-manner.html` written.
