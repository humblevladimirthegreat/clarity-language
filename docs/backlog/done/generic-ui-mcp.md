---
{
  "epic": "generic-ui.md",
  "after": [
    "generic-ui-two-applications"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The MCP adapter of `generic-ui-adapters.md#adapters`, and the wizard behind a stub MCP server, the first application of `generic-ui.md#first-applications`.

## Definition of Done

- `@modelcontextprotocol/sdk` is a dependency, and the MCP adapter is the only code that imports it; no browser entry and not the agent bundle reach it (`generic-ui-adapters.md#adapters`).
- Every call has a timeout, and a call that times out is `refused` with a reason naming the tool.
- A stub MCP server over the game engine serves the ten pilot verbs of `actions-wizard.txt`, with a binding sidecar for them, and a second stub application shares a root with it (`generic-ui.md#first-applications`).
- End-to-end tests over the stub servers: a command, a composed command, a fill question, a yes / no question, a resolved description, a tie between the two applications, an ask from the gate resumed by a reply, and a dry run.
- `docs/meta/generic-ui.md` states the adapter and the stub servers.
- `npm test` passes.
