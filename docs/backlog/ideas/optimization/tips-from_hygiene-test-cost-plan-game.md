# Tips from hygiene-test-cost-plan-game

**Status:** IDEA, 2027-01-01 (retro of `hygiene-test-cost-plan-game.md`).
**Related:** [the full check](../../../meta/full-check.md), [testing](../../../meta/testing.md), [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs)

Two phases, no subagents: 3.2M weighted tokens, $9.42, 63 minutes. The effort (`high`) fitted: the owners chose how to make each test cheaper, and no decision or phase was redone. Savings are estimates.

## Problem

Token findings:

2. **P2 made `quest-model.ts` faster, then found that its slow test was not needed** (high confidence on the cause, medium on the amount). About 75k weighted tokens and 2 minutes were avoidable.
   - Calls 36 and 37 profiled and changed the model. Call 38 then read `src/game/lint.ts`, where `lint game` runs the same reachability check in every build. Call 39 undid the change, and the test was deleted.
   - One `grep` for the callers of `checkReachability`, before the profile, would have shown it.

Time findings:

4. **Full runs were used to time a few test files** (medium confidence). About 7.5 critical-path minutes were avoidable.
   - P1 call 9 ran the whole suite with `--no-cache`, then the hygiene check, to time ten files: 5.5 minutes with nothing beside it. `npm test -- --times` on the ten files should take about a minute.
   - P2 call 53 ran a second full `verify` (2.7 minutes with its lints), since two tests took 0.6 s and 0.5 s in the first. Call 22 had already timed one of them at 935 ms alone. The owner changed its file after that and did not time its tests again before the `verify`.

Not findings: the three closed files P2 read (4k tokens), all of which it had to edit for its own full check; and C3's growth ratio of 14.2, which is high because P2 read C3's files during C2 (calls 25 and 26).

## Sketch

2. **For finding 2:** in `.runner/agents/phase-owner.md`, a sentence: before you profile or speed up what a slow test calls, `grep` for its other callers, since a lint of the build may run the same check, and then the test can go.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that sped up code for a slow test which a lint or another test already repeats`
   - **Probe:** `phase-owner: bash /--cpu-prof/`
4. **For finding 4:** a warning in `scripts/hooks/edit-advice.mjs`, shown once, when a command runs `npm test -- --no-cache` with no file: to time files you can name, run `npm test -- --times FILE…`, and run it again after your last edit of them, before the full `verify`; a test near 0.5 s there can pass it in a full run. Its test uses the command of P1 call 9.
   - **Confidence:** medium
   - **Tier:** `needs-user: the edit-time hook's text reaches the agent with the call's result, so this warning would come after the full run it is meant to prevent (the fault for which OPT-194 was replaced); it needs an earlier trigger, or the --times mark of the open question`
   - **Probe:** `phase-owner: bash /npm test -- --no-cache/` or `phase-owner: bash /npm test -- --times/`

## Open questions

- **Where should finding 4's fix go?** The warning reaches only an owner that types `--no-cache`. The other choice is for `npm test -- --times` to mark each test over about 0.35 s, which would also have helped P2, but changes what the command prints. **Recommendation:** the warning first (medium confidence).
