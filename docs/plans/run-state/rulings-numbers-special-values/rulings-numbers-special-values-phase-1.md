PARKED

Phase 1 was the preflight only: the repro of items 11 to 19 ran (one `rejection-of`, one `parse.mjs`, one `reading.mjs` call), the work map and the open decisions are in the handoff (`docs/plans/active/rulings-numbers-special-values.md`, commit `d77861055`), and no row, page or engine file changed. One decision is the user's; seven are the owner's (O1 to O7 in the handoff, each with a recommendation), left for the phase that builds C1.

- Already settled: item 12 (every `±0eK` accepted and taught, D-94) and item 19's `x#_e` (rejected, `number.reserved.labelStackReversed`, D-92).
- Incidents: item 13's rule 1 has no page sentence left to cite (*Only amounts take the engineering null `±0e-1`* left `special-values.md` in `ea7a89826`, 2026-12-09), and items 11 and 13 give a rank's `0eK` readings that `generations.md` does not; parked on it. The handoff check failed once on Done-id ranges in **Clusters left** (`D2 to D9`); fixed before the commit. No ledger line yet.
- Checks: `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 19 test files; 79s)`; baseline and `engine-diff` record saved at `f88ab8849`.
- Inefficient: about 3.8k tokens of `special-values.md` read to weigh the decisions, which the next owner reads again; six single-lookup turns that could have been chained.

## Open decisions

1. **A rank with a zero mantissa and an exponent with digits (items 11 and 13).** The story has item 13 reject `g#0e-1` by rule 1, and item 11 allow `g#0e0` with the zero-to-the-ones-place reading. Rule 1 needs a page sentence that rules the form out, and the one the item rests on (*Only amounts take the engineering null `±0e-1`*) left `special-values.md` on 2026-12-09 with the engineering null itself (D-94), so no sentence rules `g#0e-1` out. And on a rank an exponent with digits is a generation, not a place (`generations.md#generation-counting`), so neither form reads as zero to a place: both compose as the zeroth member of generation K, `#0` being *numbered zeroth, still a place in the series*. The parser accepts every `g#0eK`.
   - (a) Every `#0eK` stays accepted with the generation reading: `g#0e0` is the zeroth of the current generation and `g#0e-1` the zeroth of the generation above. Both become accept witnesses of `number.exp.zero`, `special-values.md#zero-exponent` gains a sentence that sends a rank's exponent to generations, the hand entry *Ordinal `#0e0`* goes, and item 13 rejects nothing.
   - (b) Only an amount takes a zero mantissa before an exponent with digits: every `#0eK` (`g#0e0`, `g#0e-1`, `g#0e3`, `x#0e1`) is `closed` under a new design decision and rejected, item 11's `g#0e0` with them.
   - (c) The story's letter: `g#0e0` is `allowed` and `g#0e-1` is rejected, with a rule stated for which exponents a zero rank takes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A learner who knows the generations page and `#0` reads `g#0e-1` with no new rule, and no page gives a cost for the form; (b) and (c) each add an exception the learner must learn, and (c) has no rule behind where it draws the line.
   **Settled by:** whether a zero-numbered member of a generation is wanted at all (a version 0 one level down, a point 0 under the current point); if it is not, (b) is the one consistent rejection.
