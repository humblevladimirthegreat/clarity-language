---
{
  "epic": "provider-agnostic.md",
  "after": [
    "agent-runtime",
    "hook-shell-reader",
    "one-bash-hook"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Layer 4 of `provider-agnostic.md#guards`: one neutral source per agent, each hook's policy apart from its runtime's protocol, and backstops for the guards that must hold where no hook runs. Effort is `xhigh` because a shim that maps a tool name wrongly loosens a guard with every test still passing.

## Definition of Done

- `agents/*.md` at the repo root holds each agent of `.claude/agents/` with the neutral frontmatter of `provider-agnostic.md#guards`.
- `npm run agent-defs -- --write` generates `.claude/agents/` and the second runtime's agent folder from it, each generated file marked as generated, and `npm test` fails when a generated file differs from what the generator writes.
- The Markdown walkers, `.runner/node_modules/story-runner/src/lib/story-areas.ts` and the doc lints treat `agents/` as editor files.
- Each hook in `scripts/hooks/` is a pure policy `decide({ tool, input, session })` and a Claude Code shim; the hook's tests run on the policy, and its behaviour under Claude Code is unchanged.
- The second runtime has a shim for each policy its hooks can carry, and `docs/meta/agent-runtimes.md` lists each policy it cannot.
- `npm run release` and `npm run run-queue` refuse in an agent session by an environment marker every runtime adapter sets, with a test for each.
- `npm run verify -- --changed` passes.
