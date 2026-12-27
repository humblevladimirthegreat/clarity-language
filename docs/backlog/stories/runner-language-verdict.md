---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-changes-anywhere"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false
}
---
Builds `separate-runner.md#verdict`: the evidence on a port to Rust or Go, and the question to the user. It writes a report and changes no code.

It is worth running once a second project has used the runner for some weeks. It can't run in the cloud, since the faults are in this machine's records.

## Definition of Done

- A report under `docs/meta/` or in the runner's repository gives each item that `separate-runner.md#verdict` lists, with how each number was measured.
- Each fault of the runner since `runner-state-table` landed is listed with its cause, and says whether Rust's compiler, Go's or TypeScript's strictest settings would have caught it.
- It says which behaviors no recording covers, and what it would take to hold a port to them.
- It recommends one course, and the user has decided. The decision is in `separate-runner.md`'s Status line. A port, if chosen, is written as an idea.
- `npm run verify -- --changed` passes.
