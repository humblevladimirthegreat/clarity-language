---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-retie-gaps-2"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-25 by the trial of `forms-tree-trade-trial-2`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: the join of a dictionary compound, which no trade of the endings moves. The idea `compound-joins-follow-their-ending.md` describes the problem and sketches the change; this story takes it over. The rule is taught in [dictionary compounds](../../grammar/beginner/compounds.md#dictionary-compounds).

`src/flashcards.test.ts` fails on the traded tree (*shows a compound's parts with each root's concrete gloss*, *erula (rain) + l + ogoba (coat)*), as it did at the last phase of `forms-trade-source-text`. The rows of `data/lexicon-compounds.csv` spell the join letter out in their `join` and `stem` columns, and the respeller reads a listed stem as one root, so after the trade the page teaches that a left root keeps its ending `-n` while every listed compound still has `l`. `docs/meta/procedures/retie.md#closed-forms` lists it under *Not respelled*.

## Open decisions

1. **Does a compound's join move with its ending?** The page says that the join is the left root's own word ending, and the data holds it as a letter of its own.
   - (a) Yes. The `join` column names the ending by its job (`concrete`, `abstract`), the stem is spelled from it, and the closed-form retie moves each stem whose join moved, on the pages, in sources, gloss text and packs.
   - (b) No. A join is a letter of its own that happens to match an ending today, the page teaches it so, and the test takes the letter from the row.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). A learner who knows the endings can read a join with nothing more to learn, and (b) gives that up. The cost of (a) shows only under a trade: `n` is also a kind consonant of a [tail suffix](../../grammar/advanced/tail-suffixes.md), so the splits of the listed stems must be checked again.

   **User decision (2026-12-25):** (a). A learner who knows the endings can read a join with nothing more to learn, and (b) gives that up. The cost of (a) shows only under a trade: `n` is also a kind consonant of a [tail suffix](../../grammar/advanced/tail-suffixes.md), so the splits of the listed stems must be checked again.

## Definition of Done

- Decision 1 is built. Under (a), after a trade of `concrete` and `named` is committed and retied, each dictionary compound's stem holds the join its ending now has, on the pages and in the data, `src/flashcards.test.ts` passes, and a stem that another word's split then takes is named by the retie. Under (b), the page and the test state the join as its own letter.
- A test holds it, and `docs/meta/procedures/retie.md#closed-forms` says what moves.
- The idea `compound-joins-follow-their-ending.md` is deleted.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
