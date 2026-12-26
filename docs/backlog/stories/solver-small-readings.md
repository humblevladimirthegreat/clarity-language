---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-laws"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Fixes four wrong answers of `solver-testing.md#laws`, each a reading the solver writes as another one, and keeps a fifth answer that the page turned out to support.

## Definition of Done

- A date and a time: `h_9 zazozon vowurol.` ? `h_#9 zazozon vowurol.` is no longer *yes* (`digit-strings.md#time`), with a solver test.
- *Does the same with Azozon* and *does too*: after `zazozon vehohel. zalazun vehoher.`, `zalazun vazozor.` is no longer *yes* (`resume-sense.md#resuming-in-a-different-role`), with a solver test.
- One thing a title names and the title: `zalazun d@<iPhone> vayebel.` ? `zalazun d^@<iPhone> vayebel.` is no longer *yes* (`spans-as-words.md#one-of-a-title`), with a solver test.
- *From X to Y* as one unit: `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` stays *yes*, and so does the other direction, since `digit-strings.md#time` gives both one meaning (the user's decision below): a solver test holds it, and the pair is an exception of the law `differ` that quotes the page.
- How long a sake lasts: `zanal guwathal.` ? `zanal guwathar.` is no longer *yes* (`sakes.md#time-horizon-endings-on-met`), with a solver test, and so with `guwathur` and `guwathul`.
- The marks of this story come off `KNOWN_BREAKS` (`src/solver-laws/lists.ts`), and `npm run solver-laws -- --jobs 9` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **Whether the split *from X to Y* follows from the one-unit form.** The story asks that `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` stop answering *yes*, and cites `digit-strings.md#time`. That section says the opposite: "With one verb, the two halves may also sit on either side of it, as two extra nouns", and it gives both sentences the English *Azozon walks from 9:00 to 17:00*, as its practice answer does again. The requirement came from sorting the breaks of the laws, where the row `reading.fromTo` has the two as a `differ` pair. With places the split form is *toward* (`zazozon ul blezahol vowurol oel bledavol.`, *from a station toward a train*), and going from X on to Y is still going toward Y, so the *yes* in this direction holds there too.
   - (a) Keep the *yes*. The pair becomes an exception of the law `differ` that quotes the page, a solver test holds the answer, and the story's item is reworded to say so.
   - (b) Make it *unknown*, as the story says, and change `digit-strings.md#time` and its practice answer so that the split form no longer has the same English.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The page teaches the two as two ways to say one thing, so a learner who asks one after the other should hear *yes*; (b) takes a natural word order away from times for no stated gain. It is medium, since the row and the story the user approved both have the two apart.

   **User decision (2026-12-26):** (a). The page teaches the two as two ways to say one thing, so a learner who asks one after the other should hear *yes*; (b) takes a natural word order away from times for no stated gain. It is medium, since the row and the story the user approved both have the two apart.
