---
{
  "epic": "generic-ui.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Widens the host contract so a step can wait for a call out of process, and lets a step end the turn with a question that the person's short reply resumes (`generic-ui.md#host-contract`).

## Definition of Done

- `Host.handler`'s handlers and `Host.refer` may return a promise, as `verdict` may, and `run`, `evaluate`, `plan` and the standing orders await them (`generic-ui.md#host-contract`).
- A host whose members all answer at once behaves as before: the wizard's and the interpreter's tests pass with no change to what they expect.
- A refused step whose handler answers later still stops the rest of a clause sequence and starts its backup: a test with a handler that resolves after a delay.
- A step can end the turn with a question to the person, *which application?* or the permission check's *may I?*, beside `refer`'s `several` and its *which one?*: a test for each.
- The person's short reply to any of the three resumes the command it stopped, and a turn that does not reply to it drops the command: a test for each.
- `docs/meta/interpreter-hosts.md#the-host` states the contract as built.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run round-trip -- --check` and `npm test` pass.
