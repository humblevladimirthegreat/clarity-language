# Tips from solver-laws

**Status:** IDEA, 2026-12-25 (retro of `solver-laws.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [the truth check](../../../meta/solver.md#truth-check), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Two phases, no subagents: 3.3M weighted tokens, $10.06, 121 minutes in the phases. The effort (`high`) fitted: the epic had settled the design, and no phase was redone. Savings are estimates.

## Problem

Token findings:

1. **The *differ* breaks were printed pair by pair three times** (high confidence).
   - P1 printed them at preflight, only to size the clusters (call 28, 36k of carry, and part of call 27, 23k). P2 printed all 251 to sort them (call 14, 27k), then those of the open rows again with their answers (call 37, 21k).
   - About 107k. Counts by row at preflight and one print with answers in P2 would have cost about 32k, so about 75k was avoidable.

Time findings:

3. **P1 ran the two full solver checks on a solver that the next phase was going to change** (high confidence on the cause).
   - Any change to the solver makes `truth-check` ask all 207,012 questions again, and `solver-laws` about 127,000, since each kept answer's key holds a hash of the solver's code (`solverKey`).
   - In P1 the truth check took 23.3 minutes at 5 jobs. The owner waited on it alone for 8.1 minutes (call 56), then ran every law for 5.7 (call 57). C3, in P2, changed the solver, so P2 ran both again (4 and 17 minutes).
   - About 14 critical-path minutes avoidable. P2's runs were needed.

Not findings: P2's second scoped check for a spelling lint (2.6 minutes), and the 3.9 minutes P1's full `verify` waited behind another story's build.

## Sketch

1. **For finding 1:** a flag `--by-row` of `scripts/solver-laws.ts` prints one line for each row with *same* or *differ* breaks: the row's id, how many pairs, and the first pair with its answers. The log keeps every pair. After this story only 19 marks are left, so it pays only when a solver change breaks many pairs.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that printed over 100 law breaks pair by pair more than once`
   - **Probe:** `phase-owner: bash /solver-laws -- [^;&|]*--law differ/` or `phase-owner: bash /logs\/solver-laws\.txt/`
3. **For finding 3:** in `docs/meta/solver.md` (*The truth check* and *The laws*) and the `interpret-tests` warning of `scripts/hooks/procedure-at-edit.mjs`: while a later cluster or phase will still change the solver, run `truth-check -- --rows ID…` and `solver-laws -- --sentences FILE` on what the change touches, and run both in full once, after the story's last solver change. The handoff says that the full runs are still to come.
   - **Confidence:** medium
   - **Tier:** `needs-user: it moves a full check from each phase to the story's last solver change`
   - **Probe:** `phase-owner: bash /npm run (?:-s )?(?:truth-check|solver-laws)/`

## Open questions

1. **How should a solver change stop asking every question again?**
   - (a) Run the full checks once a story, as sketch 3 says.
   - (b) Key each kept answer by the program the solver builds for the question, not by the solver's code, so that a change asks only the questions whose program it changed. The programs must still be built, and nobody has measured how much of the time that takes. A key that misses an input would keep a wrong answer.
   - **Recommendation:** (a) now (medium confidence), and measure the build's share before (b) (low confidence).

## Sizes

The story counts as far over because its first estimate was 1. Earlier retros had raised it to 4 before it started, and it ran 2, so the ratio's doubled sizes do not hold.

- Every open story outside the epic: left alone. By its part line, none runs a new check over the solver or settles what one finds.
- `solver-group-words`, `solver-noun-endings`, `solver-every-order` and `solver-small-readings`: left at none, since their files are not on `main` until this branch merges, and `resize` commits there. They do C3's kind of work, which fixed three faults in under a phase. Suggested sizes: 1 each for the first three, and 2 for `solver-small-readings`, whose five faults sit in different parts of the solver.
