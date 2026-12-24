---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-data-homes"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false
}
---
Memory cues leave the agent summaries, as decision 2 of `summaries-from-rows.md#open-decisions` was amended: a cue helps a person remember a form, and an agent has the form and its meaning in the same summary. Learners keep every cue, on the pages, the cheat sheets and the flashcards.

On a stage page a cue sits in one of three places, and each is read before it goes, since a few also state a rule:

- **A `cue` name in an order list**, which `summaries-data-homes` renders from the data (``Cue: `a` ≈ add.``).
- **A sentence of its own** in `summaries.texts` or a row's `agentText`, such as ``Cue: `l` ≈ locked, `m` ≈ maybe more.`` (`hooks.md#closed-open`), `Memory aid: forward diagonals …` (`viewpoint.md#the-eight-arrow-roots`) and `Echo: each tail consonant …` (`root-tails.md#root-tails`).
- **A part of a rule's sentence**, such as `(cue: a joker stands in for any card)` (`knowing.md#when-unsure`) and ``cue: `ao` ≈ add, ranked upward`` (`discourse-hooks.md#discourse`): only the cue goes, and the rule stays.

The pages with no rows keep their hand-written summaries (decision 3). A search on 2026-12-24 found memory cues in one of them, the Claritish lesson `allowed-required-agreed.md` (*≈ law*, *≈ mouth*, *≈ read the room*), and they go there by hand. *≈ lasting* and *≈ right now* in the other lessons say what an ending means, so they stay.

**Rule or cue.** What tells an agent which form to write, or what a form means, is a rule, whatever it is called, and it stays, without the cue label. In `tag-pronouns.md`, *memory aid: `u` first, otherwise `a` before `o` before `e`* is the order the vowels are written in. Where a cue names a rule the summary states nowhere else, the rule stays as a sentence of its own. When it is unclear which one a sentence is, it stays.

**What stays as it is:**

- `knowing.md#ending-traits`: its sentences are marked *a learning aid* in their `why`, but they say what an ending predicts, and the user chose to keep the one on the exceptions.
- `root-tails.md`'s *no grammar rule depends on the tail*, which is a rule.
- The mnemonics of `ewem` and `ewel` in `data/lexicon-overlays.csv`, as `summaries-data-homes` left them: the user chose not to bring back the separate ones.
- *Cue* in the summaries of `introduction.md`, where it explains a table column, and of `say-reasons.md`, where it names a reason.

There is no review park: the user settled this when the story was asked for.

## Definition of Done

- No agent summary holds a memory cue, on a stage page or on a page with no rows: a labelled one (*Cue*, *Cues*, *Memory aid*), one inside a rule's sentence, or an unlabelled one whose `why` calls it a memory aid.
- Each rule that a cue sentence stated is still in its section's summary, without the cue label.
- The `cue` home is gone: the `cue` kind of `HOME_KINDS` (`src/grammar/summary-homes.ts`), the `cue` kind of `NOISE_KINDS` (`src/grammar/types.ts`), `src/grammar/data-cues.generated.ts` with the part of `scripts/grammar-sets.ts` that writes it, and the cue count of `npm run grammar-rows -- --summaries`.
- A `cue` field of a form table member that nothing reads any more is removed; the `cue` column of `data/closed-words.csv`, `mnemonic` in `data/lexicon-overlays.csv`, and every cue a page, a cheat sheet or a flashcard shows are unchanged.
- `npm run lint:agent-summaries` fails a stage page summary that holds a labelled cue, with a test for a summary that has one and one that doesn't.
- [Agent summaries](../../meta/grammar-docs.md#agent-summaries) says a summary holds no memory cue, and the table of homes in [owned summary text](../../meta/grammar-tables.md#owned-text) and the *Homes of summary text* line of [what a row holds](../../meta/grammar-tables.md#rows) no longer name cues.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
