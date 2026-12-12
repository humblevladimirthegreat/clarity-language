---
{
  "epic": "simplify-speech-spans.md",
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

## Definition of Done

- Each box states its trait values and cites C's box section, keeping only its named exceptions.
- The slot-vs-comment reason for the letter sets is stated.
- Tone reach over a box is stated.
- `@` / `^@` are taught beside `-n` / `-ln`.
- The anchors in `src/grammar/spans/` follow the pages.
- No reading changes.
- `npm run -s lint:forward-links` is clean.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
