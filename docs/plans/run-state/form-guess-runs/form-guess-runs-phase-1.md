PARKED

`shortlist` ran ($58.72 of an estimated $83.13) and failed the story's rule: the weak ideas were guessed 3 of 9 times, the taught forms 5 of 25. `strong` and `possible` did not run. The results are in `docs/backlog/ideas/unassigned-audit/guess-results.md`; `00-summary.md` is unchanged until the decision.

- Incidents: the first `verify -- --since origin/main` failed, since the items test read `guess-results.md` as an audit report; `NO_REPORT` in `scripts/lib/guess-test/items.ts` now lists it. The estimate for `shortlist` was 2.4 times the story's; the cause (taught forms can't share a call, longer summaries) is in the handoff.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 473s)
- Inefficient: the dry runs of `strong` and `possible` passed the 2-minute Bash timeout; the readings of the shortlist were read at length (about 25k tokens) to find why the taught forms failed.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **What to do now that the shortlist failed its check.** The story runs `strong` and `possible` only when the taught forms are guessed more often than the weak ideas. They were not: 5 of 25 taught forms (20%) against 3 of 9 weak ideas (33%). The fault is in the comparison. A taught form is asked just before the section that introduces it, so it often holds a stem or a rule its readers had no way to know, while an idea is made only of parts already taught. The judge is sound (none of 24 known pairs wrong), and strong ideas were guessed far more often than weak ones (13 of 17). Still, that second comparison was not the check set before the run, and its groups are small. The results are in `docs/backlog/ideas/unassigned-audit/guess-results.md`.
   - (a) Make the bar fair, then check again. This story changes the command so that `shortlist` compares the ideas only with taught forms made of parts that earlier sections teach, and runs it again. The replies on the ideas are recorded, so only the new taught forms are paid for: at most about $60 by the estimator. `strong` and `possible` run only when it passes the same rule.
   - (b) Run `strong` and `possible` now, with no taught bar. The estimates are $147 and $165; `shortlist` cost about 70% of its own. The ideas are then ranked only against each other.
   - (c) Stop here. The story lands with the results of `shortlist` alone, and the 705 other ideas stay untested.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (a). It costs about a fifth of the two larger sets, and it tells you what share of guesses is good for this language, which (b) never does. (b) is defensible, since strong and weak ideas already come apart. The rule for passing stays as written, so a second failure would end the paid runs.
