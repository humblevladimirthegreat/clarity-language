# Open-cell readings: follow-ups

**Status:** IDEA, 2026-12-01. The plan shipped in four phases (2026-11-25 to 2026-12-01, commits `0a82fd1`..`14b5b43`; user decisions D1 to D10 on 2026-11-25): readings for `yel` / `yul` / a call + a citation ([questions.md § fill-ask](../../grammar/beginner/questions.md#fill-ask)), `wewem` / `wewel` + a `/b/` model ([relations.md § likeness](../../grammar/beginner/relations.md#likeness), [exactly-like.md](../../grammar/intermediate/exactly-like.md)), the time bounds `huexual` / `hamxual` / `hoemxual` ([hooked-joins.md § time](../../grammar/advanced/hooked-joins.md#hooked-joins-time)), a range on a labelled landmark ([ranges.md § number ranges](../../grammar/intermediate/ranges.md#number-ranges)), the closed hinges `herol`, `thohel`, `thebel`, `thoval` ([because-and-iff.md § closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges)), the cheer `yrawul` ([special-values.md](../../grammar/advanced/special-values.md)), and *iff* respelled `thewum` (root `ewu`, 🔐); their open entries are narrowed in [unassigned-reserved.md](../../meta/unassigned-reserved.md), and each sitting's Practice drills them. No decision by agent waits for review.

## Problem

Four pieces of work were left over when the plan finished, each waiting on something outside it:

1. **Style review.** The plan's style gate (a `style-editor` pass over `npm run changed-sections -- 0a82fd1`) was to run only once `grammar-newcomer-rewrite.md` is done, so the two never edit the same pages at the same time. The run added a section (*Closed hinges*) and more than a few sentences on several pages, so the review is still owed.
2. **Closed hinges with a clause.** The realizer writes no hosted clause (`… blarl` + a clause) on a hinge yet, and a new round-trip key whose trip fails cannot be accepted in the ratchet. So *Closed hinges* teaches `herol` with a noun time (`herol blozulul`) and has no `herol blarl` + clause example. The stand-in `blarl` hinges belong to `reading-realizer.md` (U16b).
3. **A range of labelled landmarks in translation.** `al burahal g_3 oel g_5` reads right, but the translation drops the range: `Translator.detail()` translates a hook-held term with `asserted:false`, so the landmark becomes a kind name and loses its details. The realizer also writes no number with a range detail (`numberDetailLeaf` in `src/realize/numbers.ts`), so the example sits in the ratchet under `hookJob:extraNoun` and `slot:newMember`.
4. **`blrawum`** (*soon*, on special-values.md) has no Practice item: both directions there are at their caps.

## Sketch

- Style: once `grammar-newcomer-rewrite.md` is done, one `style-editor` unit over `npm run changed-sections -- 0a82fd1`, scoped to this plan's pages (relations, exactly-like, questions, causation, ranges, because-and-iff, same-role-words, hooked-joins, special-values).
- Closed hinges: when the realizer writes `[th-GLOSS | bl-that-clause]` hosted clauses, add one `herol blarl` + clause example to *Closed hinges* and accept its key.
- Range: translate a hook-held landmark with its details (touches `solve-links.lp`, `solve-lists.lp` and maybe the sweep goldens), and teach `numberDetailLeaf` the range detail.

## Open questions

- Whether item 3 belongs here or in a solver idea. **Recommendation (medium):** move it to a translator or solver idea when one is next planned, since the fix lives in the solver, not on any grammar page.
