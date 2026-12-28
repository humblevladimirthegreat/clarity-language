# Model words

How a story, a setting and a command name the model that an agent session runs on.

## The runner's model words
<a id="model-words"></a>

A **model word** is one of the tiers or aliases of the registry, `runner/src/lib/models/models.json` (`MODEL_NAMES` in `runner/src/lib/models/names.ts`): `frontier`, `deep`, `standard`, `fast`, `fable`, `opus`, `sonnet`, `haiku` and `local`, each one word with no `/`. A story's `model`, `backlog new --model`, a story edit and `conduct --model` take a model word and refuse any other, and the [story checks](backlog.md#story-checks) fail on a story whose `model` is not one. A phase owner whose story names no `model`, the run merger, the auditor, the retro and the optimization applier run on the tier `deep`.

`resolveModel(model, settings)` in `runner/src/lib/runner-models.ts` gives the alias a session runs on, in two steps:

1. A tier resolves to its alias, through `MODEL_TIER_<TIER>` or else `tiers`; an alias stays as it is.
2. **`modelOverrides`**, a standing setting of the runner, maps that alias to another. Each pair is `FROM=TO`, both aliases, never a tier, with `TO` not `FROM`; `{ "opus": "fable" }` runs on `fable` what would run on `opus`. The map applies once, so `opus=fable` with `fable=sonnet` still runs `opus` on `fable`. An empty map or `null` changes nothing.

The map applies to the defaults above and to every subagent a phase owner starts: the hook `runner/src/hooks/model-override.mjs` runs an Agent call whose `model` is a `FROM` on its `TO`, with the reason `modelOverrides: FROM → TO`. It reads the map from `MODEL_OVERRIDES` in the owner's environment (`opus=fable,sonnet=haiku`, unset for none) under a `-p` launch, and from the launch request's `modelOverrides` under [the driver session](driver-session.md#the-driver-session). It does not apply to a story's own `model`, which resolves to its alias and runs on it, for that story's phase owners alone. How the runner sets and stores the map is under its [standing keys](queues.md#standing-keys).

The runner's records (`owner_model` in `full-runs.jsonl`, the `model` of a phase's `costs` and `spent` entries) hold the alias that ran, after both steps. A session on an alias whose provider is not the Claude CLI, such as `local`, fails at its `claude --model` launch.
