---
{
  "epic": "agent-tool-permissions.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The permissions library with exact payloads: `agent-tool-permissions.md#library`, with `agent-tool-permissions.md#the-record`. Set words are `agent-permissions-sets`; the ask question, reading back and the CLI are `agent-permissions-readback`.

## Definition of Done

- `src/agent/permissions/` has a check that takes a log (policy and conversation turns, each with its speaker), a tool call (action class, exact payload, the agent's id) and options, builds the act claim, asks `sayStands`, and returns the verdict by the table of `agent-tool-permissions.md#library` with the records that decided it; `src/agent/ageben.ts` exports it.
- Decision 1 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: the four action classes (read, write, run, send) map to published roots by concrete sense, and the payload matches byte for byte.
- Decision 10 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: each action class with no fitting published root takes the nearest one by the lexicon's senses, and a follow-up is logged for it.
- Decision 5 of `agent-tool-permissions.md#open-decisions` is built as its User decision says, for `none` and `unsettled` alike.
- Decision 6 of `agent-tool-permissions.md#open-decisions` is built as its User decision says.
- A sentence that does not parse, or that the reader leaves `beyond`, changes no verdict and is reported by name.
- Tests cover each row of the verdict table, a grant for this act against a standing grant, a ban that beats a grant from another source, a withdrawal, a tacit grant under a stated ban, and a sentence that does not parse.
- `docs/meta/agent-permissions.md` owns the call's input and output, the verdict table and the silence setting, and `AGENTS.md`'s editor notes table has its row.
- `npm run verify -- --changed`
