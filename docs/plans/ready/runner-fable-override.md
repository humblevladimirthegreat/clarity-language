# Runner `fableOverride` setting

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `runner-fable-override.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [code-layout.md](../../meta/code-layout.md), `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/conduct.ts`, `scripts/optimize.ts`, `scripts/runner-ui.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Two phases. Phase 1 lays every piece that compiles on its own: the standing key and its resolver, the launch flags and the summary line; the model field on the phase records and the forecast that filters by it; the hook that rewrites a unit's `opus`; the conductor's and the applier's new model inputs; and the docs. Phase 2 wires the runner to them: the conductor, applier and retro launches, the records' model, and the runner UI checkbox. Each unit writes the tests for what it builds (`runner-fable-override.md#definition-of-done`). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08).

- **Settings** (`scripts/lib/run-queue-settings.ts`, 376 lines): `QueueSettings` 68–77 (`planner`, `checker` are a non-null `AgentSetting` at 70, 72; `parallel` 76); `StandingKeys` 80 is mapped from `QueueSettings`, so a new field joins it with `| null`; `NO_STANDING` 87; `standingOf` 90–92 is the only place a `null` planner or checker becomes `DEFAULT_PLANNER` / `DEFAULT_CHECKER` (both `{ model: "opus", effort: "high" }`, `scripts/lib/run-queue-state.ts` 46–47, `AgentSetting` 16); `standingKeys` 112–115; `parseSettings` 173–203 (`parallel` at 188–189); `formatSettings` 206–208 (generic through `standingKeys`); `LaunchFlags` 211; `launchSettings` 221–245 (`parallel` at 226); `settingsStatusLines` 295; `setStandingKeys` 349 (generic, filters by `k in NO_STANDING`); `standingLine` 371–376 (375 prints `planner …, checker …, phase price …, parallel …`). `NO_STANDING`, `standingKeys`, `standingOf`, `parseSettings`, `launchSettings` and `standingLine` each name their keys by hand.
- **Readers:** `tr.settings` is a getter, `standingOf(this.refreshLimits())` (`scripts/run-queue.ts` 673–675), so every launch reads the file afresh. The planner reads `s.planner` (`scripts/lib/run-queue-planning.ts` 61, and `tr.settings.planner.model` at 109, 388, 488); the run merger, auditor and retro read `s.checker` (`scripts/lib/run-queue-phases.ts` 558, 629, 681). Once `standingOf` resolves the defaults, these need no change.
- **CLI:** `scripts/lib/run-queue-args.ts` (77 lines): `QueueArgs` 13–28, `parseArgs` 31–77; bare booleans at 35–36 (`--resume`, `--skip-retro`); `--parallel` 65–68, `--planner` / `--checker` 69–72; an unknown `--` option is refused at 73. No `--no-…` flag exists yet. The flags reach `launchSettings` at `scripts/run-queue.ts` 1368. `scripts/run-queue.ts` is 1487 lines, under a ceiling of 1500 (`docs/meta/code-layout.md`).
- **Conductor launch:** `runPhase(cwd, id, phase, rest, model = "opus", effort = "high")` (`scripts/lib/run-queue-procs.ts` 202) spawns `npx --no-install tsx scripts/conduct.ts <id> <phase> --model … --effort … [--rest]` at 203 with no `env`. `scripts/lib/run-queue-deps.ts` 52 passes only `(cwd, id, phase, rest)`; the `Deps.phase` type is `scripts/run-queue.ts` 168, its logging wrapper 588–593, its caller `scripts/lib/run-queue-phases.ts` 77. `scripts/conduct.ts` (346 lines): `ConductArgs` 60, `parseArgs` 65–89 (`--model` / `--effort` 73–77), `claudeArgs` 123, `claudeEnv` 147–148, the spawn at 328; tests in `scripts/conduct.test.ts`.
- **Applier launch:** `scripts/optimize.ts` (316 lines) fixes `model: "opus", effort: "high"` at 205 inside `apply` (172); `main()` 284–290 takes `--in-place` then exactly one positional, so any other flag exits 2; `USAGE` 267; `Deps` carries `inPlace`. The runner calls `npm run -s optimize -- --in-place <id>` through `tr.deps.runLogged` at `scripts/lib/run-queue-phases.ts` 762 (gate at 749). Tests in `scripts/optimize.test.ts`.
- **Retro prompt:** `retroPrompt(id, sessions, inefficient, spent, pack)` (`scripts/lib/run-queue-prompts.ts` 117–124) joins an array of paragraphs; called at `scripts/lib/run-queue-phases.ts` 681; tested at `scripts/lib/run-queue-prompts.test.ts` 52–65.
- **Records and forecast:** the phase forecast reads `life.costs` (`PhaseCost = { phase; units; delta }`, `scripts/lib/run-queue-state.ts` 19; zod `phaseCostSchema`, `scripts/lib/backlog.ts` 67), not `spent`. `phaseForecast(units, runCosts, earlierCosts)` (`run-queue-state.ts` 116) pools this run's unit cost, else earlier stories', else returns 1; it is called at `run-queue-phases.ts` 63 with `earlierCosts(tr, id)` (`run-queue-planning.ts` 510–513). A phase's cost is added by `addCost` (`scripts/lib/run-queue-life.ts` 367) at `run-queue-phases.ts` 82–84. The `spent` entry is `StepCost` (`run-queue-state.ts` 26–41; zod `stepCostSchema`, a `z.strictObject`, `backlog.ts` 70–78), written by `QueueRun.spend` (`run-queue.ts` 1101–1114) through `addSpent` (`run-queue-life.ts` 392); `setSpentExit` (396–401) adds a field to the last entry, the pattern for the model.
- **Hooks:** the PreToolUse hooks under `scripts/hooks/` answer with `hookSpecificOutput` (`permissionDecision: "deny"`, `deny-generic-agent.mjs` 37–38); none returns `updatedInput` yet. `.claude/settings.json` already has an `"Agent|Task"` PreToolUse matcher running only `deny-generic-agent.mjs`; each entry is `{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/scripts/hooks/<x>.mjs\"", "timeout": 10 }`. Hook tests spawn the hook with `spawnSync("node", [hook], { input: JSON.stringify({ tool_input }), env })` (`scripts/hooks/deny-generic-agent.test.ts` 12–16, 29); `npm test` picks up `scripts/hooks/*.test.ts` (`scripts/lib/test-files.ts` 8).
- **Runner UI:** `SETTINGS_FIELDS` (`scripts/runner-ui/settings-form.ts` 13) is `["ceiling", "stories", "parallel", "skipRetro", "stopAt"]`, with two exhaustive switches, `settingsBody` 30–48 and `shown` 66–82; `skipRetro` is the checkbox to copy (37–38, 73–74). The markup is static in `scripts/runner-ui/index.html` 20–26 (the skip-retro checkbox at 24). `scripts/runner-ui/page.ts` fetches the inputs at 971–976 and maps them in `settingsInputs` 982–988; the rest is generic. `settings()` in `scripts/runner-ui.ts` 180–198 writes `parallel` alone through `setStandingKeys` (182–183, 193–194). Tests: `scripts/runner-ui.test.ts` (730 lines), the settings route at 194–265, the form helpers at 667–693 (687 asserts the field order).

