# Tips from the run of `solver-word-test.md`

**Status:** IDEA, 2026-12-24
**Related:** `docs/meta/procedures/conducting.md`

The run took 5 phases against a first estimate of 2: $24.10, 7.9M weighted tokens, about 130 minutes of phase time, no subagents. Token figures are carry in weighted tokens, summed from `token-report`; "should have cost" is an estimate.

## Problem

3. **A long list sorted by eye before the engine was asked: about 110k, should be about 40k (70k avoidable, low confidence).** P2 printed the open kinds and 240 glosses (calls 20, 21 and 36), and P3 the stand-in and join swaps by sentence (calls 14 and 28). P3 then had the solver answer every swap both ways (calls 22 to 26) in about 15 seconds, by its report, and that sorted most of them.

## Sketch

3. **Ask the engine first (finding 3).** A sentence in `docs/meta/procedures/conducting.md`, where it covers bulk work: before sorting a long list of examples by hand, count it by kind and have the solver or the parser answer every item in one script, then read only what that leaves open. Confidence: low.
   **Tier:** deferred: a later retro finds another owner that printed a list of over 100 examples to sort by hand before a script asked the engine about them

## Sizes

The first estimate was 2, phase 1's map said 4, and the story ran 5. The cost was a hand judgment with a page quote on each kind of word, which the epic had counted as 148 removals.

- `solver-wrong-answers`: 2 to 5. The table of known wrong answers grew from 13 lines to 39, and most need a solver encoding settled against a page. Phase 1's owner judged it alike too.
- `solver-truth-rest`: 3 to 6. It judges each of about 90 solver rows from its quoted section. Below the ratio's 8, since `solver-truth-check` builds the machinery first.
- `solver-laws`: 1 to 2. It runs over every example and sorts each break into a quoted exception, a fix or a story, but over fewer items, so below the ratio's 3.
- `solver-truth-check`: left at 3. Its cost is building the checker, for a short named list of words.
- `solver-truth-pairs`: left at 2. A script finds and counts the pairs, and the differences are grouped by cause.
- `claims-beginner`, `claims-intermediate-first`, `claims-intermediate-rest` and `claims-advanced`: left alone. They judge sentences by hand too, but their epic was written from a trial that counted those sentences.
- The other open stories outside the epic: left alone. By their part lines, none sorts a long list against page quotes to build a check.
