# Tips from the scope-traits-row-fields run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `scope-traits-row-fields.md` (planning 07:07 to 07:15 UTC, phases 1 to 3 07:15 to 07:47 UTC, 2026-12-08).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [brief.ts](../../../../scripts/brief.ts), [planning.md, the plan section](../../../meta/procedures/planning.md)

## Problem

The run cost about 4.2M weighted tokens: the planner 0.8M and its six research units 0.8M, the three conductors 1.4M, and the eight workers 1.2M. Planning took 7.9 minutes, and the phases 10.4, 6.1 and 15.6. The plan needed no revision or trim, and no worker needed a continuation.

One cause passed the bar, on tokens only. No time cause reached 5 minutes of the critical path.

1. **The planner merged items to clear `brief`'s `split` warning** (planner `484288e6`, calls 33 to 40, at 134k to 138k of context).
   - Its first plan gave T1 and B1 more than two items over more than one file. `brief --phase` warned `[split]` on both (call 27).
   - It then reread the plan, merged the items in five edits so that each unit has two, renumbered a cross-reference and ran `brief` again: four API calls of 18k to 20k each, about 75k weighted tokens, of which the second `brief` run (18k) was due anyway after an anchor fix.
   - About 55k was avoidable. A plan first written with two items per unit costs none of it.
   - The merge changed the item count, not the work. T1 took 36 tool calls and B1 37, both past the 25-call checkpoint, and B1 (5.4 minutes) was phase 3's slowest unit, 2.6 minutes behind C1. Neither needed a continuation, so the warning cost more than leaving it would have.

## Sketch

1. **Planner counts items before the first write.** In `.claude/agents/planner.md`, say that a unit editing more than one file outside the editor notes gets at most two items in the first draft, and that a `split` warning is answered by splitting the unit or by one clause on the unit's line saying why it stays whole (its files depend on each other), never by merging items. Confidence: **low**. This is the first run to show it, the cost is close to the bar, and two earlier planners left their `split` warnings in place and their units needed no continuation.

   **Tier:** deferred: a later retro finds another planner that spent 3 or more calls merging or renumbering a unit's items after a `split` warning

## Open questions

1. **What should a planner do with `split` on a unit whose files depend on each other?** B1's renderer, its test and the three rendered pages cannot go to units that share no file in one phase.
   - (a) Keep the unit whole and say why on its line.
   - (b) Cut it into two phases.
   - (c) Merge its items, as this planner did.

   **Recommendation:** (a), with **low** confidence. It costs no planner calls and keeps the warning honest, and B1 finished in one worker. The rule in `planning.md` is the user's, so the choice is theirs.

## Ledger watch

- OPT-003: not exercised, no `probe` warning on the planner's or conductors' brief lines; the rows units F1, F2 and F3 took 7 to 9 calls and 45k to 57k each
- OPT-011: not exercised, no conductor Bash call ran to its timeout, and all three conductor processes exited within 1 s of their report
- OPT-016: not exercised, no unit needed a continuation
- OPT-017: not exercised, no unit corrected a move target or an anchor; B1 checked its three anchors in 1 call
- OPT-018: not exercised, the planner applied nothing in the worktree, and no count from a trial was wrong
- OPT-020: no effect, the style tail S1 (a `style-editor`, told to run no verify) reworded a badge label to *takes no part* and ran no `grammar-rows --prose`; phase 3's full verify failed on it (76 s, then 3 conductor calls and 33k to find the line); B1, the one worker on judged pages, ran `--prose` after its scoped verify with 0 no verdict
- OPT-023: not exercised, the planner's 6 `brief --phase` runs and the conductors' runs each printed brief lines, never *no units to brief*
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no worker met a `no verdict` line; the phase 3 conductor spent 3 calls (46 to 48) finding one under 129 `(judged)` lines of a full verify, which the entry's `--changed` change does not cover
- OPT-026: not exercised, a queue run has no runner session
- OPT-027: not exercised, the planner and the three conductors exited 0
- OPT-029: not exercised, the planner's first brief lines had `[split]` on T1 and B1, `[realize]` on F1 and no `[large]`; no unit needed a continuation
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole; B1 read `render.ts` and `scripts/grammar-rows.ts` in ranges of about 1k tokens
- OPT-031: helped, 3 of 3 conductors ran the start save after the baseline ended, with `git status --short` first; phase 1 restored `src/generated/word-parser.js` (1 call), phase 2's save reused its record, no unit ran the engines, and no launch waited (phase 1's workers started 58 s in)
