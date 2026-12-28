# Model providers (editors)

Every one-shot model call (the evals, `fresh-reader`, `guess-test`, `job-frequency`, the design search's learner, structural and estimate steps, `lexicon-review`, `phase5-metaphor-assign`) goes through one interface, and the model behind it is a line of [`models.json`](../../scripts/lib/models/models.json). No caller names a concrete model id: it names a **tier** or an **alias**, and the [registry](../../scripts/lib/models/registry.ts) resolves it. The runner's own agent sessions do not go through it.

## The interface
<a id="interface"></a>

[`provider.ts`](../../scripts/lib/models/provider.ts) holds `ModelProvider`, one method: `complete({ model, system, prompt, schema? })`, returning `{ text, structured?, model, cost, tokens, usage? }`.

- `model` in the request is the provider's concrete id; in the result, the id that answered.
- `tokens` is `{ input, cacheRead, cacheWrite, output }`. `input` counts the cached tokens too; `cacheRead` and `cacheWrite` are its cached parts.
- `cost` is USD, or `null` when neither the provider nor a price gives one ([prices](#prices)).
- **Isolation** is part of the contract: a call sees no tools, settings, MCP or project files. The Claude CLI adapter runs `claude -p` from an empty directory with its isolating flags; an HTTP adapter has nothing to isolate.
- **Structured output.** With `schema`, the reply is JSON matching it, in `structured`. A provider that enforces a schema uses it (`--json-schema`; a `json_schema` `response_format` where the provider entry's `schema` is `true`); otherwise the prompt asks for JSON matching the schema, and a reply that does not parse is asked again once. Callers keep their own zod checks.
- `withRetry` beside it wraps a call in three tries.

The adapters sit in `scripts/lib/models/adapters/`:

- [`claude-cli.ts`](../../runner/src/lib/models/adapters/claude-cli.ts): `claudeCliProvider`, over `claude()`, one isolated `claude -p` call. `usageWindows` beside it is the usage-window probe, not a model call.
- [`openai-compatible.ts`](../../scripts/lib/models/adapters/openai-compatible.ts): `openAiCompatibleProvider`, over the chat client the LM Studio tools use (`chatCompletion`, `chatCompletionJson`). It speaks to OpenAI, OpenRouter, LM Studio, Ollama, vLLM and Gemini's compatibility endpoint. Embeddings (`embedTexts`) and the health check (`checkLlmHealth`) are extras outside the interface.

## models.json
<a id="models-json"></a>

[`models.json`](../../scripts/lib/models/models.json) has three keys, which `loadModels` checks on every read:

- **`providers`**: each provider's `kind` (`claude-cli` or `openai-compatible`), whether it enforces a JSON schema (`schema`), and whether it reports each call's cost (`reportsCost`). An `openai-compatible` provider also names `apiKeyEnv` (the env keys its API key may be in, first set wins), optionally `apiKeyDefault`, `baseUrlEnv` and `baseUrl`. With no base URL set, it is LM Studio's local server.
- **`aliases`**: each model in use, as `provider`, its concrete `id` (or `idEnv`, the env keys its id is read from, for a local model whose id is the machine's), and its `price`.
- **`tiers`**: `frontier`, `deep`, `standard` and `fast`, strongest first, each naming an alias.

## Tiers and aliases
<a id="tiers"></a>

A caller's default is a tier: `fast` for the evals' translators, `deep` for their judges and the guess test's, `standard` for `fresh-reader`, the guess test's readers, `job-frequency` and the design search. The LM Studio tools default to the alias `local`, whose id is `LM_STUDIO_MODEL` (else `METAPHOR_ASSIGN_MODEL`), since every tier is a paid model. A model flag takes a tier or an alias; any other name is refused with the known ones.

To move a tier for every caller, edit its alias in `tiers`. To move it on one machine, set `MODEL_TIER_<TIER>=<alias>` (`MODEL_TIER_FAST=local`) in the environment or in the `.env` of the main checkout, which every worktree of the clone reads; the environment wins. To call another model, add an alias.

## The runner's model words
<a id="runner-models"></a>

The runner's agent sessions do not call the interface, but they name their models in the same words. A **model word** is one of the registry's tiers or aliases (`MODEL_NAMES` in `scripts/lib/models/names.ts`): `frontier`, `deep`, `standard`, `fast`, `fable`, `opus`, `sonnet`, `haiku` and `local`, each one word with no `/`. A story's `model`, `backlog new --model`, a story edit and `conduct --model` take a model word and refuse any other, and `npm test`'s story checks fail on a story whose `model` is not one. A phase owner whose story names no `model`, the run merger, the auditor, the retro and the optimization applier run on the tier `deep`, and so does the design search's build worker (`WORKER_MODEL`).

`resolveModel(model, settings)` in `runner/src/lib/runner-models.ts` gives the alias a session runs on, in two steps:

1. A tier resolves to its alias, through `MODEL_TIER_<TIER>` or else `tiers` ([tiers and aliases](#tiers)); an alias stays as it is.
2. **`modelOverrides`**, a standing setting of the runner, maps that alias to another. Each pair is `FROM=TO`, both aliases, never a tier, with `TO` not `FROM`; `{ "opus": "fable" }` runs on `fable` what would run on `opus`. The map applies once, so `opus=fable` with `fable=sonnet` still runs `opus` on `fable`. An empty map or `null` changes nothing.

The map applies to the defaults above and to every subagent a phase owner starts: the hook `runner/src/hooks/model-override.mjs` runs an Agent call whose `model` is a `FROM` on its `TO`, with the reason `modelOverrides: FROM → TO`. It reads the map from `MODEL_OVERRIDES` in the owner's environment (`opus=fable,sonnet=haiku`, unset for none) under a `-p` launch, and from the launch request's `modelOverrides` under [the driver session](../../runner/docs/driver-session.md#the-driver-session). It does not apply to a story's own `model`, which resolves to its alias and runs on it, for that story's phase owners alone, nor to a one-shot call, which the registry resolves with no map. How the runner sets and stores the map is under its [standing keys](../../runner/docs/queues.md#standing-keys).

The runner's records (`owner_model` in `full-runs.jsonl`, the `model` of a phase's `costs` and `spent` entries) hold the alias that ran, after both steps. A session on an alias whose provider is not the Claude CLI, such as `local`, fails at its `claude --model` launch.

## Prices
<a id="prices"></a>

Each alias's `price` is USD per million tokens: `input` (uncached), `cacheRead`, `cacheWrite` and `output`. All `0` is a local model; `null` is a model with no price. The Claude prices are the token report's fitted input price (`INPUT_USD_PER_TOKEN`), with a cache read at 0.1 of it, a cache write at 2 (a cold `claude -p` call writes to the hour-long cache) and output at 5.

A result's `cost` is the provider's reported cost, else the alias's price times its tokens (`costFrom`), else `null`. `costKnown` says before a call whether its cost will be known. A caller with a spending guard (the design search's, the evals' budgets) refuses to start on a model whose cost would be `null`.

## Adding a provider
<a id="adding-a-provider"></a>

- **An OpenAI-compatible service**: add a provider entry of kind `openai-compatible` with its `baseUrl`, its `apiKeyEnv` and whether it enforces a schema and reports cost; put the key in the main checkout's `.env`; add an alias for each model with its price; point a tier at one, or set `MODEL_TIER_<TIER>`.
- **Another kind**: write an adapter in `scripts/lib/models/adapters/` that implements `ModelProvider` and keeps the isolation contract, add the kind to the provider schema in `registry.ts` and to `providerOf`, and test it on a fake, with no network and no paid call.

## npm run models
<a id="npm-run-models"></a>

`npm run models` prints each tier and alias, what it resolves to (a tier moved by `MODEL_TIER_<TIER>` says so), its price, and whether its provider's env keys are set. It makes no call.
