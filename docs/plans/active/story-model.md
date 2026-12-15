# story-model: a story's own phase-owner model

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight).

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | frontmatter `model`, refused by the story checks when `--owner` would refuse it | C1 | open |
| D2 | `backlog new --model M`, `backlog show` prints it | C2 | open |
| D3 | the runner launches on the story's `model` over `owner` and `fableOverride`, else `owner` through `fableOverride`; three tests | C3 | open |
| D4 | `npm run conduct` launches on the story's `model` by the same rule | C4 | open |
| D5 | `full-runs.jsonl` phase line records the owner's model; an older line reads as unknown | C4 | open |
| D6 | the runner UI's story line shows the model beside `effort` | C5 | open |
| D7 | `backlog.md#frontmatter-fields`, `queues.md#standing-keys`, `queues.md#the-phase-owner`, `planning.md#choosing-effort` | C6 | open |
| D8 | `npm run verify -- --changed` passes | C6, checked after each cluster | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1): `scripts/lib/backlog-files.ts` (`storyFileSchema`, `FRONT_KEYS`, `OPTIONAL_KEYS`, `KEY_PROBLEMS`), `scripts/lib/backlog.ts` (`StoryFront`, `FRONT_KEYS`, `OPTIONAL_KEYS`), `scripts/lib/backlog-files.test.ts`.
2. **C2** (D2): `scripts/backlog.ts` (`new` flags and its parse near line 539, the write near line 1024, `showLines`), `scripts/backlog.test.ts`.
3. **C3** (D3): `scripts/lib/run-queue-phases.ts` (the model resolved near line 83), `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/git-scenes/run-queue-fable.ts`, `scripts/lib/run-queue-world.ts` if a story's front needs it.
4. **C4** (D4, D5): `scripts/conduct.ts` (`--model` flag, `ConductArgs`, a `launchModel` beside `launchEffort`, `ownerModel`, `main`), `scripts/conduct.test.ts`, `scripts/lib/full-runs-line.ts` (`owner_model`), `scripts/lib/token-report-story.ts` (`StorySession`, `stepLines`) and its test.
5. **C5** (D6): `scripts/lib/run-queue-status.ts` (the story view's `effort`), `scripts/lib/runner-api.ts` (its schema), `scripts/runner-ui/backlog-panel.ts` (`effortCell`, the story row near line 301), `scripts/runner-ui/cards.ts` (the story card near line 220), `scripts/lib/run-queue-status.test.ts`.
6. **C6** (D7, D8): `docs/meta/procedures/backlog.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/planning.md`.

## Open files

None yet.

## Facts

- `parseOwnerSetting(word)` (`scripts/lib/run-queue-settings.ts`) accepts a word with no `/` and no whitespace; the `model` check is the same test.
- `standingOf` already puts a left-out `owner` through `resolveAgent`, so `tr.settings.owner.model` is the owner setting through `fableOverride`; `run-queue-phases.ts` then put it through `resolveModel` a second time, which ran an explicit `opus` owner on `fable` against `queues.md#standing-keys`.
- The runner always passes `--model` to `conduct`, so the runner resolves the story's `model` itself and `conduct`'s flag wins over the story file.
- `ownerModel` in `conduct.ts` read `opus` as `fable` under `--fable-override`, though the owner was launched on `--model` as given.

## Decisions settled

1. *Autonomous* (pages and tools in line): the runner's owner model is `story.spec.model ?? s.owner.model`, dropping the second `resolveModel`, so an explicit `owner` wins over `fableOverride` as `queues.md#standing-keys` says and the story assumes.
2. *Autonomous* (following the design): `conduct` resolves `--model`, else the story's `model`, else `opus` through `--fable-override`; `ownerModel` records the model launched, unmapped.
3. *Autonomous* (code shape): the runner UI shows the story's `model` in a cell beside `effort`, empty with a title naming the `owner` setting when the story sets none.
4. *Autonomous* (code shape): the token report shows a phase owner's model from `owner_model` (`model ?` when the line keeps none), as it shows `effort`.
