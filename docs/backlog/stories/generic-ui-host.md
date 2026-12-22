---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-async-host",
    "generic-ui-gate"
  ],
  "related": [],
  "effort": "high",
  "size": 4,
  "defer_until": null,
  "cloud": true
}
---
The generic host of `generic-ui.md`, over an in-process stub adapter: manifests and their bindings, what each statement kind does, resolving a described role, two applications on one root, and the host's half of the gate.

## Definition of Done

- A manifest in the shared line format and its binding sidecar load into a host whose handlers come from `readActions` records, with no verbs of its own (`generic-ui.md#manifests`). A binding with no record, or a record with no binding, is refused when the manifest loads, naming it.
- A value marked as one application's handle passes only to that application; otherwise the turn is `beyond`, naming the step a planner would add (`generic-ui.md#manifests`).
- Each statement kind does what `generic-ui.md#kinds` says: a test per row, the scenario row running the evaluator's `plan` and no handler.
- A described role resolves through one query as `generic-ui.md#resolution` says, the epic's probe among the tests: one candidate runs the command; several give *which one?*; none is `refused`, naming the description; no fitting query is `beyond`, naming what nothing yields; an input that would need a second query is not resolved.
- The description is compared with a yields question by verb root and role letter, and `match` is unchanged (`generic-ui.md#resolution`).
- Two applications on one root narrow, then ask, as `generic-ui.md#two-applications` says: a test per narrowing step, one where a tie asks which application, and one showing that a tie never runs both.
- The host's half of `generic-ui.md#the-gate`: a command the person gave runs unless the check gives *forbidden*; a standing order's body counts as the person's command; a resolution query runs only on *allow*, and asks under the *ask* setting. A test for each.
- The host has a name word, which the check takes as its agent.
- `docs/meta/generic-ui.md` holds what this story builds, and `AGENTS.md` has its editor-notes row, as `docs/meta/agents-md.md` allows.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run round-trip -- --check` and `npm test` pass.
