# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, phase 1 (map).
**Landable cut:** none (no cluster is built yet).

Two repositories. **The runner's part** is built in a clone of `https://github.com/humblevladimirthegreat/story-runner.git`, on the branch `ageben/runner-changes-anywhere`; paths that start with `src/`, `docs/`, `agents/` or `samples/` below are that clone's. **The project's part** is on this branch. Until the clone holds a change, the installed copy in this checkout is the same commit (`eeeef652d1`), so it can be read there and never edited.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C2.
- D2a (the setting that names the clone, and the settings page): C1. D2b (the dev container's lasting clone and login): C6.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C2.
- D4 (the hook that refuses an edit of the installed runner): C1.
- D5 (the landing's order, stopped after each step and gone on with): C3.
- D6 (the merge leaves the pin alone, and the update is asked for after it): C4.
- D7 (two projects land one after the other): C3.
- D8 (the runner's own checks hold a landing): C4.
- D9 (a refused push stops the story and keeps its work): C3.
- D10 (a new setting has a default; an older settings file is kept in a test): C4.
- D11 (optimizations and the ledger, between the two repositories): C5.
- D12 (a real change landed this way: the follow-up on a landing that failed after its merge): C6.
- D13 (`npm run verify -- --changed` passes): C6.

Clusters, each with its size by `outline --cluster`:

- C1 (D2a, D4), about 76k: landable.
- C2 (D1, D3), about 177k: not landable (a story with the target would have no landing for its runner branch until C3).
- C3 (D5, D7, D9), about 170k: not landable (the update after the merge is C4's, so a landed change would never be asked for).
- C4 (D6, D8, D10), about 100k: landable.
- C5 (D11), about 101k: landable.
- C6 (D2b, D12, D13), about 45k: landable.

Forecast: 5 phases (C1 with the map; C2; C3; C4 and C5; C6). Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `.runner/rules/optimizations.md`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D2a, D4), in the clone: the machine's setting for the clone (`src/lib/machine-folder.ts`), a hook `deny-installed-edit` with its rule in `src/hooks/bash.mjs`, `src/hooks/bash-denials.mjs` and `hooks.json`, `docs/project-settings.md` and `docs/slots.md`.
2. C2 (D1, D3), in the clone: `target` in `storyFileSchema` (`src/lib/backlog-files.ts`, lines 31 to 105) and `docs/backlog.md`; the second worktree beside `makeWorktree` (`src/lib/run-queue-procs.ts`, 596 to 612); an install of the run worktree's own in place of the link that `seedWorktree` makes (`src/lib/seed-worktree.ts`); the prompt's sentence (`buildPrompt`, `src/conduct.ts`, 347 to 391); clean-up in `src/lib/worktree-gc.ts` and the doctor (`src/lib/backlog-doctor.ts`); the rehearsal command.
3. C3 (D5, D7, D9), in the clone: one new module that lands a runner branch, called by the runner's merge (`merge` and `mergeCommit`, `src/lib/run-queue-phases.ts`, 696 to 980) and by a session build's landing (`mergeClaim`, `src/lib/run-story-land.ts`, 465 to 528); its step in `JOURNAL_STEPS` (`src/lib/backlog-schemas.ts`, 193 to 202) and its place in `src/lib/story-states.json`; `docs/queues.md`.
4. C4 (D6, D8, D10), in the clone: `askUpdate` after the merge (`src/lib/runner-update.ts`), the check that no file names a project (`src/lints/`), the older settings file, the samples.
5. C5 (D11): in the clone `src/optimize.ts`, `src/optimization-ledger.ts`, `docs/optimizations.md`, `agents/retro.md`, `agents/optimization-applier.md` and a ledger of the runner's own; here `docs/meta/optimization-ledger.md` and `.runner/rules/optimizations.md`.
6. C6 (D2b, D12, D13): `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `AGENTS.md`, `docs/backlog/follow-ups.md`; in the clone the follow-up's fix (`land` and `finishLanding`, `src/lib/run-story-land.ts`, 187 to 317), then both landings and the update; the story's close.

## Open files

None.

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- `docs/meta/optimization-ledger.md` is 2.3 MB with about 300 entries, and its check looks each **Applied** commit up in Git (`gitHasCommit`), which the runner's repository does not have for an entry that moves.
- Nothing yet checks that the runner's files name no project; `epics/separate-runner.md#changes` asks for it.

## Decisions settled

- **Who pushes this story's runner change** (autonomous, stated by an owner): the owner of the last phase, by `docs/meta/code-layout.md#runner-edge`: "A story of this repo that changes the runner does both, the push before the update." The phase owner's file says that an owner never pushes, since the runner does that between phases; the runner does so for this repository's branch and not for the clone. The push goes to the runner's `main` once its own checks pass, never forced. No phase before C6 pushes anything, so the user can still say otherwise.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
