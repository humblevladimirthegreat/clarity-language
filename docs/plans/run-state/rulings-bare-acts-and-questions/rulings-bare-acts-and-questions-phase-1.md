PARKED
- Incidents: none
- Checks: none (parked at preflight before any edit; only the start baseline ran, with `--harness`)
- Inefficient: none
- Same fix again: none
- Approach check: none
- Resized: none (the map forecasts 3 phases, the story's size: C1 ~19k and C2 ~37k in one context, plus the map phase and the close)

## Open decisions

1. **How the docs lint reads a period-less span, now that it is measured.** Story decision 3 took (a), *a backticked form with no final period is a mention, checked as words only*, on the condition that a count show it leaves no sentence-shaped example unchecked. The count over `docs/grammar/` shows it stops the parse check on all 1,685 period-less spans the lint parses today: 106 whole sentences (listed in the handoff's Facts), 362 other spans with a verb or act word, 1,100 phrases, and the only page examples of `sentence.leftEdge.W` and `sentence.vpItemUnit.hCoord`. The pair refusal of decision 2 breaks only 64 of them (act-word runs led by a statement, command or prohibition word).
   - (a) As decided: every period-less span is checked as words only; the two constructions get sentence examples, and the 106 sentences go unchecked.
   - (b) Narrower: a period-less span made only of act words and polar words, with no body, is a mention and is checked as words only; every other period-less span parses as today.
   - (c) As (a), and each of the 106 whole sentences gets its final period, so it stays checked; the 1,462 other spans go unchecked.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (b). It frees exactly the act-word mentions that the pair refusal would break, and keeps every other example's parse check, so no broken example reaches a learner unseen. (a) and (c) give the learner nothing in return for the checks they drop.
