---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-flip"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "language",
    "tooling",
    "learner"
  ]
}
---
Step 3 for the noise kinds that rows and inventories can hold, as designed in `summaries-from-rows.md#step-3-a-home-for-each-kind-of-noise-decision-2` (decision 2 of `summaries-from-rows.md#open-decisions`): readings and meanings, memory cues, advice on a choice between accepted forms, and contrasts are rendered from a home in the data, and pointers are dropped. Sound rules and lexicon notes are story `summaries-sound-lexicon`'s.

A home's wording may differ from the summary sentence it replaces. Where the summary sentence says more than its home holds, the home gains it, since the home is the source. A cue column feeds the flashcards and cheat sheets too, so a cue edit reaches learners; hence the `learner` area.

**The user's review.** Before the commit that deletes the owned text a home replaces, the owner writes the coverage report for the changed sentences under `tmp/` and parks with one decision: (a) accept the report, or (b) the sentences that keep their owned text. A sentence the user keeps stays owned text, of its kind.

## Definition of Done

- Each owned sentence of the reading or meaning kind is rendered from the row's reader note (`reader`) or from its classification key's note, and its owned text is gone.
- Each memory cue is rendered from the inventory's cue: `cue` in `data/closed-words.csv`, `mnemonic` in `data/lexicon-overlays.csv`, or a cue on a form table member, which the form tables gain where a cue is for a member they hold; the checks on those files pass, and `npm run cheat-sheet-blocks -- --write` and the flashcard tests show the cue edits.
- A construction row can state advice on a choice between accepted forms in a field beside `prefer`, as a literal: the forms, the job that picks between them, and what to do when unsure. Each owned sentence of that kind is rendered from it, and its owned text is gone.
- Each contrast with another page's form is rendered from the near miss (`advice`) of the rejection row that rules out the confusion. A contrast with no such row stays owned text on the row that teaches it, and the handoff lists those.
- Each pointer to a table or another page is dropped from the owned text.
- The review park has been answered, and each sentence the user kept is still owned text.
- `npm run grammar-rows -- --summaries` also counts the sentences rendered from each home.
- [What a row holds](../../meta/grammar-tables.md#rows) states the advice field and which home each kind renders from.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
