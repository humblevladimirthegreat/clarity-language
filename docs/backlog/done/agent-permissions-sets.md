---
{
  "epic": "agent-tool-permissions.md",
  "after": [
    "agent-permissions-core"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null
}
---
Grants over many resources with Ageben's own set words: `agent-tool-permissions.md#set-words`, on the library `agent-permissions-core` built.

Effort is `xhigh` because building a reading the pages teach into the solver is a solver encoding on a grammar row, where a mistake passes every check unseen.

## Definition of Done

- Decision 4 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: the call takes each resource's kind and the folders it sits in, and the library gives them to the solver as facts of the situation, never logged and never counted as a say.
- Decision 2 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: each form `agent-tool-permissions.md#set-words` lists (*every K*, *everything but X*, *every K* bounded by a SHARED word, and a ban over *every K*) is tried under a say word through `sayStands`, and the handoff records each result.
- Each such form whose reading a grammar row or page teaches but the engine lacks (today `universalBody` gives `noRow` for a universal with leftovers or details) is built on its grammar row, with a test.
- Decision 3 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: a form the tool needs that no row or page settles parks the story with its reproduction, and no glob is added.
- Decision 11 of `agent-tool-permissions.md#open-decisions` is built as its User decision says: the folder root's verb sense is set by `lexicon.md`'s procedure, and *everything «src» holds* under a say word reaches each resource the facts place in that folder.
- Decision 12 of `agent-tool-permissions.md#open-decisions` is built as its User decision says, with a test of a resource two folders down.
- Tests cover a grant over every file reaching a file the facts name, a ban over every file beating a grant for one, *everything but X* leaving X out, and a resource the facts do not name.
- `docs/meta/agent-permissions.md` says how a grant names a set and what the facts hold.
- `npm run verify -- --changed`
