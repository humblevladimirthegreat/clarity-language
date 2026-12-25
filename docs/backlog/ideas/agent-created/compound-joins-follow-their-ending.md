# Dictionary compounds: the join letter follows its ending

**Status:** IDEA (2026-12-25). Found while building `forms-trade-source-text.md` (phases 3 and 4).

**Related:** [dictionary compounds](../../../grammar/beginner/compounds.md#dictionary-compounds), [closed forms](../../../meta/procedures/retie.md#closed-forms); data `data/lexicon-compounds.csv`; code `src/forms/respell.ts`, `src/flashcards.ts`.

## Problem

The page says that the left root of a dictionary compound keeps its own word ending, and that this ending is the join: **-l** for the everyday sense, **-m** for the abstract one. The 785 rows of `data/lexicon-compounds.csv` spell that letter out in their `join` and `stem` columns. When a design change gives `concrete` another spelling, `npm run retie-docs -- --forms` respells every ending and the page's own `-l`, but no join: the respeller reads a compound's stem as one root. The page then says something its own examples deny, a learner can no longer read the left root's sense from the join, and the flashcards stop showing a compound's parts (`src/flashcards.test.ts`, *shows a compound's parts*).

## Sketch

The `join` column names the ending by its job (`concrete`, `abstract`), and the loader spells the stem from it, as the form tables do for a member made of parts. The closed-form retie then moves each stem whose join moved, in the pages, sources, gloss text and packs, as it moves a hook compound.

## Open questions

1. **Does a join move with its ending?**
   - (a) Yes, as above. The page's rule stays true after any trade, and a trade that would break the shape of a dictionary word shows it: `n` is also a kind consonant of a [tail suffix](../../../grammar/advanced/tail-suffixes.md), so the splits of the listed stems must be checked again.
   - (b) No: a join is a letter of its own, which happens to match an ending today. The page then teaches it as such.

   **Recommendation (medium):** (a). A learner who knows the endings can read a join with nothing more to learn, and (b) gives that up.
