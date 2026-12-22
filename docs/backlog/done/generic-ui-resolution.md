---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-host"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Resolving a role the command describes, not names, through one query, in the generic host `generic-ui-host` builds: `generic-ui.md#resolution`, and the host's half of `generic-ui.md#the-gate` for a step the person did not name.

## Definition of Done

- A described role resolves through one query as `generic-ui.md#resolution` says, with the epic's probe among the tests: one candidate is the referent, and the command runs.
- Several candidates give *which one?*.
- No candidate is `refused`, naming the description.
- No fitting query is `beyond`, naming what nothing yields.
- An input that would need a second query is not resolved: inputs resolve by `refer` alone.
- The description is compared with a yields question by verb root and role letter, and `match` is unchanged (`generic-ui.md#resolution`).
- A resolution query runs only on *allow*, and asks under the *ask* silence setting (`generic-ui.md#the-gate`). A test for each.
- `docs/meta/generic-ui.md` holds what this story builds.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run round-trip -- --check` and `npm test` pass.
