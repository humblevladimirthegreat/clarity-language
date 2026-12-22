---
{
  "epic": "provider-agnostic.md",
  "after": [
    "agent-event-log"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "reload": true,
  "cloud": false,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Layer 3 of `provider-agnostic.md#runtime`: the runner, `conduct`, `optimize` and the design search's build run start agents through one interface, with Claude Code and a second runtime behind it. Effort is `xhigh` because this is runner machinery on the always-review list, and the capability fallbacks decide what a run does when a runtime lacks one.

## Definition of Done

- `scripts/lib/agents/runtime.ts` exports `AgentRuntime` and its capabilities as `provider-agnostic.md#runtime` describes.
- `scripts/lib/agents/adapters/claude-code.ts` holds the flags, session ids and `stream-json` parsing that `conduct.ts`, `run-queue-procs.ts`, `optimize.ts` and `scripts/lib/design-search/build-run.ts` build today, and those call only the interface.
- Decision 1 is built as its User decision says: the second runtime's adapter sits beside the Claude Code one and writes `agent-event-log`'s log.
- Each alias in `models.json` names the agent runtime that runs it, and a launch takes its runtime from the alias its model resolves to.
- Each missing capability degrades as `provider-agnostic.md#runtime` states, and a runtime with no hooks is refused until `agent-guards`'s backstops hold.
- The session transport (`launch-driver.ts`, the Agent tool) is the `subagents` capability of Claude Code; a runtime without it runs the process transport only.
- `run-story-fire.ts` is the one adapter of a `RemoteRunner` interface.
- Tests run on a fake runtime with no agent process and no paid call.
- A trial: `npm run conduct` runs one phase of a small lone story on the second runtime, its events read in `npm run token-report`; the result, and each gap it met, is written into `provider-agnostic.md#runtime`.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Which second agent runtime.** The adapter, the event log's second writer, `agent-guards`'s hook shims and generated agent folder, and `agent-runtime-docs`'s map are all written against one runtime beside Claude Code.
   - (a) opencode: provider-neutral itself, reads AGENTS.md, has an agents folder and plugin hooks on tool calls.
   - (b) Codex CLI: reads AGENTS.md and has a non-interactive mode, but is tied to OpenAI's models.
   - (c) Gemini CLI: has hooks and subagents, but is tied to Google's models.

   **Class:** blocking, Maintainability.
   **Recommendation (low):** (a). It is the only option whose own model choice is open, so it proves the epic's goal rather than trading one vendor for another; its subagent, resume and hook support should be checked against `provider-agnostic.md#runtime`'s capabilities first.
   **Settled by:** the user's choice, after checking each runtime's non-interactive mode, session resume, subagents and hooks.
