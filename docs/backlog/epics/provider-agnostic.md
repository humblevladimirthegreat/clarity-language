# Provider-agnostic models and agents

**Status:** READY, 2026-12-21.

**Related:** [claude-cli.ts](../../../.runner/node_modules/story-runner/src/lib/models/adapters/claude-cli.ts), [openai-compatible.ts](../../../scripts/lib/models/adapters/openai-compatible.ts), [registry.ts](../../../scripts/lib/models/registry.ts), [model-providers.md](../../meta/model-providers.md), [agent-words.ts](../../../.runner/node_modules/story-runner/src/lib/agent-words.ts), [run-queue-settings.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-settings.ts), [run-queue-procs.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-procs.ts), [conduct.ts](../../../.runner/node_modules/story-runner/src/conduct.ts), [launch-driver.ts](../../../.runner/node_modules/story-runner/src/launch-driver.ts), [run-story-fire.ts](../../../.runner/node_modules/story-runner/src/lib/run-story-fire.ts), [token-report-parse.ts](../../../.runner/node_modules/story-runner/src/lib/token-report-parse.ts), [calculated-points.ts](../../../.runner/node_modules/story-runner/src/lib/calculated-points.ts), [model-override.mjs](../../../.runner/node_modules/story-runner/src/hooks/model-override.mjs), [.claude/settings.json](../../../.claude/settings.json), [.claude/agents/](../../../.claude/agents/), [queues.md](../../../.runner/node_modules/story-runner/docs/queues.md), [conducting.md](../../../.runner/node_modules/story-runner/docs/conducting.md), [backlog.md](../../../.runner/node_modules/story-runner/docs/backlog.md)

