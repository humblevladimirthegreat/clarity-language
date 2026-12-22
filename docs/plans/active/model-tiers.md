# model-tiers handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (C1).

**Landable cut:** none (C1 keeps `fableOverride` beside `modelOverrides` until C8 drops it).

## Work map

- D1 (`MODEL_CHOICES` and `isModelWord` read the registry; every entry point takes exactly its tiers and aliases): C1 done (`MODEL_CHOICES`, `isModelWord`); C2 (`conduct --model`), C4 (story `model`, `backlog new --model`, story edits) open.
- D2 (`npm test`'s story checks fail on a story `model` the registry does not know): C4; open.
- D3 (the runner UI's model selects list the registry's tiers and aliases): C5; open.
- D4 (a phase owner with no `model` runs on the tier `deep`; `WORKER_MODEL` names a tier): C2; open.
- D5 (`fableOverride` is `modelOverrides`: settings key, run-queue flags, a `-p` owner's environment, the launch request): C1 done (key, launch-flag edits, helpers); C2, C3, C5, C8 open.
- D6 (`scripts/hooks/model-override.mjs`, moved with `git mv`, reads the map; `.claude/settings.json` wires it): C6, C8; open.
- D7 (a stored `fableOverride: true` reads as `{ "opus": "fable" }`; `run-queue --status` on the main checkout's live store shows the override it had before): C8; open.
- D8 (the runner's records keep the alias that ran: `owner_model`, a phase's `costs` and `spent` `model`): C2; open.
- D9 (no code outside `scripts/lib/models/`, tests and fixtures names `opus`, `sonnet`, `haiku` or `fable`, but the spend tables and the window probe): C2, C3, C4, C5, C6, C8; open.
- D10 (tests: `resolveModel` with and without overrides, the stored `fableOverride` reading, the hook's decision): C1 done (`resolveModel`); C6 (hook), C8 (stored reading) open.
- D11 (the five procedures name the tier `deep` and `modelOverrides`; `model-providers.md` gains the runner's section): C7; open.
- D12 (`npm run verify -- --changed` passes): C8; open.

- C1 (D1, D4, D5, D10): not landable (keeps `fableOverride` beside `modelOverrides` until C8 drops it).
- C2 (D1, D4, D5, D8, D9): not landable (the old key still stands beside the new until C8).
- C3 (D5, D9): not landable (the old key still stands beside the new until C8).
- C4 (D1, D2, D9): not landable (the old key still stands beside the new until C8).
- C5 (D3, D5, D9): not landable (the old key still stands beside the new until C8).
- C6 (D6, D9, D10): not landable (the hook's new name is unwired until C8 edits `.claude/settings.json`).
- C7 (D11): not landable (the docs name a key the code still carries beside its old one until C8).
- C8 (D5, D6, D7, D9, D10, D12): landable.

Forecast: phase 2 runs C2 to C7 as leaves in one wave (they share no file), then C8 itself, and lands. Sizes by `outline --cluster`: C2 ~60k, C3 ~50k, C4 ~17k, C5 ~35k, C6 ~10k, C7 ~29k.

## Done items that hold

none

## Closed files

- `scripts/lib/models/names.ts`
- `scripts/lib/models/registry.ts`
- `scripts/lib/models/registry.test.ts`
- `scripts/lib/agent-words.ts`
- `scripts/lib/runner-models.ts`
- `scripts/lib/unit-cap.ts`

## Clusters left

1. **C2, the launch path (leaf).** Settles D1, D4, D5, D8, D9. `scripts/lib/run-queue-state.ts` (`OWNER_MODEL` and `CHECKER.model` to `deep`; the unrecorded-model fallbacks to `UNRECORDED_MODEL`), `scripts/conduct.ts` (`--model` through `isModelWord` and `resolveAlias`; `--model-override FROM=TO`, repeatable, for `--fable-override`; `claudeEnv` with `modelOverridesEnv`; `launchModel` by `storyOwnerModel`), `scripts/conduct.test.ts`, `scripts/lib/run-queue-procs.ts` (one `--model-override` per pair), `scripts/lib/run-queue-procs.test.ts`, `scripts/lib/launch-requests.ts` (`modelOverrides` object for `fableOverride`), `scripts/lib/launch-requests.test.ts`, `scripts/launch-driver.test.ts`, `scripts/lib/run-queue-phases.ts` (`PhaseLaunch.modelOverrides`; owner model by `storyOwnerModel`; lines 218 and 1153 read `s.fableOverride ?? false` since C1; `resolveModel("opus", …)` at about line 1217 to `deep`), `scripts/lib/run-queue-prompts.ts` (the retro prompt names the map), `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/git-scenes/run-queue-fable.ts`, `scripts/run-queue-cut.test.ts`, `scripts/lib/run-stats.ts` (line 367 fallback), `scripts/lib/runner-done.ts` (lines 111 and 203), `scripts/lib/full-runs-line.ts` (comments at 140 to 145), `scripts/optimize.ts` (default `deep`, resolved before launch), `scripts/lib/design-search/build-run.ts` (`WORKER_MODEL = "deep"`, resolved by `resolveAlias` in `workerProcess`).
2. **C3, the runner's command line and status (leaf).** Settles D5, D9. `scripts/lib/run-queue-args.ts` (`--model-override FROM=TO` and `--no-model-override FROM`, each `multiple`, read from `given` in order into `LaunchFlags.modelOverrides`, refused early by `parseModelOverride`), `scripts/lib/run-queue-args.test.ts`, `scripts/run-queue.ts` (line 1372 passes `modelOverrides`), `scripts/run-queue.test.ts` (lines 291, 429 to 439, 551 to 556), `scripts/lib/run-queue-world.ts` (line 42: drop `fableOverride: false`, keep `modelOverrides: {}`), `scripts/lib/run-queue-status.ts` (line 134 comment).
3. **C4, story model words (leaf).** Settles D1, D2, D9. `scripts/lib/backlog-files.ts` (lines 50 to 53, 116), `scripts/lib/backlog-files.test.ts` (lines 68, 142 to 144), `scripts/lib/backlog-cli.ts` (lines 184 to 186), `scripts/lib/backlog-story-edit.ts` (lines 110 to 121), `scripts/lib/backlog.ts` (line 50), `scripts/lib/backlog-views.ts` (line 285), `scripts/backlog.test.ts` (lines 340, 441 to 443), and the story-checks test (`backlog.md#story-checks`) gaining a case for an unknown `model`.
4. **C5, the runner UI (leaf).** Settles D3, D5, D9. `scripts/runner-ui.ts` (lines 21, 340 to 349), `scripts/runner-ui/index.html` (line 45: a text field of `FROM=TO` pairs for the checkbox), `scripts/runner-ui/controls.ts` (lines 21, 47), `scripts/runner-ui/settings-form.ts` (lines 13, 50, 99), `scripts/runner-ui/agent-selects.ts` (lines 14 to 75), `scripts/lib/runner-api.ts` (lines 538 to 549), `scripts/runner-ui.test.ts` (lines 217 to 246, 1425 to 1461).
5. **C6, the hook (leaf).** Settles D6, D9, D10. `git mv` `scripts/hooks/fable-override.mjs` to `scripts/hooks/model-override.mjs` and `scripts/hooks/fable-override.test.ts` to `scripts/hooks/model-override.test.ts`; `scripts/hooks/launch-of.mjs` (lines 4 to 5); `scripts/lib/test-processes.tsv` (line 19); `docs/backlog/epics/provider-agnostic.md` (its Related link to the hook). The leaf reports the `.claude/settings.json` line 103 change; the owner makes it in C8.
6. **C7, the docs (leaf).** Settles D11. `docs/meta/procedures/queues.md` (lines 173 to 176, 252, 366, 440), `docs/meta/procedures/backlog.md` (lines 48 and the story checks' `model` sentence), `docs/meta/procedures/planning.md` (line 156), `docs/meta/procedures/runs.md` (line 28), `docs/meta/procedures/conducting.md` (line 116), `docs/meta/model-providers.md` (a new section, id `runner-models`).
7. **C8, the close (owner).** Settles D5, D6, D7, D9, D10, D12. `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/runner-settings-commands.ts` (see **Open files**); `.claude/settings.json` (line 103) and `.claude/agents/phase-owner.md` (line 80), one writer for `.claude/`; then `npm run record-git -- --all --check` and record what it names (`backlog-store-backup`, `run-queue-cloud` at least), `npm run test-doc-reads -- --write` on the branch's changed tests, the D9 grep, `npm run run-queue -- --status` on the live store, the full verify, the landing.

## Open files

- `scripts/lib/run-queue-settings.ts` (C8): drop the old form: `QueueSettings.fableOverride` (about line 84), `NO_STANDING`'s `fableOverride`, the `FABLE_OVERRIDE_MAP` merge in `overridesOf` and `OverrideSettings.fableOverride`, `standingOf`'s and `standingKeys`'s `fableOverride`, `settingsSchema.fableOverride` and its refusal, `LaunchFlags.fableOverride` and its `launchSettings` line, `standingLine`'s `, fableOverride on`; then read a stored `fableOverride` row (true as `FABLE_OVERRIDE_MAP`, false or null as none, a `modelOverrides` row winning) in `parseSettingsValue`, and let `parseSetting` take the key `fableOverride` (null or a boolean), since the store parses each row by key before the next write deletes it.
- `scripts/lib/run-queue-settings.test.ts` (C8): the two `fableOverride` tests at about lines 250 to 275 become the stored-reading test.
- `scripts/lib/runner-settings-commands.ts` (C8): `launchFlagsSchema.fableOverride` (line 49).

## Facts

- `scripts/lib/models/names.ts` (no Node import; imports `models.json` with `{ type: "json" }`, which `tsc` and esbuild take): `TIERS`, `Tier`, `ALIASES`, `MODEL_NAMES` (tiers then aliases: `frontier, deep, standard, fast, fable, opus, sonnet, haiku, local`), `isTier`, `isAlias`, `isModelName`, `UNRECORDED_MODEL` (`"opus"`, the alias a record that kept no model ran on), `FABLE_OVERRIDE_MAP` (`{ opus: "fable" }`).
- `scripts/lib/models/registry.ts`: `resolveAlias(name, opts?)` gives a tier's alias (through `MODEL_TIER_<TIER>`) or an alias itself, throwing `UnknownModelError` with the known names; it needs no id.
- `scripts/lib/agent-words.ts`: `MODEL_CHOICES: readonly string[] = MODEL_NAMES`.
- `scripts/lib/run-queue-settings.ts`: `ModelOverrides` (`Readonly<Record<string, string>>`), `ModelOverrideEdit` (`{ from, to: string | null }`), `MODEL_OVERRIDES_ENV = "MODEL_OVERRIDES"`, `modelOverrideRefusal(from, to)` (null for two different aliases), `parseModelOverride(text)` (`{ from, to }` or a refusal string), `modelOverridesText(map, sep = " ")`, `modelOverridesEnv(map)` (`{ MODEL_OVERRIDES: "a=b,c=d" }`, `{}` for none), `editedOverrides(map, edits)`, `OverrideSettings`, `overridesOf(settings)`; `QueueSettings.modelOverrides` (required, `{}` by default) and `fableOverride?` (optional, so leaves drop it from literals); settings key `modelOverrides` (row: the map or null; an empty map from a launch's edits is stored as null); `LaunchFlags.modelOverrides?: readonly ModelOverrideEdit[]`, applied in order over the stored map; `standingLine` adds `, modelOverrides a=b c=d`; `isModelWord` is `isModelName`.
- `scripts/lib/runner-models.ts`: `resolveModel(model, settings)` (tier to alias, then the map; one step), `ownerModel(settings)`, `storyOwnerModel(storyModel, settings)` (a story's own model resolved by `resolveAlias`, no override; none takes `ownerModel`), `checkerAgent(settings)`. It is apart from `run-queue-settings.ts` so the settings module imports no registry.
- `runner-settings-commands.ts`'s `launchFlagsSchema.modelOverrides`: an array of `{ from: string, to: string | null }`.
- `scripts/lib/unit-cap.ts`'s `mainEnvFile` now asks git itself (`cleanGit.gitRaw`, the same `rev-parse` call `mainRoot` made), so the registry no longer imports `scripts/unit-worktree.ts`: that import closed an import cycle through `conduct.ts` that the load-order lint refused.
- The registry (landed by `model-providers`): `resolveModelName(name, opts)` returns `{ name, tier, override, alias, provider, entry, id, price }`; `local` needs an id env.
- The runner UI page (`scripts/runner-ui/`) is bundled by esbuild for the browser: what it imports takes no Node import.
- The store keeps one row per settings key and parses each row by key (`parseSetting`); after a command, a row the new settings leave out is deleted.
- A new or renamed settings key changes the store snapshot that git scenes record: `npm run record-git -- --all --check` names the modules to record.
- The live store on the main checkout holds no override on: `--status` printed `settings: parallel 2, phaseCap 8, contextThreshold 300 (default), focus forms-from-rows.md`.
- The runner's `owner` setting was retired before this story (`run-queue --owner` is an unknown flag, the runner UI refuses `owner`), so D1's `owner` part has nothing to change.
- `reload` is `true` on this story: the runner reloads on its new code after the merge.
- Not code under D9: `src/generated/english-wordnet.json` (the English word *opus*); `scripts/lib/design-search/structural-reply.json` and `learner-reply.json` (test fixtures); `scripts/lib/backlog-store-contract.ts` (test code); `scripts/lib/git-answers/*.json` (recordings).
- Leaves never edit `.claude/`: they report its changes as exact old and new text.
- Approach check: none called for (one migration, not cases of a recipe).

## Decisions settled

- **Compatibility while callers move** (autonomous, code shape): C1 keeps `fableOverride` beside the new `modelOverrides` (merged into the map), so C2 to C7 run at once on a tree that type-checks and passes; C8 drops it.
- **The map's spelling** (autonomous, code shape): `FROM=TO`, both aliases (never a tier), `FROM` not `TO`; several pairs joined by `,` in `MODEL_OVERRIDES` (unset when the map is empty), by a space in the status line and the UI field; the launch request carries `modelOverrides` as an object (`{}` for none); the hook's reason reads `modelOverrides: FROM → TO`.
- **A story's own `model`** (autonomous, stated by an owner: `queues.md` says a story's `model` runs over the override): a tier there resolves to its alias, and no override applies to it (`storyOwnerModel`); the default `deep`, the checkers' tier and every other launch go through `resolveModel`.
- **Flags** (autonomous, code shape): `run-queue --model-override FROM=TO` sets one pair and `--no-model-override FROM` drops one, each repeatable, applied in command-line order; `conduct --model-override FROM=TO`, repeatable, replaces `--fable-override`.
- **The UI's override field** (autonomous, code shape): a text field of `FROM=TO` pairs, empty for none, checked by the server as the flags are.
- **Legacy names** (autonomous, code shape): `UNRECORDED_MODEL` and `FABLE_OVERRIDE_MAP` live in `scripts/lib/models/names.ts`, so no runner code names a model.
- **`local` and the other aliases** (autonomous, following the story): every tier and alias is a model word; a launch on an alias whose provider is not the Claude CLI fails at `claude --model` until the agent runtime story.
- **Test file names** (autonomous, code shape): `run-queue-fable.test.ts` and its git scene keep their names.
- **The registry's `.env` lookup** (autonomous, code shape): `mainEnvFile` asks git directly rather than through `unit-worktree.ts`, ending the import cycle the registry's new importers made.
