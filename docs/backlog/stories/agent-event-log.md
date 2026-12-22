---
{
  "epic": "provider-agnostic.md",
  "after": [
    "model-tiers"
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
Layer 5 of `provider-agnostic.md#event-log`: the runner's spend reports read one neutral log whatever runtime ran the session, and the window is a capability a runtime may lack. Built before `agent-runtime` so the second runtime is measured from its first run. Effort is `xhigh` because the ceiling check reads this log, and a wrong total would let a run pass its ceiling unseen.

## Definition of Done

- `scripts/lib/agents/events.ts` holds the zod schema of `provider-agnostic.md#event-log`, and each agent session's events are written as JSONL under `tmp/`, its path built with `tmpPath()`.
- The Claude Code launches (`conduct.ts`, `run-queue-procs.ts`) write the log from `stream-json` and the session transcript.
- `token-report`, `launch-cost`, run stats, `full-runs.jsonl`'s writer and the retro pack read only the log; a session from before it is imported from its transcript.
- `npm run token-report` on a run recorded before this story prints the same totals as it did before it.
- The window is a runtime capability: the ceiling reads `usageWindows` for a runtime that reports a window, and a dollar ceiling for one that does not, whose spend shows as dollars.
- The family-keyed spend tables (`POINTS_PER_USD`, the fitted token prices of `token-report-story.ts`) are rows of the registry keyed by alias, and `missing-prices.ts` names an alias with none.
- Tests run on recorded fixtures with no `claude` process and no paid call.
- `docs/meta/model-providers.md` or a page it routes to owns the log's format and its readers.
- `npm run verify -- --changed` passes.
