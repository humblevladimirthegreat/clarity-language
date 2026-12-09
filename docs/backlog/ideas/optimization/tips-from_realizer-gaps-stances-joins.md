# Tips from the run of `realizer-gaps-stances-joins.md`

**Status:** IDEA, 2026-12-09

**Related:** [brief.ts](../../../../scripts/brief.ts), [planning.md](../../../meta/procedures/planning.md#the-plan-section), [conducting.md](../../../meta/procedures/conducting.md#commits)

This was a queue run, $12.62 and 3.9M weighted tokens in all. Planning took 7 min and $4.27, and P1, P2 and P3 took 14, 14 and 15 min ($2.08, $3.22, $3.05). Planning was clean: its seven research units ran in one message, and the plan check passed on the first commit. The three phases were the fewest the file overlaps allowed (U2, U5 and U7 all edit `claim.ts`). Workers ran about 4 min per phase, scoped verifies included. The longest gaps were waits on running workers. One cause reaches the token threshold, at about 5 critical-path minutes as well.

## Problem

1. **The plan's after-merge checks ran several checks twice** (about 75k weighted tokens, about 5 critical-path minutes). `### Checks` in the plan told each conductor to do four things that repeat a check or cannot work:
   - run `round-trip -- --check` and `--variants --check` right after `--lower` and `--variants --lower`, although `--lower` makes the same comparison ([conducting.md](../../../meta/procedures/conducting.md#commits), step 3)
   - run `npm test -- src/realize` before the full check, which runs that suite anyway
   - run one full `verify -- --allow-generate`, although the plan itself said the build dies without `vue-tsc` and it would print a 10 s PASS that checks nothing
   - in P3, run `verify --since 9d75da3d1` both before and after the S1 style tail. conducting.md puts the tail before the phase's one verify.

   Where it happened:
   - P1, conductor `4afd3cbe`: calls 23-24 (0.9 min), 26 (0.3 min) and 27 (0.3 min)
   - P2, conductor `9785aa68`: calls 34 (0.7 min) and 36 (0.2 min)
   - P3, conductor `046f3e57`: calls 27-28 (0.7 min), 30 (0.2 min), 31 (0.2 min) and 32 (1.4 min, flagged `rerun` against call 37)

   That makes 10 extra API calls at 7-9k weighted each (about 75k), and about 4.9 min on the critical path, since the conductor waits for each check. Each phase should have run `--lower` (both kinds), then `verify --since` and `npm test` (the substitute the plan names for a build that dies), with the tail before them. The conductors followed the plan as written. The planner added these steps beyond what `planning.md`'s checks bullet asks for. That bullet already rules out `npm test` before the full verify, but it does not cover `--check` after `--lower` or the place of the tail.

## Sketch

1. **A `checks` warning when a plan's checks run something twice.** In `scripts/brief.ts`, read the plan's `### Checks` section once per run and add the warning `checks` to the phase's brief lines when either of these holds:
   - a step runs `round-trip -- (--variants )?--check` after `--lower` of the same kind
   - a step runs `npm test --` before the step that runs the full `verify`

   The warning text names the rule ([conducting.md](../../../meta/procedures/conducting.md#commits), steps 3 and 6). The plan check already shows brief warnings to the planner before its commit, so the planner drops the step. A test in `scripts/brief.test.ts` uses this plan's two Checks lines. That is about 30 lines plus the test. It is advisory: it changes no output that other code reads. Confidence **medium**: the two patterns are the ones in this plan. The tail-then-reverify order is left to the wording below, since a regex over prose would misfire.
   **Tier:** unattended · **Probe:** `bash /round-trip -- (--variants )?--lower/`

2. **Planning wording.** Add one sentence to the checks bullet of [planning.md, the plan section](../../../meta/procedures/planning.md#the-plan-section): *the after-merge checks are conducting.md's commit order and add no step to it: no `round-trip -- --check` after `--lower`, the tail before the phase's one verify, and, when the plan already knows the build dies, only the substitute check, not the full verify first.* Confidence **medium**. This is procedure wording about which checks a plan names, which none of the unattended kinds covers. It also drops a step a plan would otherwise run, which reads close to *skips a check*.
   **Tier:** needs-user: procedure wording on which checks a plan names, outside the unattended kinds · **Probe:** `report /verify --since.*before and after/i`

## Open questions

- **Tool or wording?** Sketch 1 catches two of the four repeats mechanically and stops them at plan check. Sketch 2 covers all four but relies on the planner reading it. **Recommendation:** both. Apply sketch 1 now, and leave sketch 2 to the user. **Confidence:** medium.
- **The doomed full verify** goes away once the shared `node_modules` has `vue-tsc`. Three follow-ups already log that (the `runner-fixes.md`, `run-stats-schema.md` and `markup-next-index.md` items). This retro adds no item for it.

## Ledger watch

OPT-025: not exercised, the matched verify-log greps (U1, U3, U6) looked for the 16 `lint ageben` keys, not for a `no verdict` sentence
OPT-026: not exercised, no runner session in this run-queue run; the planner and conductors read procedure pages in slices
OPT-042: helped, the note printed in 5 of 7 unit verifies (U3, U4, U5, U7, S1). U4, U5, U7 and S1 moved on with 0 extra calls. U1 and U6 piped verify through `tail -15`, which cut the summary and the note off the top. They and U3 spent 3, 2 and 2 calls on it (about 32k weighted), against about 135k across 5 agents in the run before
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
