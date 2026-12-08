---
{
  "status": "finishing",
  "epic": null,
  "priority": 0.2,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
## Runner `fableOverride` setting

**Design authority:** this story (designed with the user, 2026-12-08). Code and tooling only; no grammar or data change.

A standing key of the runner's settings file, `fableOverride`, that makes `fable` the default model for every launch that would otherwise use `opus`. A user's explicit choice still wins; a default in code or a model a plan names does not.

### The rule

- **`fableOverride: boolean`**, a standing key (`StandingKeys`, `QueueSettings`, `NO_STANDING`, `standingKeys`, `standingOf`, `parseSettings`, `formatSettings`, `launchSettings` in `scripts/lib/run-queue-settings.ts`). `null` or missing reads as `false`. It carries over between launches like `parallel`, and the running runner reads it again at each launch, so turning it on mid-run applies to the next agent or phase.
- **One resolver**, `resolveModel(model, settings)` in `run-queue-settings.ts`: `opus` becomes `fable` when the override is on; every other model, and every effort, passes unchanged. Every launch below goes through it; nothing else spells the swap.
- **Explicit planner and checker win.** When the file's `planner` or `checker` is `null`, its default (`DEFAULT_PLANNER`, `DEFAULT_CHECKER`, both opus/high) goes through the resolver and becomes fable/high. When the file sets one explicitly, even to `opus`, it stays as set. This is the user's way to keep Opus planning while the rest runs on Fable.

### Where it applies

| Launch | Today | With the override on |
|---|---|---|
| Planner (plan, revise, trim), `run-queue-planning.ts` | `settings.planner` | resolved default, or the explicit setting |
| Run merger, auditor, retro, `run-queue-phases.ts` | `settings.checker` | resolved default, or the explicit setting |
| Phase conductor, `runPhase` in `run-queue-procs.ts` | fixed `"opus"` default; `run-queue-deps.ts:50` passes no model | `deps.phase` passes the resolved model |
| Optimization applier, `scripts/optimize.ts:205` | fixed `"opus"` | the runner passes the resolved model (a `--model` flag on `npm run optimize`, default `opus`) |
| Plan units (worker, checkpoint-writer, Explore) launched by a conductor | the plan's agent line | `opus` becomes `fable` in code, below |

**Units, in code, not in the conductor's prompt.** The planner keeps writing `opus` in unit agent lines: plans do not know about the override, so turning it off brings Opus back for plans already written. `conduct.ts` starts the conductor with `FABLE_OVERRIDE=1` in its environment when the resolved setting is on. A `PreToolUse` hook on the `Agent` tool (a new script under `scripts/hooks/`, registered in `.claude/settings.json`) rewrites `model: "opus"` to `"fable"` in the tool input (`updatedInput`) when that variable is set, and does nothing otherwise. This does not rely on the conductor following an instruction, and it covers any Agent call the plan did not name. The hook gets a unit test.

The agent files' `model: opus` frontmatter (auditor, retro, optimization-applier, checkpoint-writer) stays: the runner's `--model` flag to `claude -p` and the Agent tool's `model` argument take precedence over it.

### Surfaces

- **CLI:** `--fable-override` and `--no-fable-override` on `npm run run-queue` set the standing key (`scripts/lib/run-queue-args.ts`, `LaunchFlags`).
- **Runner UI:** a checkbox in the settings form (`scripts/runner-ui/settings-form.ts` `SETTINGS_FIELDS`, the POST handler in `scripts/runner-ui.ts` that writes standing keys, `page.ts`).
- **Summary line:** the settings summary (`run-queue-settings.ts`, the line that prints `planner …, checker …`) prints the *resolved* models, marked when the override changed one, e.g. `planner fable/high (fableOverride)`, and prints `fableOverride on` when set. An old explicit `opus` setting therefore never survives unnoticed.
- **Agent start lines** already log model and effort; they show the resolved model with no change.

### Forecast and retro

- **Phase forecast:** `phasePrice` and the costs other stories recorded assume Opus prices. Record on each phase's `spent` entry the conductor's resolved model, and have the phase forecast (`run-queue-planning.ts`, the "phase costs the other stories recorded") use only recorded phases on the same conductor model, falling back to `phasePrice` when there are none.
- **Retro:** the retro prompt names the override (on or off for the run) so Fable spend is not read as a surprise.

### Docs

- `docs/meta/procedures/queues.md`: the settings file section (the new key, the rule that an explicit planner or checker wins), the launch flags, and the line "Each conductor runs on `opus` at `high`" in the loop.
- `.claude/agents/planner.md` line on conductors running on `opus`: the runner may run them on `fable` under the override; the planner still writes `opus` units as before.
- `.claude/agents/conductor.md`: a note that a hook may change a unit's `opus` to `fable`, and the conductor passes the plan's model regardless.

### Definition of Done

- `npm test -- scripts/lib/run-queue-settings.test.ts scripts/runner-ui.test.ts scripts/run-queue.test.ts` and the new hook test pass; the full verify passes.
- Tests cover: the resolver; a null planner or checker resolving to fable/high under the override; an explicit `opus` planner staying opus; the conductor and optimize launches getting the resolved model; the hook rewriting `opus` only with `FABLE_OVERRIDE=1` and leaving `sonnet`, `haiku` and `fable` alone; the file round-tripping `fableOverride`; the UI checkbox writing it; the forecast taking only same-model phases.
