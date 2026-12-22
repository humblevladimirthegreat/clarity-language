---
{
  "epic": "provider-agnostic.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Layer 1 of `provider-agnostic.md#providers`, with the registry of `provider-agnostic.md#registry` for one-shot calls: every one-shot model call goes through one interface, and the provider behind a tier is a line of config. The runner's own model words are `model-tiers`'s.

## Definition of Done

- `scripts/lib/models/provider.ts` exports `ModelProvider` and its request and result types as `provider-agnostic.md#providers` describes.
- `scripts/lib/models/adapters/claude-cli.ts` holds today's `claude()` and `usageWindows`, moved with `npm run move-decl`, its isolating flags unchanged, and implements `ModelProvider`.
- `scripts/lib/models/adapters/openai-compatible.ts` holds today's `llm-client.ts` and implements `ModelProvider`: a schema-enforced `response_format` where its provider entry says the provider supports one, else JSON with the one re-ask. Its embeddings and health check stay as they are.
- `rng` and `shuffle` sit in a module of their own, moved with `npm run move-decl`, as plain functions.
- `scripts/lib/models/models.json` names the providers, the aliases with their prices, and the tiers `frontier`, `deep`, `standard` and `fast`; `registry.ts` resolves a tier or alias, takes `MODEL_TIER_<TIER>` from the main checkout's `.env`, and refuses an unknown name with the known ones.
- A result's `cost` is the provider's reported cost, else the alias's price times its tokens, else `null`.
- `npm run models` prints each tier and alias, what it resolves to, its price and whether its provider's env keys are set, and makes no call.
- Each one-shot caller (`llm-eval`, `english-helper-eval`, `fresh-reader` and `scripts/lib/fresh-reader.ts`, `job-frequency`, the design search's learner, structural and estimate modules, `lexicon-review` and its runner, `phase5-metaphor-assign`) calls through the registry, defaults to a tier, and takes a tier or an alias in its model flags. Flag names, output files, printed reports and exit codes stay the same.
- The spending guards (`scripts/lib/design-search/spending.ts`, the evals' budgets) refuse to start on a model whose cost would be `null`.
- `git grep -nE "lib/(claude-cli|llm-client)(\.ts)?\b" -- ':!docs/backlog/done'` prints nothing: every link, import and path literal names the new modules, this story's epic and `effect-v4.md` included.
- `effect-llm-clients`'s Definition of Done and `effect-v4.md#pilot` name the new modules, and that story's `rng` and `shuffle` item, done here, is gone from it.
- Tests run on a fake provider with no network, no `claude` process and no paid call: the registry's resolution, override and refusal; cost from a price and from none; the OpenAI-compatible adapter's schema path and its re-ask; and `scripts/lib/llm-client.test.ts` and `scripts/lib/fresh-reader.test.ts`, moved beside their modules.
- `docs/meta/model-providers.md` owns the interface, `models.json`, tiers and aliases, prices, adding a provider, and `npm run models`; AGENTS.md has its row in the editor-notes table.
- `npm run verify -- --changed` passes.
