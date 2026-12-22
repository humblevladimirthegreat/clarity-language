---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-mcp"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
The filesystem server of `generic-ui.md#first-applications`: the first real application, held to reads.

## Definition of Done

- The MCP project's reference filesystem server is a development dependency, and the tests run it over a temporary folder.
- Its manifest describes only its reading functions, in the roots of the permission classes (`docs/meta/agent-permissions.md#the-act`). A function no published root fits is named by the vocabulary layers of `generic-ui.md#manifests`, and any new root is put to the user as a proposed lexicon row before it is added.
- A policy ban on writing, sending and running stands in the host's turns, and the check gives *forbidden* for a write act: a test.
- End-to-end tests: reading a file the person names, listing a folder, and a described file resolved through a listing query.
- `docs/meta/generic-ui.md` names the server and its policy.
- `npm test` passes.
