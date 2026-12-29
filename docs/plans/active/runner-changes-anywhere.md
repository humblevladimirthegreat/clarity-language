# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, phase 2 done: C2 and C3.
**Landable cut:** C2: D2a and D4 hold through it; its commits are in the runner's clone and not pushed.

Two repositories. **The runner's part** is on the branch `ageben/runner-changes-anywhere` of the runner's clone, in the worktree `/home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere` (called **W** below; paths that start with `src/`, `docs/`, `agents/` or `samples/` are W's where this page says *in W*). **The project's part** is on this branch. Never edit the installed copy in `.runner/node_modules/`.

Work in W with `( cd W && … )`. Its checks: `npm run -s typecheck` (9 s), `npm test -- src/FILE.test.ts` (1 s for a small one), `npm run -s lint` (19 s), and all tests with `npm test` (about 3 min, 2,687 pass at C3). At each phase's end, write `git -C W bundle create <this checkout>/tmp/state/story-runner.bundle origin/main..ageben/runner-changes-anywhere`: W is in the container's own layer, so a rebuild of the container would lose its commits.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C3, done.
- D2a (the setting that names the clone, and the settings page): C1, done. D2b (the dev container's lasting clone and login): C7.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C3, done.
- D4 (the hook that refuses an edit of the installed runner): C2, done.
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
- C2 (D4), done: landable.
- C3 (D1, D3), done: not landable (a story with the target would have no landing for its runner branch until C4).
- C4 (D5, D7, D9), about 170k: not landable (the update after the merge is C5's, so a landed change would never be asked for).
- C5 (D6, D8, D10), about 100k: landable.
- C6 (D11), about 101k: landable.
- C7 (D2b, D12, D13), about 45k: landable.

Forecast: 5 phases (C1 with the map; C2 and C3; C4; C5 and C6; C7). Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `.runner/rules/optimizations.md`.

## Done items that hold

- D2a: `src/lib/runner-clone.test.ts` in W, phase 1. The clone is `/home/node/.local/state/story-runner/clone`, and `runner-clone.json` beside it names it. The settings page says so under *The clone to change it in*; C7 adds what the dev container does.
- D4: `src/hooks/deny-installed-runner.test.ts` in W, phase 2. The project gets the hook when `update` runs `setup` (C7).
- D1 and D3: `src/sample-runner-story.test.ts` in W, phase 2. It runs the shell sample's story change-the-runner from its take-up through a rehearsal of another story, with a stand-in for `npm`.

## Closed files

None of this checkout's. In W, without backticks since the handoff check looks each path up in this checkout:

- under src/lib: runner-clone.ts, machine-folder.ts, runner-worktree.ts, own-install.ts, own-install-mark.ts, runner-story.ts, rehearsal.ts, backlog-store-rehearsal.ts, backlog-files.ts, seed-worktree.ts, with their tests
- under src/hooks: deny-installed-runner.mjs, shell-writes.mjs, bash.mjs, bash-denials.mjs, with their tests; and hooks.json
- src/rehearse.ts, src/conduct.ts, samples/rehearsal, samples/claude.mjs

## Clusters left

All paths of C4 to C6 are W's unless said otherwise.

1. C4 (D5, D7, D9): one new module that rebases, checks and pushes a runner branch under the clone's merge lock (`withMergeLock`, `runner-lock.ts`, 223 to 267, takes the root), called by the runner's merge (`merge` and `mergeCommit`, `run-queue-phases.ts`, 696 to 980) and by a session build's landing (`mergeClaim`, `run-story-land.ts`, 465 to 528); its step in `JOURNAL_STEPS` (`backlog-schemas.ts`, 193 to 202) and its place, event, rows and impossible pairs in `story-states.json`; the store's version raised with an upgrade step; the merge's section of the queue page. Then the clean-up that C3 left to it: once the runner's branch is pushed, `removeRunnerWorktree` at the merge's `cleanup` step (`run-queue-phases.ts`, about 736 to 746), in `mergeClaim`'s, and in `cleanUpRun` (`backlog.ts`, about 577); a line of `worktree-gc.ts` or of `backlog-doctor.ts` for a runner's worktree whose story is done. A test can go on from the story change-the-runner of the shell sample.
2. C5 (D6, D8, D10): `askUpdate` after the merge (`runner-update.ts`, 60 to 62) with a second story under way in its test; the check that no file names a project; the older settings file; the three samples and every recording as a landing's gate.
3. C6 (D11): in W `optimize.ts`, `optimization-ledger.ts`, the optimizations page, the agents `retro` and `optimization-applier`, and a ledger of the runner's own; in this checkout `docs/meta/optimization-ledger.md` and `.runner/rules/optimizations.md`. Sort the entries by a script over their **Change:** paths, the old paths mapped to the runner's by Git's renames.
4. C7 (D2b, D12, D13): in this checkout `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `AGENTS.md`, `package.json` (a script `rehearse`, beside `procedure`) and `docs/backlog/follow-ups.md`; in W the follow-up's fix (`land` and `finishLanding`, `run-story-land.ts`, 187 to 317). Then the landings, the update (`npm run update -- <commit>`) and the story's close.

## Open files

None.

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- `docs/meta/optimization-ledger.md` is 2.3 MB with about 300 entries, and its check looks each **Applied** commit up in Git (`gitHasCommit`), which the runner's repository does not have for an entry that moves.
- `runner-script-names.test.ts` in W fails on runner code that writes out one of this repo's settings or names a script of it. Nothing checks for the project's name itself, nor in the pages; `separate-runner.md#changes` asks for it.
- From C1, in W: `export type RunnerClone = { clone: string } | { refusal: string }` and `export function runnerClone(machine: string, env: NodeJS.ProcessEnv = process.env): RunnerClone` (`runner-clone.ts`; `machine` is what `machineFolder(mainRoot)` gives; a malformed file throws); `export const CLONE_FILE = "runner-clone.json"`; `export function folderPath(set: string, what: string, env?: NodeJS.ProcessEnv): string` (`machine-folder.ts`). A hook may import both under plain `node`.
- From C3, in W: `type RunnerWorktree = { path: string; branch: string }` and `runnerWorktree(root: string, id: string, env?): RunnerWorktree` (the machine's `worktrees/<project>-<id>` on the branch `<project>/<id>`, which is what W itself is); `type RunnerWork = { commits: string[]; uncommitted: string[] }` and `runnerWork(root: string, id: string, git: GitRun, env?): RunnerWork | null` (what `origin/HEAD` of the clone does not hold; null with no clone, or neither branch nor folder); `removeRunnerWorktree(root: string, id: string, git: GitRun, { force?: boolean; env? }?): string | null` (null when it is gone, else why; unpushed work is refused unless `force`, which tags it `dropped/<branch>`); all in `runner-worktree.ts`. The abort and a session build's release call the last one already.
- `runnerWork` compares with the clone's `origin/HEAD` as last fetched, so after a push fetch first.
- `Story.target` is `"runner"` or left out. `readiness` blocks such a story as `incomplete` on a machine with no clone, and `validateFiles` refuses `cloud` true on it.
- The changed runner's `store.apply` and `migrate --write` refuse the project's own store (`ownInstallRefusal`), by the mark `.own-install.json` in the run worktree's packages folder. The landing is the pinned runner's process, so it is not held by this.
- `SampleProject` has a public `home`, whose `.local/state/story-runner` is the sample's machine folder; `limits.json` there with `minFreeMb` 0 keeps a heavy run from waiting for memory on a busy machine. `cutOff` fails after 50 s.
- The pages in W write its own paths as `runner/src/…`, and a section takes an `<a id>` line.
- In W, `npm ci` leaves the install script of `esbuild` unrun, and all tests pass without it.

## Decisions settled

- **Who pushes this story's runner change** (autonomous, stated by an owner): the owner of the last phase, by `docs/meta/code-layout.md#runner-edge`: "A story of this repo that changes the runner does both, the push before the update." The phase owner's file says that an owner never pushes, since the runner does that between phases; the runner does so for this repository's branch and not for the clone. The push goes to the runner's `main` once its own checks pass, never forced. No phase before C6 pushes anything, so the user can still say otherwise.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal costs** (autonomous, following the design): nothing. Its agent is the samples' stand-in, first on the `PATH`, and the copy of the store has no runner settings, so it starts no cloud run. The scratch clone has no remote, so it can't push.
- **A new install that is broken** (autonomous): it takes its place only once a command and the hooks start on it, since a session's hooks run from its checkout's install, and a broken one would refuse the edit that mends it.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
