---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-async-host",
    "generic-ui-gate"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The generic host of `generic-ui.md`, over an in-process stub adapter with two stub applications: manifests and their bindings, the handle rule, what each statement kind does, and the host's half of the gate for the person's own commands. Resolving a described role is `generic-ui-resolution`'s, and two applications on one root `generic-ui-two-applications`'s.

## Definition of Done

- A manifest in the shared line format and its binding sidecar load into a host whose handlers come from `readActions` records, with no verbs of its own (`generic-ui.md#manifests`). A binding with no record, or a record with no binding, is refused when the manifest loads, naming it.
- A value marked as one application's handle passes only to that application; otherwise the turn is `beyond`, naming the step a planner would add (`generic-ui.md#manifests`).
- Each statement kind does what `generic-ui.md#kinds` says: a test per row, the scenario row running the evaluator's `plan` and no handler.
- A command the person gave runs unless the check gives *forbidden*, and a standing order's body counts as the person's command (`generic-ui.md#the-gate`). A test for each.
- The host has a name word, which the check takes as its agent.
- `docs/meta/generic-ui.md` holds what this story builds, and `AGENTS.md` has its editor-notes row, as `docs/meta/agents-md.md` allows.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run round-trip -- --check` and `npm test` pass.
