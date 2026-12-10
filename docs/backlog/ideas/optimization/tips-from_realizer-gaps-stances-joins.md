# Tips from the run of `realizer-gaps-stances-joins.md`

**Status:** IDEA, 2026-12-09

**Related:** [brief.ts](../../../../scripts/brief.ts), [planning.md](../../../meta/procedures/planning.md#what-a-plan-holds), [conducting.md](../../../meta/procedures/conducting.md#commits)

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

1. **Planning wording.** Add one sentence to the checks bullet of [planning.md, the plan section](../../../meta/procedures/planning.md#what-a-plan-holds): *the after-merge checks are conducting.md's commit order and add no step to it: no `round-trip -- --check` after `--lower`, the tail before the phase's one verify, and, when the plan already knows the build dies, only the substitute check, not the full verify first.* Confidence **medium**. This is procedure wording about which checks a plan names, which none of the unattended kinds covers. It also drops a step a plan would otherwise run, which reads close to *skips a check*.
   **Tier:** needs-user: procedure wording on which checks a plan names, outside the unattended kinds · **Probe:** `report /verify --since.*before and after/i`

## Open questions

- **Tool or wording?** The `checks` warning in `brief` (OPT-043) now catches two of the four repeats mechanically: `round-trip -- --check` after `--lower`, and `npm test --` before the full verify. Sketch 1 covers all four but relies on the planner reading it. **Recommendation:** apply sketch 1 as well. **Confidence:** medium.
- **The doomed full verify** goes away once the shared `node_modules` has `vue-tsc`. Three follow-ups already log that (the `runner-fixes.md`, `run-stats-schema.md` and `markup-next-index.md` items). This retro adds no item for it.
