---
{
  "status": "todo",
  "epic": "simplify-speech-spans.md",
  "priority": null,
  "after": [
    "simplify-speech-spans-turn-words"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The span pages restated in epic C's box traits, with no reading change (`simplify-speech-spans.md#boxes`): each box states its trait values and cites C's box section, keeping only its named exceptions; the slot-vs-comment reason for the letter sets; tone reach over a box; `@` / `^@` beside `-n` / `-ln`. Edits `beginner/spans.md`, `intermediate/spans-as-words.md`, `intermediate/quote-contents.md`, `intermediate/scope-islands.md`, `advanced/span-nesting.md`, `intermediate/tone-marks.md`, and the anchors in `src/grammar/spans/`. Outside the cluster it may add a row to `docs/grammar/intermediate/word-reach.md` (epic C's) only where a box has no row there yet.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run -s lint:forward-links` clean; `npm run build` clean.