The decisions the units build on:

- **The key** (`runner-fable-override.md#the-rule`): `QueueSettings.fableOverride: boolean`, so `StandingKeys.fableOverride: boolean | null`; `NO_STANDING` sets it `null`; `standingOf` reads `null` as `false`; `parseSettings` refuses a non-boolean with `fableOverride must be null, true or false`; `standingKeys` returns it; `LaunchFlags.fableOverride?: boolean`, and `launchSettings` keeps the file's value when the flag is absent, as for `parallel`.
- **The resolver:** `resolveModel(model: string, settings: { fableOverride: boolean }): string` in `run-queue-settings.ts` returns `"fable"` for `"opus"` when the override is on and `model` otherwise; `resolveAgent(agent: AgentSetting, settings): AgentSetting` applies it to the model and keeps the effort. `standingOf` resolves only the defaults: `planner: keys.planner ?? resolveAgent(DEFAULT_PLANNER, …)`, the same for `checker`; an explicit setting, `opus` included, stays as set. No other code spells the swap.
- **The summary line:** `standingLine` prints the resolved planner and checker, each followed by ` (fableOverride)` when the override changed it (`planner fable/high (fableOverride)`), and adds `, fableOverride on` when the key is `true`. The `(default)` mark it prints today stays.
- **The records:** `PhaseCost` and `StepCost` gain an optional `model?: string` (and their zod schemas). A phase's `costs` entry and its `spent` entry carry the conductor's resolved model; an entry without one was recorded before this story and counts as `opus`. `phaseForecast(units, runCosts, earlierCosts, model = "opus", fallback = 1)` pools only the entries whose model (or `opus`) equals `model`, and returns `fallback` where it returns 1 today; the runner passes `tr.limits.phasePrice` as the fallback ([Open decisions](#open-decisions) 1).
- **The conductor:** the runner launches it on `resolveModel("opus", tr.settings)` at `high`, and with `--fable-override` when the key is on. `conduct.ts` takes `--fable-override` (`ConductArgs.fableOverride`), and `claudeEnv` sets `FABLE_OVERRIDE=1` when it is set (an inherited `FABLE_OVERRIDE` passes through unchanged).
- **The applier:** `npm run optimize` takes `--model MODEL` (default `opus`) before the positional, in any order with `--in-place`; `apply` launches the applier on it at `high`. The runner passes `--model <resolveModel("opus", tr.settings)>`.
- **The retro:** `retroPrompt` gains a `fableOverride: boolean` and adds one paragraph: on, *The runner's `fableOverride` setting was on: the conductors, their `opus` units and the checker defaults ran on `fable`, so read their spend at Fable prices.*; off, *The runner's `fableOverride` setting was off.*
- **The hook:** new `scripts/hooks/fable-override.mjs`, a PreToolUse hook on the `Agent|Task` matcher. With `FABLE_OVERRIDE=1` in its environment and `tool_input.model === "opus"`, it prints `{ "hookSpecificOutput": { "hookEventName": "PreToolUse", "permissionDecision": "allow", "permissionDecisionReason": "fableOverride: opus → fable", "updatedInput": { …tool_input, "model": "fable" } } }` ([Open decisions](#open-decisions) 2); otherwise it prints nothing and exits 0. A malformed input exits 0 with nothing printed.

### Phases

- **Phase 1, the key, the records, the hook, the launch inputs and the docs.** Units: A1, F1, H1, C1, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: A1 holds the settings module, the CLI and the launch line in `run-queue.ts`; F1 holds the record types, their schemas, the life helpers and the forecast; H1 holds the new hook and its test; C1 holds `conduct.ts`, `optimize.ts` and their tests; D1 holds `queues.md` and `README.md`. They share no file.
  - None reads another's output: F1's model parameters default to `opus`, so its call sites compile unchanged; C1's flags are new inputs nobody passes yet; D1 writes from the story and the decisions above.
  - The phase ends here because phase 2 calls A1's resolver, F1's model fields and C1's flags.
  - `brief` warns `split` on A1, F1, H1 and C1. They stand: A1's key, resolver, flags and summary line are one interface whose files each read it; F1's type, schema and forecast change is a few lines a file and tests only together; H1 is one new hook and its test; C1's two flags are a few lines each, and a unit apiece would cost a second cold start for one small change.
- **Phase 2, the runner's launches and the UI.** Units: W1, U1. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Ownership: W1 holds the runner's launch code, the test world and the tests that assert `spent` entries; U1 holds the runner UI's files and `scripts/runner-ui.test.ts`. They share no file.
  - Each reads only phase 1's merged key, resolver, fields and flags.
  - `brief` warns `split` on W1. It stands: its files carry one value, the resolved model, from the settings to each launch and record, and its tests need all of them.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, everything under `.claude/`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**A1 The standing key, the resolver, the flags and the summary line** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The settings file*, *Starting, stopping, resuming*, for today's behavior).
(1) The key and the resolver exactly as the decisions' *The key* and *The resolver* bullets give them (`runner-fable-override.md#the-rule`), in `scripts/lib/run-queue-settings.ts`: `QueueSettings`, `NO_STANDING`, `standingOf`, `standingKeys`, `parseSettings`, `LaunchFlags`, `launchSettings`, and new exported `resolveModel` and `resolveAgent`. Update the doc comments.
(2) The summary line as the decisions' *The summary line* bullet gives it, in `standingLine` (`runner-fable-override.md#surfaces`).
(3) The flags: `--fable-override` and `--no-fable-override` in `parseArgs` (`QueueArgs.fableOverride: boolean`, the later flag wins), passed to `launchSettings` at `scripts/run-queue.ts` 1368; add both to the usage text in `scripts/lib/runner-lock.ts` (`USAGE`) and to `run-queue.ts`'s header comment usage lines. Keep `run-queue.ts` under 1500 lines.
(4) Tests in `scripts/lib/run-queue-settings.test.ts`: `resolveModel` swaps only `opus` and only when on (`sonnet`, `haiku`, `fable` pass); a `null` planner and checker resolve to `fable/high` under the override and to `opus/high` without it; an explicit `opus/high` planner stays `opus` under the override; `fableOverride` round-trips through `formatSettings` / `parseSettings`, a missing key reads `false`, a string is refused; a launch with no flag keeps the file's value and a flag replaces it; `standingLine` prints `planner fable/high (fableOverride)` and `fableOverride on`, and no mark for an explicit setting. In `scripts/lib/run-queue-args.test.ts`: both flags, and the later one winning.
Run `npm test -- scripts/lib/run-queue-settings.test.ts scripts/lib/run-queue-args.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/lib/runner-lock.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-world.ts` (`settingsOf` only, added by the conductor: it builds a whole `QueueSettings`).

**F1 The model on the phase records and the same-model forecast** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*The loop*, step 5, the phase budget check).
(1) The decisions' *The records* bullet (`runner-fable-override.md#forecast-and-retro`): `model?: string` on `PhaseCost` and `StepCost` in `scripts/lib/run-queue-state.ts`, and on `phaseCostSchema` and `stepCostSchema` in `scripts/lib/backlog.ts` (optional, so older state files still read); a new `setSpentModel(run, model)` in `scripts/lib/run-queue-life.ts` beside `setSpentExit`, setting `model` on the last `spent` entry; `addCost` keeps the field it is given.
(2) `phaseForecast(units, runCosts, earlierCosts, model = "opus", fallback = 1)`: filter both lists to entries whose `model ?? "opus"` equals `model` before pooling, and return `fallback` where it returns 1 now. Update its doc comment. Change no call site: the defaults keep today's behavior, and W1 passes the values in phase 2.
(3) Tests: in `scripts/lib/run-queue-state.test.ts`, a forecast for `fable` ignores `opus` entries and entries with no model, one for `opus` takes entries with no model, and with no same-model entry the forecast is the fallback; in `scripts/lib/run-queue-life.test.ts`, `setSpentModel` sets the last entry's model and a state file whose entries carry `model` round-trips through the schema. Add no test to `scripts/run-queue.test.ts` (past the 1500-line ceiling).
Run `npm test -- scripts/lib/run-queue-state.test.ts scripts/lib/run-queue-life.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/lib/backlog.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-life.test.ts`.

**H1 The hook that runs a unit's `opus` on `fable`** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: *no procedure*.
(1) New `scripts/hooks/fable-override.mjs` exactly as the decisions' *The hook* bullet gives it (`runner-fable-override.md#where-it-applies`), in the style of `scripts/hooks/deny-generic-agent.mjs`, with a header comment naming the setting and `FABLE_OVERRIDE`.
(2) Tests in new `scripts/hooks/fable-override.test.ts`, spawning the hook as `scripts/hooks/deny-generic-agent.test.ts` does: with `FABLE_OVERRIDE=1`, `model: "opus"` comes back as `fable` with every other input field kept; `sonnet`, `haiku`, `fable` and a missing model print nothing; without the variable (and with `FABLE_OVERRIDE=0`), `opus` prints nothing; malformed stdin exits 0.
(3) Do not edit `.claude/settings.json`: report the exact entry to add to the `"Agent|Task"` PreToolUse matcher's `hooks` list, after `deny-generic-agent.mjs`, for the conductor to apply.
Run `npm test -- scripts/hooks/fable-override.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/hooks/fable-override.mjs`, `scripts/hooks/fable-override.test.ts`.

**C1 The conductor's override flag and the applier's model flag** (phase 1).
Agent `worker`, `model: sonnet`, effort `medium`. Procedure: *no procedure*.
(1) `scripts/conduct.ts` as the decisions' *The conductor* bullet gives it (`runner-fable-override.md#where-it-applies`): `--fable-override` in `parseArgs`, `ConductArgs.fableOverride: boolean`, and `claudeEnv` taking the args (or the flag) and setting `FABLE_OVERRIDE=1` when it is on. Keep the existing callers and the spawn at 328 working; update the usage text.
(2) `scripts/optimize.ts` as the decisions' *The applier* bullet gives it: `--model MODEL` in `main()` (refuse a missing value with `USAGE`), a `model` member on `Deps` (default `"opus"`), and `apply` launching on `deps.model` at `high`; update `USAGE`.
(3) Tests: in `scripts/conduct.test.ts`, `parseArgs` takes `--fable-override` (default `false`) and `claudeEnv` sets `FABLE_OVERRIDE=1` only when it is on; in `scripts/optimize.test.ts`, the applier launch carries the `model` the deps give, `opus` by default.
Run `npm test -- scripts/conduct.test.ts scripts/optimize.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/optimize.ts`, `scripts/optimize.test.ts`.

**D1 The docs** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (the sections below); `docs/meta/doc-style.md` for wording.
(1) Edit `docs/meta/procedures/queues.md` as `runner-fable-override.md#docs` lists, to the design of `runner-fable-override.md#the-rule`, `runner-fable-override.md#where-it-applies`, `runner-fable-override.md#surfaces` and `runner-fable-override.md#forecast-and-retro` and the decisions in [fixed for every unit](#fixed-for-every-unit): *The settings file*'s example block and its standing keys (`fableOverride`: what it swaps, that the running runner reads it at each launch, that an explicit `planner` or `checker` wins, even set to `opus`, and the summary line's mark); the launch line and a bullet for `--fable-override` / `--no-fable-override` in *Starting, stopping, resuming*; the runner UI paragraph (the checkbox); step 5 of *The loop*, whose closing sentence says each conductor runs on `opus` at `high` (the runner's resolved model, and the hook that runs the units' `opus` on `fable`); the phase budget check's forecast (same-model phases only, else the phase price); and the retro's note. Keep line numbers out of the prose.
(2) `README.md` 13–19: add a `--fable-override` line in the file's style.
(3) Do not edit `.claude/`: report as exact old and new text, for the conductor to apply, the planner's line on conductors (`.claude/agents/planner.md` 36: the runner may run conductors on `fable` under the override, and the planner still writes `opus` units) and a note under `.claude/agents/conductor.md` 31 (a hook may run a unit's `opus` on `fable`; the conductor passes the plan's model regardless).
Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/queues.md`, `README.md`.

**W1 The runner's launches and records on the resolved model** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The loop*, *The settings file*); `docs/meta/code-layout.md` (*Splitting a file*: `scripts/run-queue.ts` must stay under 1500 lines).
(1) The conductor (`runner-fable-override.md#where-it-applies`): `Deps.phase` (`scripts/run-queue.ts` 168) and its logging wrapper (588–593) take the model and the override; `scripts/lib/run-queue-deps.ts` 52 passes them to `runPhase`, which adds `--fable-override` to the `conduct.ts` arguments when it is on; the caller at `scripts/lib/run-queue-phases.ts` 77 passes `resolveModel("opus", tr.settings)` and `tr.settings.fableOverride`. Log the model in the phase's start line (`run-queue-phases.ts` 72).
(2) The records and the forecast (`runner-fable-override.md#forecast-and-retro`): at `run-queue-phases.ts` 63 pass that model and `tr.limits.phasePrice` to `phaseForecast`; at 80 set the phase's `spent` model with `setSpentModel` after `tr.spend(id)`; at 82–84 put `model` on the `costs` entry. Resolve the model once, before the forecast, so the three agree.
(3) The applier and the retro: the optimize call at `run-queue-phases.ts` 762 passes `--model <resolveModel("opus", tr.settings)>` before `--in-place`; the retro launch at 681 passes `tr.settings.fableOverride` to `retroPrompt`, which adds the paragraph the decisions' *The retro* bullet gives (`scripts/lib/run-queue-prompts.ts` 117–124).
(4) Tests in new `scripts/lib/run-queue-fable.test.ts` (import `world`, `limitsOf` from `./run-queue-world.ts` and `QueueRun` from `../run-queue.ts`, as `scripts/lib/run-queue-stops.test.ts` does): with `fableOverride: true` in the settings, the conductor launch gets `fable` and the override, the optimize call carries `--model fable`, the planner, merger and retro launches get `fable/high`, and an explicit `opus/high` planner stays `opus`; with it off, everything is `opus` and no override is passed; turning it on between two phases switches the second; the phase's `spent` and `costs` entries carry the model. Make the world's fake `phase` record its arguments if it does not. In `scripts/lib/run-queue-prompts.test.ts`, the retro paragraph on and off. Update the existing deep-equal assertions on a phase's `spent` entry (`scripts/run-queue.test.ts` 212, 241, 276; `scripts/run-queue-parallel.test.ts` 690; any other the run turns up) for the new `model: "opus"` field, changing nothing else in them.
Run `npm test -- scripts/lib/run-queue-fable.test.ts scripts/lib/run-queue-prompts.test.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-merge.test.ts scripts/run-queue-cloud.test.ts scripts/run-story.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/run-story.test.ts`.

**U1 The runner UI checkbox** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the runner UI paragraph).
(1) A **Fable override** checkbox in the settings form (`runner-fable-override.md#surfaces`), built as `skipRetro`'s is: `<input id="fable-override" type="checkbox" />` with its label in `scripts/runner-ui/index.html`; `fableOverride` in `SETTINGS_FIELDS`, `settingsBody` and `shown` (`scripts/runner-ui/settings-form.ts`); its entry in `settingsInputs` (`scripts/runner-ui/page.ts` 971–988). `settings()` in `scripts/runner-ui.ts` passes a `fableOverride` in the body to `setStandingKeys` with `parallel`, and the parser refuses a non-boolean; update its doc comment and reply message.
(2) Tests in `scripts/runner-ui.test.ts`: the settings route writes `fableOverride` true and false, keeps it when the body leaves it out, and refuses a non-boolean leaving the file as it was; `settingsBody` sends `{ fableOverride: checked }`; the field order assertion at 687 and the refreshed inputs show the checkbox from the file.
Run `npm test -- scripts/runner-ui.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui.test.ts`.

### After each merge

1. Phase 1 only: apply the `.claude/` edits H1 and D1 reported: the hook's entry in `.claude/settings.json`'s `"Agent|Task"` PreToolUse matcher, and the lines in `.claude/agents/planner.md` and `.claude/agents/conductor.md`. Check `.claude/settings.json` still parses: `jq . .claude/settings.json > /dev/null`.
2. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
3. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`.
4. Phase 2 only: reread the `queues.md` lines D1 wrote against what phase 2 settled (the log words, the UI label, any decision logged), and fix what drifted, as one commit.

### The Definition of Done

At the end of phase 2, the story's Definition of Done (`runner-fable-override.md#definition-of-done`): `npm test -- scripts/lib/run-queue-settings.test.ts scripts/runner-ui.test.ts scripts/run-queue.test.ts scripts/hooks/fable-override.test.ts` passes, the tests its second bullet lists are in `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/hooks/fable-override.test.ts`, `scripts/conduct.test.ts`, `scripts/optimize.test.ts`, `scripts/lib/run-queue-fable.test.ts` and `scripts/runner-ui.test.ts`, and the full `npm run verify` passes.

### Rule digest (pasted into every brief)

> - The design is the story's (`runner-fable-override.md`); the names, shapes and rules in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled. Only `resolveModel` spells the `opus` → `fable` swap; an explicit `planner` or `checker` setting is never resolved.
> - Plans keep writing `opus` in unit agent lines: nothing in this story changes what a plan says.
> - A unit that needs to change a file beyond its **May edit** list stops and reports. Files under `.claude/` are the conductor's: report each edit there as exact old and new text.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read `scripts/run-queue.ts`, `scripts/run-queue.test.ts` or `scripts/runner-ui/page.ts` whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added or changed, with their signatures), **`.claude/` edits** (exact old and new text, or none), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and the test files its items name, before its commit.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 2, then [the Definition of Done](#the-definition-of-done).

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit.

- **Phase 1:** about eight: A1, F1, H1, C1, D1, the `.claude/` edits, the test-doc-reads record if any, the consolidation.
- **Phase 2:** about five: W1, U1, the test-doc-reads record if any, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `runner-fable-override A1:` and so on (`runner-fable-override phase 1:` for a consolidation and the `.claude/` edits), then the co-author line.

## Open decisions

1. **What the forecast records and falls back to.**
   - The story says to record the conductor's model on each phase's `spent` entry and have the forecast use only same-model phases. The forecast reads the `costs` entries, not `spent`, and with no history it returns 1 point, not the phase price.
   - **Recommendation:** record the model on both the phase's `spent` entry and its `costs` entry, filter the `costs` by it, count an entry with no model as `opus`, and fall back to `phasePrice` (default 1, so nothing changes until the user sets it).
   - Class: autonomous.
2. **The hook's permission decision.**
   - Claude Code applies a PreToolUse hook's `updatedInput` together with a `permissionDecision`; `allow` skips the permission prompt for that Agent call. A `deny` from `deny-generic-agent.mjs` on the same call still wins over `allow`.
   - **Recommendation:** answer `allow` with the reason `fableOverride: opus → fable`, only when the hook rewrites the model; the hook says nothing otherwise, so every other Agent call is checked as today. If the installed Claude Code applies `updatedInput` without a decision, H1 leaves the decision out and says so in its report.
   - Class: autonomous.
3. **How the conductor learns the override.**
   - The story has `conduct.ts` set `FABLE_OVERRIDE=1` when the resolved setting is on, without saying how `conduct.ts` knows.
   - **Recommendation:** a `--fable-override` flag the runner passes, rather than `conduct.ts` reading the runner's settings file, so a conductor started by hand (`runs.md`) runs its units as the plan says unless asked.
   - Class: autonomous.
