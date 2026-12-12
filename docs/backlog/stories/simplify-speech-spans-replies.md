---
{
  "epic": "simplify-speech-spans.md",
  "after": [
    "simplify-speech-spans-boxes"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
The settled decisions: two polar words in a row (`simplify-speech-spans.md#polar-doubling`, decisions 1 (c) and 5 (a): the same word twice insists, two different words read as stacked acts), the only change of form and reading; the mention marker's adjacency taught with its reason (`simplify-speech-spans.md#mention`, decision 2 (a), no reading change); and short replies stated by owner, the seam word dropped as speaker-owned (`simplify-speech-spans.md#short-replies`, decision 3 (a), no reading change). Edits `beginner/questions.md`, `intermediate/polar-inventory.md`, `intermediate/more-turn-words.md` (the intensity table's polar row), `intermediate/spans-as-words.md`, `beginner/fill-ask-jobs.md`, `src/grammar/questions/polar.ts`, the notes and anchors of `src/grammar/spans/words.ts`, `src/grammar/fill-ask.ts`, the parser rule behind `polarOrder`, and the reader's polar answer. Outside the cluster: `docs/meta/design-decisions.md` (D-31) and `docs/meta/unassigned-reserved.md`, batched at the story's end.

## Definition of Done

- Decisions 1 (c) and 5 (a): the same polar word twice insists, and two different words read as stacked acts, on the pages, in `src/grammar/questions/polar.ts`, the parser rule behind `polarOrder` and the reader's polar answer.
- Decision 2 (a): the mention marker's adjacency is taught with its reason, with no reading change.
- Decision 3 (a): short replies are stated by owner, the seam word dropped as speaker-owned, with no reading change.
- The notes and anchors of `src/grammar/spans/words.ts` and `src/grammar/fill-ask.ts` follow the pages.
- `design-decisions.md` (D-31) and `unassigned-reserved.md` record the changes.
- `npm run engine-diff -- --diff` shows only the readings the settled decisions name.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
