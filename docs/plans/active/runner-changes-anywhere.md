# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, phase 3 done: C4.
**Landable cut:** C2: D2a and D4 hold through it; its commits are in the runner's clone and not pushed.

Two repositories. **The runner's part** is on the branch `ageben/runner-changes-anywhere` of the runner's clone, in the worktree `/home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere` (called **W** below; paths that start with `src/`, `docs/`, `agents/` or `samples/` are W's where this page says *in W*). **The project's part** is on this branch. Never edit the installed copy in `.runner/node_modules/`.

Work in W with `( cd W && … )`. Its checks: `npm run -s typecheck` (9 s), `npm test -- src/FILE.test.ts` (1 s for a small one, 35 s for the sample of a runner's story), `npm run -s lint` (19 s), and all tests with `npm test` (about 3 min, 2,701 pass at C4). `npm run check` is the three in one, new in C4. At each phase's end, write `git -C W bundle create <this checkout>/tmp/state/story-runner.bundle origin/main..ageben/runner-changes-anywhere`: W is in the container's own layer, so a rebuild of the container would lose its commits.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C3, done.
- D2a (the setting that names the clone, and the settings page): C1, done. D2b (the dev container's lasting clone and login): C7.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C3, done.
- D4 (the hook that refuses an edit of the installed runner): C2, done.
- D5 (the landing's order, stopped after each step and gone on with): C4, done.
- D6 (the merge leaves the pin alone, and the update is asked for after it): C5. The test of C4 shows that the pin stays; the update is not asked for yet.
- D7 (two projects land one after the other): C4, done.
- D8 (the runner's own checks hold a landing): C5. A failed check stops a landing since C4; left are the test that the check holds the samples and the recordings, and the lint of a project's name.
- D9 (a refused push stops the story and keeps its work): C4, done.
- D10 (a new setting has a default; an older settings file is kept in a test): C5.
- D11 (optimizations and the ledger, between the two repositories): C6.
- D12 (a real change landed this way: the follow-up on a landing that failed after its merge): C7.
- D13 (`npm run verify -- --changed` passes): C7.

Clusters, each with its size by `outline --cluster`:

- C1 (D2a), done: landable.
- C2 (D4), done: landable.
- C3 (D1, D3), done: not landable (a story with the target would have no landing for its runner branch until C4).
- C4 (D5, D7, D9), done: not landable (the update after the merge is C5's, so a landed change would never be asked for).
- C5 (D6, D8, D10), about 60k with the design below: landable.
- C6 (D11), about 101k: landable.
- C7 (D2b, D12, D13), about 45k: landable.

Forecast: 5 phases (C1 with the map; C2 and C3; C4; C5 and C6; C7). Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `.runner/rules/optimizations.md`.

## Done items that hold

- D2a: `src/lib/runner-clone.test.ts` in W, phase 1. The clone is `/home/node/.local/state/story-runner/clone`, and `runner-clone.json` beside it names it. The settings page says so under *The clone to change it in*; C7 adds what the dev container does.
- D4: `src/hooks/deny-installed-runner.test.ts` in W, phase 2. The project gets the hook when `update` runs `setup` (C7).
- D1 and D3: `src/sample-runner-story.test.ts` in W, phase 2. It runs the shell sample's story change-the-runner from its take-up through a rehearsal of another story, with a stand-in for `npm`.
- D5: the same test in W, phase 3. It kills the runner in the runner's own check, right after the push and right after the project's merge, and the run after them ends the story with one landing in each repository. `src/lib/runner-landing.test.ts` kills a landing after each of its Git calls.
- D7 and D9: `src/lib/runner-landing.test.ts` in W, phase 3, with real Git: two projects at once, a push with no access, a branch that moved, a failed check, a conflict, work in no commit.

## Closed files

None of this checkout's. In W, without backticks since the handoff check looks each path up in this checkout:

- under src/lib: runner-clone.ts, machine-folder.ts, runner-worktree.ts, own-install.ts, own-install-mark.ts, runner-story.ts, rehearsal.ts, backlog-store-rehearsal.ts, backlog-files.ts, seed-worktree.ts, runner-landing.ts, story-states.json, story-states.ts, backlog-schemas.ts, backlog-commands.ts, backlog-store.ts, backlog-doctor.ts, run-queue-places.test.ts, git-scenes/run-story-land.ts, with their tests
- under src/hooks: deny-installed-runner.mjs, shell-writes.mjs, bash.mjs, bash-denials.mjs, with their tests; and hooks.json
- src/rehearse.ts, src/conduct.ts, src/backlog.ts, samples/rehearsal, samples/claude.mjs, samples/shell

## Clusters left

All paths of C5 and C6 are W's unless said otherwise.

1. C5 (D6, D8, D10), designed in phase 3 and not begun:
   - **D6.** A function in `runner-update.ts` (beside `askUpdate`), called at the merge's `cleanup` step right before `removeRunnerWorktree` (`run-queue-phases.ts`, 771), since that removes the ref that names the commit. It takes `landedCommit`, and asks with `askUpdate(root, commit, …)`. It asks for nothing when the story landed nothing, nor when the pin or the update that waits already holds the commit (`merge-base --is-ancestor` in the clone): a later `askUpdate` replaces the one that waits, so it could go back. Log one line for each case. A session build lands by the same `merge`, and with no runner up the update waits for its next start. Then the page: the end of *The landing of a change of the runner* in `docs/queues.md`, *Updating* in `docs/project-settings.md`, and *Runner stories* in `docs/backlog.md`.
   - **D6's test,** in `src/sample-runner-story.test.ts`: give the sample a pin as `src/update.test.ts` does in its `before` (67 to 85: the two pin files, the installed lockfile, a commit), and have the stand-in `npm` (42) answer `install --prefix DIR` with the files of the pinned commit out of the machine's `origin` repository (`git archive`). Add the sample's story count-greetings, whose phase 1 waits at `tmp/waiting` and has a rest: let the kill right after the merge run with `--parallel 2` and wait for both files (`cutOff`, `sample-project.ts`, 101, takes one file now). In the last run the order in the log is: the runner's story merged, count-greetings merged, *the runner went from … to …*, greet-by-name merged, and the main checkout's help says that it is the changed one.
   - **D8.** A lint `projects` in `src/lints/`, in `CHECKS` and `findings` of `src/lints/run.ts` (26 to 45), with a section `projects` in `docs/changing-the-runner.md` before *Pages* (its test wants one for each check). The project's name is the first part of the checked-out branch, `<project>/<id>`; a name that the runner's main branch has already as a word (`git grep -qiwF` on `origin/HEAD`) is a common word, and is not looked for. It reads each tracked or new file and its path. No file of W has this project's name now. The lint's function takes texts and starts no Git, by the rule of W's tests. Then a test that `check` in `package.json` runs the type check, the lint and every test with no file named, and that each `samples/*/project` has a test that opens it; `run-replay.test.ts` replays every recording already.
   - **D10.** A folder of older settings files beside `project-settings.ts`, with one that sets every setting of today (`settingsSchema`, 110 to 186), and a test in `project-settings.test.ts` that reads each with no fault. The rule goes in `docs/changing-the-runner.md`: a new setting has a default, and nobody edits an older file.
2. C6 (D11): in W `optimize.ts`, `optimization-ledger.ts`, the optimizations page, the agents `retro` and `optimization-applier`, and a ledger of the runner's own; in this checkout `docs/meta/optimization-ledger.md` and `.runner/rules/optimizations.md`. Sort the entries by a script over their **Change:** paths, the old paths mapped to the runner's by Git's renames.
3. C7 (D2b, D12, D13): in this checkout `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `AGENTS.md`, `package.json` (a script `rehearse`, beside `procedure`) and `docs/backlog/follow-ups.md`; in W the follow-up's fix (`land` and `finishLanding`, `run-story-land.ts`, 191 to 317). Then the landings, the update (`npm run update -- <commit>`) and the story's close.

## Open files

None of this checkout's. In W, without backticks as above, each with what is left:

- run-queue-phases.ts under src/lib: C5's one call (771)
- src/sample-runner-story.test.ts and sample-project.ts under src/lib: C5's test
- run-story-land.ts under src/lib: C7's fix
- the pages queues, backlog and project-settings under docs: C5's sentences on the update

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update. So C7 lands the runner's part by hand, in the order of the landing: rebase W onto `origin/main`, `npm ci`, `npm run check`, push.
- C4 raised the store's version from 18 to 19, for the journal's new step. The update of C7 upgrades the store, which it does only with no story under way.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- `docs/meta/optimization-ledger.md` is 2.3 MB with about 300 entries, and its check looks each **Applied** commit up in Git (`gitHasCommit`), which the runner's repository does not have for an entry that moves.
- From C1, in W: `export type RunnerClone = { clone: string } | { refusal: string }` and `export function runnerClone(machine: string, env: NodeJS.ProcessEnv = process.env): RunnerClone` (`runner-clone.ts`; `machine` is what `machineFolder(mainRoot)` gives; a malformed file throws); `export const CLONE_FILE = "runner-clone.json"`.
- From C3, in W: `type RunnerWorktree = { path: string; branch: string }`, `runnerWorktree(root: string, id: string, env?): RunnerWorktree` and `removeRunnerWorktree(root: string, id: string, git: GitRun, { force?: boolean; env? }?): string | null` (`runner-worktree.ts`). `Story.target` is `"runner"` or left out.
- From C4, in W: `landRunnerChange(root: string, id: string, deps: LandingDeps): Promise<Landed>`, with `type Landed = { ok: true; commit: string | null } | { ok: false; reason: string }`, and `landedCommit(clone: string, branch: string, git: GitRun): string | null`, the commit a landing pushed and the runner's main branch holds (`runner-landing.ts`). `landingRef(branch)` is `refs/landing/<branch>` in the clone, written before the push, and `removeRunnerWorktree` deletes it. `runnerBranches(root, git, env?): { id: string; clone: string }[]` (`runner-worktree.ts`). `dropOwnInstall(root: string, checkout: string): void` (`own-install.ts`) puts the link back.
- In W, `runner-update.ts` has `askUpdate(root: string, commit: string, by: string, now?: Date): void`, `waitingUpdate(root: string): { commit: string; by: string; at: string } | null`, and `runner-pin.ts` has `parsePin(text: string): { address: string; commit: string } | null` and `pinText(root: string): string | undefined`.
- In the merge, the runner's landing comes after the retro and before the project's merge lock, at the place `landing-runner`, whose journal step is `runner-landing`. It stops the story on a conflict or a failed check, and starts no agent.
- `SampleProject` has a public `home`, whose `.local/state/story-runner` is the sample's machine folder; `limits.json` there with `minFreeMb` 0 keeps a heavy run from waiting for memory on a busy machine. `cutOff` fails after 50 s, and kills what works in the sample's home too.
- The pages in W write its own paths as `runner/src/…`, and a section takes an `<a id>` line. A changed scene file under `src/lib/git-scenes/` needs `npm run record-git -- <module>`.
- In W, `npm ci` leaves the install script of `esbuild` unrun, and all tests pass without it.

## Decisions settled

- **Who pushes this story's runner change** (autonomous, stated by an owner): the owner of the last phase, by `docs/meta/code-layout.md#runner-edge`: "A story of this repo that changes the runner does both, the push before the update." The phase owner's file says that an owner never pushes, since the runner does that between phases; the runner does so for this repository's branch and not for the clone. The push goes to the runner's `main` once its own checks pass, never forced. No phase before C6 pushes anything, so the user can still say otherwise.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal costs** (autonomous, following the design): nothing. Its agent is the samples' stand-in, first on the `PATH`, and the copy of the store has no runner settings, so it starts no cloud run. The scratch clone has no remote, so it can't push.
- **A new install that is broken** (autonomous): it takes its place only once a command and the hooks start on it, since a session's hooks run from its checkout's install, and a broken one would refuse the edit that mends it.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
- **What a landing checks** (autonomous, following the design): the script `check` of the `package.json` that lands, so a change says itself what it must pass.
- **Which version the merge's checks run on** (autonomous, following the design): the pinned one. Once the runner's part has landed, the run worktree gets the link to the main checkout's install back, since `main` stays on the pin until the update.
- **A conflict or a failed check in the runner's landing** (autonomous): it stops the story for the user. No run merger starts, since its prompt and its checks are the project's.
