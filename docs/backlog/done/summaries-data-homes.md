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

## Open decisions

1. **Review of the summary sentences the data homes replace.** 353 agent-summary sentences wait to be replaced by text rendered from the data. The full list, old beside new, is `tmp/out/summary-homes-review.md` in the run worktree (`npm run grammar-rows -- --homes` writes it again). Agent summaries are read by agents, not learners. By kind:
   - Readings (146): moved word for word.
   - Advice (140): 14 the same, 126 reworded into *when → form* lines, such as "One of the ten fits → the pair; unsure → leave the pair out."
   - Cues (46): 18 the same, 28 reworded. Seven sections lose their "same root as …" cue and get the mnemonic from the data instead, for example `relations.md#exchange`: "same root as `ehal` *currency exchange*" becomes "`eham` = currency arrows swap one for another; in-exchange-for is the other side of the swap in /b/".
   - Contrasts (1): `number-roles.md#number-as-degree` takes the near miss of the row that rejects a factor there.
   - Pointers (20): dropped. Most only name a table; `numeric-derivation.md#numeric-derivation` also lists which bodies have a table of their own.

   Two things the story did not say: the reading sentences are kept out of the translation prompt, though they sit in the row's reader note; and the flashcard mnemonics of `ewem` and `ewel` (*like*, *like nothing else*) now have one wording each, where they had several.
   - (a) Accept the report: every sentence is replaced as listed.
   - (b) Keep some: name the sentences (by section) that keep their owned text; the rest are replaced.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The choices and readings all carry over and the page lints pass on the result. The main loss is the "same root as" wording of some cues, and the mnemonic that takes its place tells the same picture.

   **User decision (2026-12-24):** (b), with two of the three sentences moved into the data: replace every sentence as the report lists, but these three, which state a rule the replacement loses. (1) `thanks-and-sorry.md#saying-thanks` (`pick-sake-actually`): the `choose` entry on `link.sakeAct` gains a general pick beside its two examples, so that any other sake gives the met word of the sake the help served. (2) `numeric-derivation.md#numeric-derivation` (*Own tables only where the sense does not follow …*): it lists the exceptions to the rule, so it is not a pointer: it becomes a reader note of `word.xFamily.numeric`, word for word, in the same place in the summary. (3) `knowing.md#ending-traits` (`few-later-words`): it stays owned text, about a remark, since it says the traits have exceptions. The mnemonics of `ewem` and `ewel` stay as the branch has them.
