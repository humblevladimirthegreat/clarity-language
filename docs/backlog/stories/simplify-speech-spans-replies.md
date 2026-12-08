---
{
  "status": "todo",
  "epic": "simplify-speech-spans.md",
  "priority": null,
  "after": [
    "simplify-speech-spans-boxes"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
The grammar changes, each as the user settles its open decision: two polar words in a row (`simplify-speech-spans.md#polar-doubling`, decision 1, settled (c), and decision 5), the mention marker (`simplify-speech-spans.md#mention`, decision 2), and short replies by owner (`simplify-speech-spans.md#short-replies`, decision 3). Edits `beginner/questions.md`, `intermediate/polar-inventory.md`, `intermediate/more-turn-words.md` (the intensity table's polar row), `intermediate/spans-as-words.md`, `beginner/fill-ask-jobs.md`, `src/grammar/questions/polar.ts`, `src/grammar/spans/words.ts`, `src/grammar/fill-ask.ts`, and the parser rules behind `polarOrder` and the mention overlay. Outside the cluster: `src/grammar/knowing/holder.ts` (`inShortReply`) and the short-reply carry code under decision 3 (b); `docs/meta/design-decisions.md` (D-31) and `docs/meta/unassigned-reserved.md`, batched at the story's end.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run engine-diff -- --diff` shows only the readings the settled decisions name; `npm run build` clean.
