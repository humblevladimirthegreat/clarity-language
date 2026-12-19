---
{
  "epic": "agent-tool-permissions.md",
  "after": [
    "agent-permissions-core"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The ask question, reading the state back, and the CLI: `agent-tool-permissions.md#reading-back`, on the library `agent-permissions-core` built.

## Definition of Done

- Decision 9 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: an ask verdict carries the act clause under ask with the speaker's permission word for this act, from the realizer, and a form the realizer cannot write comes back as its named gap.
- A yes / no question about an act, a fill question (who may do an act, what the agent may do to which resource) and a why question are answered through the interpreter's `ask` and `sayStands`'s `readings` and `test`, each with a test.
- The state prints as one canonical text, one in-force say record per line in the order `docs/meta/agent-permissions.md` gives; a test shows two logs with the same state print the same text.
- `npm run permissions` takes a log file in the solver fixture's line format and a tool call and prints the verdict, with flags for the canonical text and the why reply, and a CLI test.
- `docs/meta/agent-permissions.md` owns the question, the canonical text's order and the CLI.
- `npm run verify -- --changed`
