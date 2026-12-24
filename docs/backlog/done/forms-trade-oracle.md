---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`: what keeps `npm run engine-diff -- --forms FILE` from passing the trade of `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS`, whose candidate file is `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`. The engines themselves carry the trade: with the first gap bypassed by hand, all 205,091 recorded cases are the same and none is changed, lost or gained.

- **The check before the build refuses it.** 35 members are refused as *taken*, each by its own host root: *closed.pronoun.speaker: taken (root uwe (microphone))*, *overlay.phasal.alreadyLasting: taken (root ave (hatch))*. `lexiconCollision` (`scripts/lib/design-search/form-space.ts`) calls a spelling taken when it is a published root and an ending. An overlay sense or a pronoun is always spelled as its host root and an ending, so any new ending for it is "taken" by the root it already sits on. The tree's own spelling escapes only because a live cell is never checked.
- **The sweep respells an English gloss label.** 3 of its 21,319 placements are *changed*: `zahelan vehohel aer.` after a sentence with the hook `on` expects `ol.it` and gets `on.it`. The label is the English *on* of the hook `ael`; the expected side (`forward`, `judged` in `scripts/lib/design-search/oracle.ts`) takes it for the word `on`, which moved to `ol` in the same text.

## Definition of Done

- A member hosted on a root (an overlay sense, a pronoun) isn't refused for its own host root when its ending moves, and still is for another row's root or compound. A test holds both.
- The expected side of a verdict respells the forms and name labels of a gloss and never its English labels. A test holds the `on.it` case.
- `npm run engine-diff -- --forms FILE` passes the candidate above with no undeclared change, on an unpatched tree.
