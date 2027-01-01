# A sake word of two sakes

**Status:** IDEA, 2026-12-31. Sent on by `rulings-stances-and-viewpoint`, phase 1, since its audit found that it touches a psychological theme, so it is the user's.

**Related:** [the parts of a sake word](../../../grammar/beginner/sakes.md#word-shape), [several sakes](../../../grammar/intermediate/for-a-sake.md#attachment-sites), [purpose: sakes](../../../grammar/purpose.md#sakes-gratitude-and-oughts); code `word.xFamily.sake` in `src/grammar/sakes/core.ts`, the sake checks of `enforceWord` in `src/parse/enforce-word.ts`.

## Problem

`zewal guwaxawethal.` parses, glossed `g-competence-x-relatedness-met-lasting`: two sakes joined with `x` in one word, with one stance vowel and one ending for both. No page teaches it. A learner who builds it can't look it up, and a listener can't tell whether both sakes are met or only the last.

The sake page already describes the word without it: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." For several sakes, `for-a-sake.md#attachment-sites` has the learner write several words, "one sake each" (`guwathal gawethal`).

## Sketch

- **(a)** The parser refuses the word, as open. Its error says to write two sake words or a join, and `unassigned-reserved.md` gets the spelling. Two sakes then always take two stances, which is what telling sakes apart is for.
- **(b)** The word stays, and `compounds.md` says which sake the stance is about: both, or the last one.

## Open questions

1. **Which side changes?** (a) or (b) above. **Recommendation (medium):** (a). The one ending gives one stance to both sakes, and the sake page gives a sake word one sake root. The refill picked (a) too.
