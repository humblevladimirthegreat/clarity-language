---
{
  "epic": "provider-agnostic.md",
  "after": [
    "agent-guards"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ]
}
---
Layer 6 of `provider-agnostic.md#docs`: the procedures and the agent sources name actions in neutral verbs and models by tier, and one page maps them onto each runtime.

## Definition of Done

- `docs/meta/agent-runtimes.md` maps each neutral verb (start a subagent, stop a launch, fork, resume) onto each runtime and lists each runtime's capability gaps; AGENTS.md has its row in the editor-notes table.
- The procedure pages under `docs/meta/procedures/` and `.runner/node_modules/story-runner/docs/` and the agent sources under `agents/` name those verbs, not a runtime's tool names, and tiers, not model families.
- AGENTS.md's Tools and commands lines that name a runtime's tools (the `Explore` subagent, forks) name the neutral verb and route to `agent-runtimes.md`.
- `npm run agent-defs -- --write` has regenerated the agent folders, and `npm run verify -- --changed` passes.
