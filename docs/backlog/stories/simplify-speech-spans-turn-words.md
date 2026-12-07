---
{
  "status": "todo",
  "epic": "simplify-speech-spans.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The turn-word restatements, with no reading change: the turn-edge template (`simplify-speech-spans.md#turn-edge`), stacked act words as one rule and table (`simplify-speech-spans.md#stacked-acts`), the intensity table's restating half (`simplify-speech-spans.md#intensity`; the polar row states today's D-31 ban, and the replies story changes it if the user accepts decision 1), the `/y/` endings split citing epic A (`simplify-speech-spans.md#endings-split`), and reply-opening `yul` as one reading (`simplify-speech-spans.md#reply-yul`). Edits `beginner/speech-moves.md`, `beginner/firm-soft.md`, `intermediate/more-turn-words.md`, `intermediate/polar-inventory.md`, `beginner/questions.md`, the `#y-spans` section of `beginner/spans.md`, and the anchors in `src/grammar/speech/` and `src/grammar/questions/` that cite retired headings; outside the cluster, `scripts/lib/test-doc-reads.json` and any page linking `more-turn-words#rhetorical`, `#quiz` or `#stacked-questions`. The `?`-on-stack line goes only if `simplify-page-fixes` has landed.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run -s lint:forward-links` clean; `npm run build` clean.