**The runner's code is in its own repository.** The queue runner is the package `story-runner`, installed in `.runner/node_modules/story-runner/`, and this epic's paths into that folder name its files there. A story that changes one changes it in a clone of the runner's repository, pushes, and then moves this repo's pin with `npm run update` ([the runner's edge](../../meta/code-layout.md#runner-edge)).

**Design authority:** *none*. Tooling only: no form or reading changes.

## Problem

Every model the repo calls is a Claude model, and the code assumes it in five places:

1. **One-shot calls.** The evals, the design search, `fresh-reader`, `job-frequency` and the usage probe call models through `claude -p` in `claude-cli.ts`. A second client, `llm-client.ts`, already speaks the OpenAI-compatible chat API (LM Studio) for `lexicon-review` and `phase5-metaphor-assign`, but the two share no interface, so no caller can move from one to the other.
2. **Model names.** `opus`, `sonnet`, `haiku` and `fable` are literals across the runner and the tools: `MODEL_CHOICES`, a story's `model`, `conduct --model`, the runner's `owner` setting and UI selects, `fableOverride` and its hook, the design search's `WORKER_MODEL` and `LEARNER_MODEL`, and the evals' full-ID defaults.
3. **Agent sessions.** The runner, `conduct`, `optimize` and the design search's build run start `claude --agent … --permission-mode auto --session-id|--resume` and parse its `stream-json`. The session transport relies on the Agent tool and TaskStop, and cloud runs on a Claude routine trigger.
4. **Agent definitions and guardrails.** The nine agent files sit in `.claude/agents/` with Claude-only frontmatter (`omitClaudeMd`). About twenty hooks in `scripts/hooks/` read Claude Code's hook protocol and tool names, wired in `.claude/settings.json`; the deny hooks are the only guard against an agent releasing or starting the runner.
5. **Spend.** `token-report-parse.ts` reads `~/.claude/projects` transcripts, the window comes from the `rate_limit_event` of a subscription, and points convert dollars by Claude model family.

## Goals

- Any one-shot call can run on any provider the registry names, by editing one file or one `.env` key, with its cost still reported.
- No code outside the registry names a model: it names a tier or an alias the registry resolves.
- The runner can start its agents on a second agent runtime as well as Claude Code, with each guardrail holding on both, and its spend reports reading one log whatever the runtime.

## Non-goals

- A native adapter for each vendor's own API. The OpenAI-compatible adapter covers OpenAI, OpenRouter, LM Studio, Ollama, vLLM and Gemini's compatibility endpoint; a native adapter is a later story if one is needed.
- Any new SDK dependency. Adapters call HTTP with `fetch` or spawn a CLI.
- Effect. `effect-v4.md#pilot` converts the provider interface into an Effect service later; this epic writes it as plain TypeScript.
- Changing what any eval, search or story measures or prompts.

## Design
<a id="design"></a>

### Layer 1: the provider interface
<a id="providers"></a>

`scripts/lib/models/` holds the one way to call a model once:

- **`provider.ts`**: `ModelProvider` with one method, `complete({ model, system, prompt, schema? })`, returning `{ text, structured?, model, cost, tokens: { input, cacheRead, cacheWrite, output }, usage? }`. `model` is the concrete id that answered; `cost` is USD or `null`.
- **Isolation** is part of the contract: a call sees no tools, settings, MCP or project files. The Claude CLI adapter keeps today's flags; an HTTP adapter has nothing to isolate.
- **Structured output.** An adapter whose provider enforces a JSON schema natively uses it (`--json-schema`; `response_format` of type `json_schema` where the provider entry says it is supported). Otherwise it asks for JSON, parses it, and re-asks once, as `llm-client.ts` does now. Callers keep their own zod checks.
- **Adapters:** `adapters/claude-cli.ts`, today's `claude()` moved with `npm run move-decl`, and `adapters/openai-compatible.ts`, today's `llm-client.ts` (its embeddings and health check stay on it as extras outside the interface). `usageWindows` is not a model call: it stays beside the Claude CLI adapter as the window probe that layer 5 turns into a capability.
- **`rng` and `shuffle`** move to a module of their own (they are the evals' seeded sampling, not a provider's), as plain functions.

### Layer 2: tiers and aliases
<a id="registry"></a>

- **`scripts/lib/models/models.json`** names the providers (kind, base URL and API key env names, whether the provider supports schema-enforced output), the **aliases** (`opus` → `{ provider: "claude-cli", id: "claude-opus-5-5" }`, and so on for each model in use), and the **tiers**: `frontier`, `deep`, `standard` and `fast`, each resolving to an alias. Swapping provider is editing the tiers or aliases there, or setting `MODEL_TIER_<TIER>=<alias>` in the main checkout's `.env` for one machine.
- **`registry.ts`** resolves a tier or an alias to `{ provider, id, price }` and refuses an unknown name with the list of known ones. A full id is never written in a caller, which also ends the evals' worry that the CLI's `haiku` alias resolves to an older model.
- **Prices.** Each alias carries its list price per million tokens (input, cache read, cache write, output); `0` is a local model. An adapter whose provider reports no cost computes it from the price; a model with no price gives `cost: null`, and a caller with a spending guard (the design search's, the evals' budgets) refuses to start on it.
- **`npm run models`** prints each tier and alias, what it resolves to, its price, and whether its provider's env keys are set. It makes no call.
- **Callers** default to a tier (`fast` for the eval translators, `deep` for the judges, `standard` for `fresh-reader` and the design search learner) and their model flags take a tier or an alias.
- **The runner's model words** (a story's `model`, `conduct --model`, the `owner` setting, the runner UI selects, `MODEL_CHOICES`) are the registry's tiers and aliases, still one word with no `/`. The phase owner's default is the tier `deep`, and `WORKER_MODEL` a tier.
- **`fableOverride` becomes `modelOverrides`**, a map from alias to alias applied after a tier resolves (`{ "opus": "fable" }` is today's setting). `resolveModel` stays the one place it applies, the hook becomes `model-override.mjs` reading the map, the run-queue flags become `--model-override FROM=TO` and `--no-model-override FROM`, and a stored `fableOverride: true` reads as `{ "opus": "fable" }`.
- **Left to layer 5:** the spend tables keyed by model family (`POINTS_PER_USD` in `calculated-points.ts`, the fitted token prices in `token-report-story.ts`). A model they lack already falls back as `missing-prices.ts` reports.

### Layer 5: one spend log
<a id="event-log"></a>

Built before layer 3, so a second runtime can be measured from its first run.

- **`scripts/lib/agents/events.ts`**: a zod schema of neutral agent events (`start`, `call` with model and tokens, `tool`, `subagent-start`, `subagent-end`, `exit` with cost), written as JSONL under `tmp/` per session.
- The Claude Code adapter writes it from `stream-json` and the session transcript; `token-report`, `launch-cost`, run stats, `full-runs.jsonl`'s writer and the retro pack read only the log.
- **The window is a capability.** A runtime that reports one (Claude Code, through `usageWindows`) feeds the ceiling as today; a runtime that does not falls back to a dollar ceiling, and its spend shows as dollars, not points.
- The family-keyed spend tables move into the registry, keyed by alias.

### Layer 3: the agent runtime
<a id="runtime"></a>

- **`scripts/lib/agents/runtime.ts`**: `AgentRuntime` with `start({ role, prompt, cwd, model, session })`, `resume(session)`, `stop(session)` and `events()`, and `capabilities`: `resume`, `subagents`, `hooks`, `permissionModes`, `window`.
- **`adapters/claude-code.ts`** holds what `conduct.ts`, `run-queue-procs.ts`, `optimize.ts` and `build-run.ts` build by hand today: the flags, the session id, the `stream-json` parse. The second runtime's adapter sits beside it.
- **Missing capabilities degrade, stated per capability:** no subagents, and the phase owner runs its leaves itself, one after another; no `resume`, and a stopped phase restarts from its handoff, as the handoff already allows; no hooks, and the runtime runs only where layer 4's backstops hold.
- **Cloud runs:** a `RemoteRunner` interface, with the routine trigger of `run-story-fire.ts` as its one adapter for now.

### Layer 4: agent definitions and guardrails
<a id="guards"></a>

- **One source per agent:** `agents/*.md` at the repo root, with neutral frontmatter (`tools` as `shell`, `read`, `edit`, `write`, `spawn`; `omitProjectInstructions`). `npm run agent-defs -- --write` generates `.claude/agents/` and the second runtime's folder from it; nothing edits a generated file. Every tool that walks the repo's Markdown treats `agents/` as editor files.
- **Each hook splits in two:** a pure policy, `decide({ tool, input, session })` returning allow, deny with a reason, or a nudge, which the hook's tests test directly; and a thin shim per runtime that maps its hook protocol and tool names (`Bash` to `shell`) onto it.
- **Backstops outside any runtime** for the guards that must hold where no hook runs: `npm run release` and `npm run run-queue` refuse in an agent session by an environment marker every runtime adapter sets.

### Layer 6: the docs
<a id="docs"></a>

The procedures name actions in neutral verbs (*start a subagent*, *stop a launch*) and tiers in place of model families; `docs/meta/agent-runtimes.md` maps each verb to each runtime and lists each runtime's capability gaps.

### Order and the effect epic
<a id="order"></a>

Layers 1 and 2 are built first; the rest waits until the second runtime is chosen (decision 1 of the `agent-runtime` story). `effect-v4.md`'s `effect-llm-clients` rewrites the same two clients, so it waits on `model-providers`, which retargets that story's and `effect-v4.md#pilot`'s paths to the new modules.

### Stories

1. `model-providers`: [the provider interface](#providers), the registry's aliases, tiers and prices for one-shot calls ([tiers and aliases](#registry)), and their callers.
2. `model-tiers`: the runner's model words and `modelOverrides` ([tiers and aliases](#registry)); after `model-providers`.
3. `agent-event-log`: [one spend log](#event-log); after `model-tiers`.
4. `agent-runtime`: [the agent runtime](#runtime); after `agent-event-log`.
5. `agent-guards`: [agent definitions and guardrails](#guards); after `agent-runtime`.
6. `agent-runtime-docs`: [the docs](#docs); after `agent-guards`.

## Open decisions
<a id="open-decisions"></a>

none
