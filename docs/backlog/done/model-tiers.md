---
{
  "epic": "provider-agnostic.md",
  "after": [
    "model-providers"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": false,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Layer 2 of `provider-agnostic.md#registry` for the runner: its model words are the registry's tiers and aliases, and `fableOverride` becomes `modelOverrides`. Effort is `xhigh` because every launch resolves its model through this code, and a wrong override would run every phase owner on the wrong model with no check failing.

## Definition of Done

- `MODEL_CHOICES` (`scripts/lib/agent-words.ts`) and `isModelWord` read the registry: a story's `model`, `backlog new --model`, story edits, `conduct --model` and the runner's `owner` setting accept exactly its tiers and aliases, still one word with no `/`.
- `npm test`'s story checks fail on a story `model` the registry does not know.
- The runner UI's model selects list the registry's tiers and aliases.
- A phase owner with no `model` runs on the tier `deep`, and `WORKER_MODEL` (`scripts/lib/design-search/build-run.ts`) names a tier.
- `fableOverride` is `modelOverrides`, a map from alias to alias that `resolveModel` applies after a tier resolves, as `provider-agnostic.md#registry` describes: the settings key, the run-queue flags `--model-override FROM=TO` and `--no-model-override FROM`, the environment a `-p` owner gets, and the launch request `launch-of.mjs` reads.
- `scripts/hooks/fable-override.mjs` is `scripts/hooks/model-override.mjs` (`git mv`), reading the map, and `.claude/settings.json` wires it under its new name.
- A stored `fableOverride: true` reads as `{ "opus": "fable" }`, and `npm run run-queue -- --status` on the main checkout's live store shows the override it had before.
- The runner's records keep the model that ran (`owner_model` in `full-runs.jsonl`, `model` on a phase's `costs` and `spent`): the alias the tier and override resolved to.
- No code outside `scripts/lib/models/`, tests and test fixtures names `opus`, `sonnet`, `haiku` or `fable`, except the spend tables layer 5 takes (`calculated-points.ts`, `token-report-story.ts`, `missing-prices.ts`) and the window probe (`usage-window.ts`).
- Tests cover `resolveModel` with and without overrides, the stored `fableOverride` reading, and the hook's decision on an Agent call with and without a matching override.
- `docs/meta/procedures/queues.md`, `backlog.md`, `planning.md`, `runs.md` and `conducting.md` name the default as the tier `deep` and the override as `modelOverrides`; `docs/meta/model-providers.md` gains a section on the runner's model words and overrides.
- `npm run verify -- --changed` passes.
