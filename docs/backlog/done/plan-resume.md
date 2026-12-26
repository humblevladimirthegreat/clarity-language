---
{
  "epic": "plan-executor.md",
  "after": [
    "plan-run"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Builds `plan-executor.md#stops`: a run that waits, asks, loses a call or dies, and goes on later from its record.

Effort is `xhigh` because the failure it guards against, an act done twice, shows in no result.

## Definition of Done

- `npm run plan -- resume RECORD` goes on from a record, with `--answer` for the person's reply in Ageben. The wizard world is kept in a file beside the record, so a run in it can be resumed by another program.
- The second test of `plan-executor.md#tests` passes: each fixture plan ended after every line of its record and resumed gives the same calls and the same end, except at a call with no answer.
- A call with no answer stops the run and never starts a backup, with a test for a timeout, for a record that ends at the line before a call, and for a lost connection. The adapter's result has a field for it, and the conversation loop's words to the person stay as they are.
- A call that may be repeated is made once more and then stops the run. The binding key that says so is described in `docs/meta/generic-ui.md`, and a tool with a server's hint alone isn't repeated.
- Each of the person's three answers at such a call has a test.
- A step that waits doesn't hold up a step beside it, for a time, an event and a question.
- Each kind of time that the plan reader accepts has a clock time, in the person's time zone, with tests across midnight and a change of clocks. `check` shows it. The hours for times of day are one table, described as a setting.
- A wait for an event is asked at the start, each minute and at each resume, and fails at its deadline.
- With only waits of more than a minute left, the program ends and prints when to resume. Resumed too early, it says so and changes nothing.
- A second program on the same record is refused.
- `plan-run`'s refusal of a plan with a wait is gone.
- `docs/meta/plan-executor.md` owns stopping, resuming and the wait times.
- `npm test`
- `npm run verify -- --changed`
