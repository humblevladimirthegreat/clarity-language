---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-resolution"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Two applications on one root in the generic host, narrowed and then asked about: `generic-ui.md#two-applications`. It follows `generic-ui-resolution`, since the first narrowing step ranks a query by the application of the act that uses its result.

## Definition of Done

- Narrowing by the records, as step 1 of `generic-ui.md#two-applications` says: a role's kind or a need rules an application out, and a query in the application of the act that uses its result comes first. A test for each.
- Narrowing by a stated preference: a wish or a decision in the log that names an application (step 2).
- Narrowing by the person: a turn that names the application the way a grant names a folder (step 3), and the same form answers the host's ask.
- A tie after the three steps asks which application, naming each by its name word, and runs nothing until it is answered.
- A tie never runs both applications: a test shows neither handler called before the answer, and only the named one after it.
- `docs/meta/generic-ui.md` holds what this story builds.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run round-trip -- --check` and `npm test` pass.
