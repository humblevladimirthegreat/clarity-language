# Tips from solver-wrong-answers

**Status:** IDEA, 2026-12-25 (retro of `solver-wrong-answers.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Eight phases, no leaves, three short `Explore` readers: 19.1M weighted tokens, $52.94, about 336 minutes of phases, all on the critical path. The effort (`xhigh`) fitted: the story settles solver encodings, where a mistake can take away right answers unseen. Savings are estimates.

## Problem

Tokens:

2. **A restart the launch prompt did not name: about 120k avoidable** (medium confidence). The machine restarted during P4 (`d6f84464`), and the next launch said nothing of the 14 changed files it left. P4's second owner (`aac42b10`) spent calls 7 to 18 finding whose edits they were, from the queue's files, the lost session's transcript and a whole diff (19k tokens, 111k of carry). About 60k would have done with the restart and its files named.

## Sketch

2. **For finding 2:** no new fix. `docs/backlog/follow-ups.md` holds it (`solver-wrong-answers`, phase 4): the launch passes `--ended` when the worktree holds uncommitted changes and the phase has no report.
   - **Confidence:** high
   - **Tier:** needs-user: it changes the runner's machinery, and it is already a follow-up

## Sizes

The first estimate was 2, a retro raised it to 5, phase 1's map kept 5, and the story ran 8. The map paired C2 with C3 and C6 with C7, but each cause of a wrong answer took a context of its own: a cluster sized at about 80k grew by 240k to 390k.

- `solver-truth-pairs`: 2 to 3. It sorts each difference between pairs of rules to its cause against the pages, the cost that ran over here. Below the ratio's 8, since a cause that needs more than a small change becomes a story.
- `every-day-and-per-day`: 2 to 4. It settles solver encodings for a time after a restrictor and beside a divider, then teaches them on several pages with drills and helper cases. C5, the like cluster here, took a phase for the solver part alone.
- `solver-laws`: left at 2. It was raised from 1 for this same cost, and a break it does not fix becomes a story.
- `solver-truth-rest`: left at 6. It judges rows from their sections and hands on what it does not fix, and 6 was set for that.
- `event-roots-walking-walks`: left at 2. It builds one stated rule and fills one column.
- The other open stories: left alone. By their part lines, none settles solver answers against the pages one cause at a time.
