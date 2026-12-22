# model-tiers handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).

**Landable cut:** none (preflight: no cluster is on the branch yet).

## Work map

- D1 (`MODEL_CHOICES` and `isModelWord` read the registry; every entry point takes exactly its tiers and aliases): C1, C2, C4; open.
- D2 (`npm test`'s story checks fail on a story `model` the registry does not know): C4; open.
- D3 (the runner UI's model selects list the registry's tiers and aliases): C5; open.
- D4 (a phase owner with no `model` runs on the tier `deep`; `WORKER_MODEL` names a tier): C1, C2; open.
- D5 (`fableOverride` is `modelOverrides`: settings key, run-queue flags, a `-p` owner's environment, the launch request): C1, C2, C3, C5, C8; open.
- D6 (`scripts/hooks/model-override.mjs`, moved with `git mv`, reads the map; `.claude/settings.json` wires it): C6, C8; open.
- D7 (a stored `fableOverride: true` reads as `{ "opus": "fable" }`; `run-queue --status` on the main checkout's live store shows the override it had before): C8; open.
- D8 (the runner's records keep the alias that ran: `owner_model`, a phase's `costs` and `spent` `model`): C2; open.
- D9 (no code outside `scripts/lib/models/`, tests and fixtures names `opus`, `sonnet`, `haiku` or `fable`, but the spend tables and the window probe): C2, C3, C4, C5, C6, C8; open.
- D10 (tests: `resolveModel` with and without overrides, the stored `fableOverride` reading, the hook's decision): C1, C6, C8; open.
- D11 (the five procedures name the tier `deep` and `modelOverrides`; `model-providers.md` gains the runner's section): C7; open.
- D12 (`npm run verify -- --changed` passes): C8; open.

- C1 (D1, D4, D5, D10): not landable (keeps `fableOverride` beside `modelOverrides` until C8 drops it).
- C2 (D4, D5, D8, D9): not landable (the old key still stands beside the new until C8).
- C3 (D5, D9): not landable (the old key still stands beside the new until C8).
- C4 (D1, D2, D9): not landable (the old key still stands beside the new until C8).
- C5 (D3, D5, D9): not landable (the old key still stands beside the new until C8).
- C6 (D6, D9, D10): not landable (the hook's new name is unwired until C8 edits `.claude/settings.json`).
- C7 (D11): not landable (the docs name a key the code still carries beside its old one until C8).
- C8 (D5, D6, D7, D9, D10, D12): landable.

Forecast: one phase. C1 and C8 are the owner's (C1 ~56k by `outline --cluster`, C8 small); C2 to C7 share no file and go to leaves in one wave after C1's commit (C2 ~60k, C3 ~50k, C4 ~17k, C5 ~35k, C6 ~10k, C7 ~29k). The story's `size` is 2, inside the trigger: no resize.

## Done items that hold

none

## Closed files

none

## Clusters left

1. **C1, the core (owner).** Settles D1, D4, D5, D10. `scripts/lib/models/names.ts` (new), `scripts/lib/models/registry.ts`, `scripts/lib/models/registry.test.ts`, `scripts/lib/agent-words.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/runner-settings-commands.ts`, `scripts/lib/runner-settings-commands.test.ts`. The model words from the registry, `resolveModel` with tiers and the map, the `modelOverrides` settings key and its launch-flag edits, kept beside `fableOverride` (old form) so every caller still type-checks and passes.
2. **C2, the launch path (leaf).** Settles D4, D5, D8, D9. `scripts/lib/run-queue-state.ts`, `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-procs.test.ts`, `scripts/lib/launch-requests.ts`, `scripts/lib/launch-requests.test.ts`, `scripts/launch-driver.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/git-scenes/run-queue-fable.ts`, `scripts/run-queue-cut.test.ts`, `scripts/lib/run-stats.ts`, `scripts/lib/runner-done.ts`, `scripts/lib/full-runs-line.ts`, `scripts/optimize.ts`, `scripts/lib/design-search/build-run.ts`.
3. **C3, the runner's command line and status (leaf).** Settles D5, D9. `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-status.ts`.
4. **C4, story model words (leaf).** Settles D1, D2, D9. `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog-cli.ts`, `scripts/lib/backlog-story-edit.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-views.ts`, `scripts/backlog.test.ts`, and the story-checks test (`backlog.md#story-checks`).
5. **C5, the runner UI (leaf).** Settles D3, D5, D9. `scripts/runner-ui.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/agent-selects.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui.test.ts`.
6. **C6, the hook (leaf).** Settles D6, D9, D10. `scripts/hooks/fable-override.mjs` to `scripts/hooks/model-override.mjs` and `scripts/hooks/fable-override.test.ts` to `scripts/hooks/model-override.test.ts` (`git mv`), `scripts/hooks/launch-of.mjs`, `scripts/lib/test-processes.tsv`, `docs/backlog/epics/provider-agnostic.md` (its Related link to the hook).
7. **C7, the docs (leaf).** Settles D11. `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/conducting.md`, `docs/meta/model-providers.md`.
8. **C8, the close (owner).** Settles D5, D6, D7, D9, D10, D12. `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/runner-settings-commands.ts`, `scripts/lib/runner-settings-commands.test.ts` (drop `fableOverride`; a stored `fableOverride` row reads as the map), `.claude/settings.json`, `.claude/agents/phase-owner.md` (one writer for `.claude/`), `scripts/lib/test-doc-reads.json`, `scripts/lib/build-job-reads.json`; the D9 grep, the `--status` check on the live store, the full verify.

## Open files

none

## Facts

- The registry (`scripts/lib/models/registry.ts`, landed by `model-providers`): `TIERS` `frontier`, `deep`, `standard`, `fast`; aliases `fable`, `opus`, `sonnet`, `haiku`, `local` in `models.json`; `resolveModelName(name, opts)` returns `{ name, tier, override, alias, provider, entry, id, price }` and throws `UnknownModelError` (unknown name) or `ModelIdUnsetError` (`local` with no id env); `knownModelNames(file)` lists tiers then aliases; `MODEL_TIER_<TIER>` in the env or the main checkout's `.env` moves a tier.
- The runner UI page (`scripts/runner-ui/`) is bundled by esbuild for the browser, so `agent-words.ts` and anything the page imports take no Node import: C1's `names.ts` reads `models.json` by a JSON import.
- The store keeps one row per settings key (`settingsSchema` in `run-queue-settings.ts`, `settingsOfRows` and `rowsOfSettings` in `runner-settings-commands.ts`).
- The live store on the main checkout holds no override on today: `--status` prints `settings: parallel 2, phaseCap 8, contextThreshold 300 (default), focus forms-from-rows.md`.
- The runner's `owner` setting was retired before this story (`run-queue --owner` is an unknown flag, the runner UI refuses `owner`), so D1's `owner` part has nothing left to change.
- `reload` is `true` on this story: the runner reloads on its new code after the merge, so no old launch request or `FABLE_OVERRIDE=1` environment outlives it.
- Not code under D9: `src/generated/english-wordnet.json` (the English word *opus*); `scripts/lib/design-search/structural-reply.json` and `learner-reply.json` are test fixtures; `scripts/lib/backlog-store-contract.ts` is test code; `scripts/lib/git-answers/backlog-store-backup.json` is a fixture.
- Approach check: none called for (one migration, not cases of a recipe).

## Decisions settled

- **Compatibility while callers move** (autonomous, code shape): C1 keeps `fableOverride` beside the new `modelOverrides` (merged into the map), so C2 to C7 run at once on a tree that type-checks and passes; C8 drops it.
- **The map's spelling** (autonomous, code shape): `FROM=TO`, both aliases (never a tier), `FROM` not `TO`; several pairs joined by `,` in the `MODEL_OVERRIDES` environment variable a `-p` owner gets (unset when the map is empty), by a space in the status line (`, modelOverrides opus=fable`); the launch request carries `modelOverrides` as an object (`{}` for none); the store row `modelOverrides` holds the object or null.
- **A story's own `model`** (autonomous, stated by an owner: `queues.md` says a story's `model` runs over the override): a tier there resolves to its alias through the registry, and no override applies to it; the default `deep`, the checkers' tier and every other launch go through `resolveModel`, tier then map.
- **Flags** (autonomous, code shape): `run-queue --model-override FROM=TO` sets one pair and `--no-model-override FROM` drops one, each repeatable, applied in command-line order over the stored map; `conduct --model-override FROM=TO`, repeatable, replaces `--fable-override`.
- **The UI's override field** (autonomous, code shape): a text field of `FROM=TO` pairs, empty for none, checked by the server as the flags are.
- **Legacy names** (autonomous, code shape): what an old record ran on when it kept no model (`opus`) and what a stored `fableOverride: true` meant (`{ "opus": "fable" }`) live in `scripts/lib/models/names.ts`, so no runner code names a model.
- **`local` and the other aliases** (autonomous, following the story): every tier and alias is a model word, as D1 says; a launch on an alias whose provider is not the Claude CLI fails at `claude --model` until the agent runtime story.
- **Test file names** (autonomous, code shape): `run-queue-fable.test.ts` and its git scene keep their names; they test the `opus` to `fable` map, still the live case.
