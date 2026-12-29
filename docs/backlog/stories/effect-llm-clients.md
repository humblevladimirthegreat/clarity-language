---
{
  "epic": "effect-v4.md",
  "after": [
    "effect-foundation",
    "model-providers"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Moves the LLM and Claude CLI callers onto Effect, the pilot of `effect-v4.md#pilot`. Before writing Effect code, read `docs/meta/effect.md` and `repos/effect/LLMS.md`.

## Definition of Done

- `scripts/lib/models/adapters/openai-compatible.ts` (the OpenAI-compatible provider) is an Effect service for chat completion, JSON chat completion, embeddings and the health check, with a tagged error for each failure `effect-v4.md#pilot` lists. The one JSON re-ask stays as it is.
- `claude` and `usageWindows` in `.runner/node_modules/story-runner/src/lib/models/adapters/claude-cli.ts` run the `claude` child as a scoped resource that an interrupt or a timeout ends (300 s and 90 s, as now), and fail with tagged errors.
- `withRetry` is replaced by one exported retry schedule: 3 tries, waiting 5 s × the attempt between them.
- Each caller (`fresh-reader`, `llm-eval`, `english-helper-eval`, `usage-window`, `lexicon-review` and its runner, `phase5-metaphor-assign`) runs its program once, at its entry, on the Node runtime, and no Effect code runs a nested program. Each script's `--help=json` output and exit codes are unchanged.
- `llm-eval`'s worker pool is a bounded `forEach` whose concurrency comes from `--concurrency`.
- `scripts/lib/models/adapters/openai-compatible.test.ts`, `scripts/lib/models/registry.test.ts` and `scripts/lib/fresh-reader.test.ts` run on fake layers, with no network, no `claude` process and no paid call.
- New tests cover a `claude` timeout ending the child, run on the test clock; the retry schedule's tries and waits; and each tagged error of `openai-compatible.ts`.
- `npm run lint:effect` reports nothing on the pilot modules, `npm run typecheck` passes, and `npm run verify -- --changed` passes.
- The conventions section of `docs/meta/effect.md` holds what the pilot settled.
- An idea under `docs/backlog/ideas/` holds the verdict `effect-v4.md#pilot` describes: what the linter caught, where agents went wrong, the code before and after, and the recommended next step.
