# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, phase 1 done: the map and C1.
**Landable cut:** C1: D2a holds through it; its commit is in the runner's clone and not pushed.

Two repositories. **The runner's part** is on the branch `ageben/runner-changes-anywhere` of the runner's clone, in the worktree `/home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere` (called **W** below; paths that start with `src/`, `docs/`, `agents/` or `samples/` are W's where this page says *in W*). **The project's part** is on this branch. Never edit the installed copy in `.runner/node_modules/`.

Work in W with `( cd W && … )`. Its checks: `npm run -s typecheck` (9 s), `npm test -- src/FILE.test.ts` (1 s for a small one), `npm run -s lint` (19 s), and all tests with `npm test` (2 min 17 s, 2,675 pass at C1). At each phase's end, write `git -C W bundle create <this checkout>/tmp/state/story-runner.bundle origin/main..ageben/runner-changes-anywhere`: W is in the container's own layer, so a rebuild of the container would lose its commits.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C3.
- D2a (the setting that names the clone, and the settings page): C1, done. D2b (the dev container's lasting clone and login): C7.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C3.
- D4 (the hook that refuses an edit of the installed runner): C2.
- D5 (the landing's order, stopped after each step and gone on with): C4.
- D6 (the merge leaves the pin alone, and the update is asked for after it): C5.
- D7 (two projects land one after the other): C4.
- D8 (the runner's own checks hold a landing): C5.
- D9 (a refused push stops the story and keeps its work): C4.
- D10 (a new setting has a default; an older settings file is kept in a test): C5.
- D11 (optimizations and the ledger, between the two repositories): C6.
- D12 (a real change landed this way: the follow-up on a landing that failed after its merge): C7.
- D13 (`npm run verify -- --changed` passes): C7.

Clusters, each with its size by `outline --cluster`:

- C1 (D2a), done: landable.
- C2 (D4), about 50k: landable.
- C3 (D1, D3), about 177k: not landable (a story with the target would have no landing for its runner branch until C4).
- C4 (D5, D7, D9), about 170k: not landable (the update after the merge is C5's, so a landed change would never be asked for).
- C5 (D6, D8, D10), about 100k: landable.
- C6 (D11), about 101k: landable.
- C7 (D2b, D12, D13), about 45k: landable.

Forecast: 5 phases (C1 with the map; C2 and C3; C4; C5 and C6; C7). Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `.runner/rules/optimizations.md`.

## Done items that hold

- D2a: `src/lib/runner-clone.test.ts` in W, phase 1. The clone is `/home/node/.local/state/story-runner/clone`, and `runner-clone.json` beside it names it. The settings page says so under *The clone to change it in*; C7 adds what the dev container does.

## Closed files

None of this checkout's. In W, without backticks since the handoff check looks each path up in this checkout: runner-clone.ts, runner-clone.test.ts and machine-folder.ts, all under src/lib.

## Clusters left

All paths of C2 to C6 are W's unless said otherwise.

1. C2 (D4): a hook that refuses an edit of the installed runner, by Edit, Write, MultiEdit or a Bash command, through a worktree's link too, and names the clone (`runnerClone`), or the setting when the machine names none. A file of its own under the hooks, its rule in `RULES` of the Bash hook and in `BASH_DENIALS`, and an entry under `Edit|Write|MultiEdit` in `hooks.json`. `writeTargets` of the hook `procedure-at-edit` (lines 279 to 289) finds redirects, `tee`, `sed -i` and `perl -i`, and `writesInline` (231) an inline script; `cp`, `mv`, `rm`, `ln`, `git -C <install>` and a relative path after a `cd` are not covered by it. `update`, `setup` and `npm ci --prefix .runner` still pass: test each. A run worktree with an install of its own (C3) is refused too, since the edit belongs in the runner's worktree.
2. C3 (D1, D3): `target` in `storyFileSchema` (`backlog-files.ts`, 31 to 105) and the frontmatter table of the backlog page; the runner's worktree beside the one `makeWorktree` makes (`run-queue-procs.ts`, 596 to 612), its branch named `<project>/<id>`; an install of the run worktree's own in place of the link that `seedWorktree` makes (`seed-worktree.ts`, 14 to 38), refreshed when the runner's worktree changes; the prompt's sentence on which worktree is which (`buildPrompt`, `conduct.ts`, 347 to 391); clean-up (`worktree-gc.ts`, `backlog-doctor.ts`); the rehearsal command; the phase owner's agent file, whose rule on never pushing has to name the clone.
3. C4 (D5, D7, D9): one new module that rebases, checks and pushes a runner branch under the clone's merge lock (`withMergeLock`, `runner-lock.ts`, 223 to 267, takes the root), called by the runner's merge (`merge` and `mergeCommit`, `run-queue-phases.ts`, 696 to 980) and by a session build's landing (`mergeClaim`, `run-story-land.ts`, 465 to 528); its step in `JOURNAL_STEPS` (`backlog-schemas.ts`, 193 to 202) and its place, event, rows and impossible pairs in `story-states.json`; the store's version raised with an upgrade step; the merge's section of the queue page.
4. C5 (D6, D8, D10): `askUpdate` after the merge (`runner-update.ts`, 60 to 62) with a second story under way in its test; the check that no file names a project; the older settings file; the three samples and every recording as a landing's gate.
5. C6 (D11): in W `optimize.ts`, `optimization-ledger.ts`, the optimizations page, the agents `retro` and `optimization-applier`, and a ledger of the runner's own; in this checkout `docs/meta/optimization-ledger.md` and `.runner/rules/optimizations.md`. Sort the entries by a script over their **Change:** paths, the old paths mapped to the runner's by Git's renames.
6. C7 (D2b, D12, D13): in this checkout `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `AGENTS.md` and `docs/backlog/follow-ups.md`; in W the follow-up's fix (`land` and `finishLanding`, `run-story-land.ts`, 187 to 317). Then the landings, the update (`npm run update -- <commit>`) and the story's close.

## Open files

None.

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- `docs/meta/optimization-ledger.md` is 2.3 MB with about 300 entries, and its check looks each **Applied** commit up in Git (`gitHasCommit`), which the runner's repository does not have for an entry that moves.
- `runner-script-names.test.ts` in W fails on runner code that writes out one of this repo's settings or names a script of it. Nothing checks for the project's name itself, nor in the pages; `separate-runner.md#changes` asks for it.
- From C1, in W: `export type RunnerClone = { clone: string } | { refusal: string }` and `export function runnerClone(machine: string, env: NodeJS.ProcessEnv = process.env): RunnerClone` (`runner-clone.ts`; `machine` is what `machineFolder(mainRoot)` gives; a malformed file throws); `export const CLONE_FILE = "runner-clone.json"`; `export function folderPath(set: string, what: string, env?: NodeJS.ProcessEnv): string` (`machine-folder.ts`). A hook may import both under plain `node`.
- A hook's rule is `export function rule(input): { deny: string } | null`, and its file ends with `if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["<name>", rule]], { exit2: true })` (`guard-worktree-cd.mjs` is a small example).
- The pages in W write its own paths as `runner/src/…`, and a section takes an `<a id>` line.
- In W, `npm ci` leaves the install script of `esbuild` unrun, and all tests pass without it.

## Decisions settled

- **Who pushes this story's runner change** (autonomous, stated by an owner): the owner of the last phase, by `docs/meta/code-layout.md#runner-edge`: "A story of this repo that changes the runner does both, the push before the update." The phase owner's file says that an owner never pushes, since the runner does that between phases; the runner does so for this repository's branch and not for the clone. The push goes to the runner's `main` once its own checks pass, never forced. No phase before C6 pushes anything, so the user can still say otherwise.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
