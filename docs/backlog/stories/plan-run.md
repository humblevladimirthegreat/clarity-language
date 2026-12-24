---
{
  "epic": "plan-executor.md",
  "after": [
    "plan-rehearse"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Builds the driver, its permissions, the checked results and the record: `plan-executor.md#driver`, `plan-executor.md#permission`, `plan-executor.md#results` and `plan-executor.md#record`. It runs on the wizard world, in one program from start to end.

Effort is `xhigh` because a driver that calls twice, skips a check or logs a guess as a fact can pass every test that nobody thought of.

A plan with a wait is refused before it starts, with a line that says so. A question to the person is answered while the program runs. `plan-resume` adds the rest.

## Definition of Done

- `xstate` 5 is a dependency at an exact version, and one module makes its configuration from `PlanMachine`. Every fixture machine loads.
- The evaluator's step is one exported function that the loop and the driver both call, and `src/plan/` has no code of its own for what a step, a condition or a set does.
- The first test of `plan-executor.md#tests` passes: every way each fixture plan without a wait can go, with the same calls in the same order as the loop's own run, where the loop can run it.
- An approved plan runs its steps on silence, and a ban still stops one. The same plan with no approval makes no call on silence and asks *may I?*. A ban or a permission given or taken back between two steps holds from the next call. Each has a test.
- A code for another text and an approval from a Claude Code session are refused, each with a test. An approval stands in its run's record, and a run started without one has none, whatever ran before.
- In the wizard world, giving the magnifier to Alazun is recorded as *seen*, and opening the box as *not confirmed*. A stub tool that says *done* and changes nothing is *contradicted* and stops the run, and each of the person's three answers there has a test.
- A test shows that the plan's own sentences, or an earlier turn that states the result, never make it *seen*.
- The end names each sentence left undone with its reason, and says how many results were not confirmed.
- The record has the line for a call before the call is made. Taking a finished record through the machine again gives the same end and calls nothing.
- `readRun` reads the Ageben log made from a record, and a result that was not confirmed is not in it.
- `npm run plan -- run FILE --app wizard --approve CODE` does all this from the command line. The driver itself uses no Node API.
- `docs/meta/plan-executor.md` owns the driver, permission, results and the record.
- `npm test`
- `npm run verify -- --changed`
