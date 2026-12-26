PARKED
- Done: four of the five wrong answers are fixed, with tests in `src/interpret/solve-small-readings.test.ts`: D1 (a date and a time), D2 (*does the same with*), D3 (one of a title) and D5 (how long a sake lasts). Their marks are off `KNOWN_BREAKS`. D4 (*from X to Y*) is not built and waits on the decision below; its mark stays, so D6 is open too.
- Incidents: D4 contradicts the page it cites, so the owner did not build it; C1 was built meanwhile, since nothing in it rests on the answer. The preflight handoff was committed before `handoff-check` passed (the Done ids were missing from *Clusters left*), fixed in the phase's last commit. Beyond the story: a denied `-ln` name (`zalazun dazozoln vayebel vul.`) was taken for the named one, fixed in its own `follow-up` commit, and a date's zero-padding no longer matters (`h_#09,07` is `h_#9,7`).
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open`. `solver-laws -- --jobs 9`: 0 new breaks, 1 known (D4's). `truth-check`: 0 new differences. `claims -- --solver` and `word-test`: 0 failures. `sweep -- --diff`: no change.
- Inefficient: the long solver checks were started before the `-ln` fix, then stopped and started again; two wide greps over `docs/` returned far more than was needed.
- Same fix again: none
- Approach check: none
- Resized: none; the map's forecast is the story's size of 2. No other story of the epic is like this one.

## Open decisions

1. **Whether the split *from X to Y* follows from the one-unit form.** The story asks that `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` stop answering *yes*, and cites `digit-strings.md#time`. That section says the opposite: "With one verb, the two halves may also sit on either side of it, as two extra nouns", and it gives both sentences the English *Azozon walks from 9:00 to 17:00*, as its practice answer does again. The requirement came from sorting the breaks of the laws, where the row `reading.fromTo` has the two as a `differ` pair. With places the split form is *toward* (`zazozon ul blezahol vowurol oel bledavol.`, *from a station toward a train*), and going from X on to Y is still going toward Y, so the *yes* in this direction holds there too.
   - (a) Keep the *yes*. The pair becomes an exception of the law `differ` that quotes the page, a solver test holds the answer, and the story's item is reworded to say so.
   - (b) Make it *unknown*, as the story says, and change `digit-strings.md#time` and its practice answer so that the split form no longer has the same English.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The page teaches the two as two ways to say one thing, so a learner who asks one after the other should hear *yes*; (b) takes a natural word order away from times for no stated gain. It is medium, since the row and the story the user approved both have the two apart.
