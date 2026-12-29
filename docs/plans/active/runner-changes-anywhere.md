# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, the rest of phase 5: C8 is built and checked. Parked on its push, which Claude Code's auto mode denied.
**Landable cut:** C7: D1, D2a, D2b, D3, D4, D5, D6, D7, D8, D9, D10 and D11 hold through it; its commits are in the runner's clone and not pushed.

Two repositories. **The runner's part** is on the branch `ageben/runner-changes-anywhere` of the runner's clone, in the worktree `/home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere` (called **W** below; paths that start with `src/`, `docs/`, `agents/` or `samples/` are W's where this page says *in W*). **The project's part** is on this branch. Never edit the installed copy in `.runner/node_modules/`.

Work in W with `( cd W && … )`. Its checks: `npm run -s typecheck` (9 s), `npm test -- src/FILE.test.ts` (1 s for a small one, 35 s for the sample of a runner's story), `npm run -s lint` (19 s), and all tests with `npm test` (about 2 min, 2,728 pass at C8). `npm run check` is the three in one (2 min 20 s). `npm run record-git -- --all --check` (about 1 min) names each recording of Git that no longer holds. At each phase's end, write `git -C W bundle create <this checkout>/tmp/state/story-runner.bundle origin/main..ageben/runner-changes-anywhere`: W is in the container's own layer, so a rebuild of the container would lose its commits. That holds until the push: the volume of C7, once mounted, hides the folder as it is now.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C3, done.
- D2a (the setting that names the clone, and the settings page): C1, done. D2b (the dev container's lasting clone and login): C7, done.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C3, done.
- D4 (the hook that refuses an edit of the installed runner): C2, done.
- D5 (the landing's order, stopped after each step and gone on with): C4, done.
- D6 (the merge leaves the pin alone, and the update is asked for after it): C5, done.
- D7 (two projects land one after the other): C4, done.
- D8 (the runner's own checks hold a landing): C5, done.
- D9 (a refused push stops the story and keeps its work): C4, done.
- D10 (a new setting has a default; an older settings file is kept in a test): C5, done.
- D11 (optimizations and the ledger, between the two repositories): C6, done.
- D12 (a real change landed this way: the follow-up on a landing that failed after its merge): C8, built and checked; it holds once the runner's `main` has it.
- D13 (`npm run verify -- --changed` passes): C8, met by the full `verify` of the phase that lands the story. `verify -- --since main` passes now.

Clusters, each with its size by `outline --cluster`:

- C1 (D2a), done: landable.
- C2 (D4), done: landable.
- C3 (D1, D3), done: not landable (a story with the target would have no landing for its runner branch until C4).
- C4 (D5, D7, D9), done: not landable (the update after the merge is C5's, so a landed change would never be asked for).
- C5 (D6, D8, D10), done: landable.
- C6 (D11), done: landable.
- C7 (D2b), done: landable.
- C8 (D12, D13): not landable (the follow-up is out of the list, and its fix is not on the runner's `main` yet).

Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `package.json`.

## Done items that hold

- D2a: `src/lib/runner-clone.test.ts` in W, phase 1. The clone is `/home/node/.local/state/story-runner/clone`, and `runner-clone.json` beside it names it. The settings page says so under *The clone to change it in*;
- D4: `src/hooks/deny-installed-runner.test.ts` in W, phase 2. The project gets the hook when `update` runs `setup`, after the merge.
- D1 and D3: `src/sample-runner-story.test.ts` in W, phase 2. It runs the shell sample's story change-the-runner from its take-up through a rehearsal of another story, with a stand-in for `npm`.
- D5: the same test in W, phase 3. It kills the runner in the runner's own check, right after the push and right after the project's merge, and the run after them ends the story with one landing in each repository. `src/lib/runner-landing.test.ts` kills a landing after each of its Git calls.
- D6: `src/sample-runner-story.test.ts` in W, phase 4. A second story is under way as the first one merges: the update is asked for, waits for it, and the next story runs on the new version. `src/lib/runner-update.test.ts` has the cases that ask for nothing.
- D8: `src/lints/run.test.ts` in W, phase 4: the check of a landing is the type check, the lint and every test, and each sample project has a test that runs its stories; `src/lib/run-replay.test.ts` replays each recording, and C4's test stops a landing on a failed check. The lint `projects` finds the project's name.
- D10: `src/lib/project-settings.test.ts` in W, phase 4, on the files of `src/lib/kept-settings/`.
- D11: `src/optimize.test.ts`, `src/lib/optimize-runner.test.ts` (real Git) and `src/optimization-ledger.test.ts` in W, phase 5. 141 of the 300 entries are in the runner's ledger as `RUN-NNN`, sorted by where the text of each fix stands today.
- D2b: `.devcontainer/post-create.sh --runner-clone-only`, tried on a scratch folder in phase 5, and the settings page's *In a container*. No rebuild of the container was tried, and the login is the user's to give once.
- D7 and D9: `src/lib/runner-landing.test.ts` in W, phase 3, with real Git: two projects at once, a push with no access, a branch that moved, a failed check, a conflict, work in no commit.

## Closed files

In this checkout: `package.json`, `docs/backlog/follow-ups.md`, `docs/meta/optimization-ledger.md`, `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`. In W, without backticks since the handoff check looks each path up in this checkout:

- under src/lib: runner-clone.ts, machine-folder.ts, runner-worktree.ts, own-install.ts, own-install-mark.ts, runner-story.ts, rehearsal.ts, backlog-store-rehearsal.ts, backlog-files.ts, seed-worktree.ts, runner-landing.ts, story-states.json, story-states.ts, backlog-schemas.ts, backlog-commands.ts, backlog-store.ts, backlog-doctor.ts, run-queue-places.test.ts, git-scenes/run-story-land.ts, run-queue-phases.ts, runner-update.ts, run-queue-world.ts, git-scenes/run-queue-merge.ts, own-project.mjs, sample-project.ts, project-settings.ts, kept-settings, with their tests
- under src/hooks: deny-installed-runner.mjs, shell-writes.mjs, bash.mjs, bash-denials.mjs, with their tests; and hooks.json
- src/rehearse.ts, src/conduct.ts, src/backlog.ts, src/test.mjs, src/record.mjs, src/sample-runner-story.test.ts, samples/rehearsal, samples/claude.mjs, samples/shell
- under src/lints: projects.ts, run.ts, pages.ts, with their tests
- run-story-land.ts, backlog-schemas.ts and git-scenes/run-story-land.ts under src/lib, src/fold-run-state.ts, with their tests; docs/cloud-runs.md
- src/optimize.ts, src/optimization-ledger.ts, src/lib/optimize-runner.ts, src/lib/runner-ledger.ts, with their tests; docs/optimizations.md, docs/optimization-ledger.md, docs/project-settings.md, docs/changing-the-runner.md; agents/retro.md, agents/optimization-applier.md

## Clusters left

1. C8 (D12, D13), what is left of it. Its code is done and closed. No file is left to edit but this handoff.
   - **The push.** The commit `87a1fefbc294d8aa6b3adeb6edd076770e413d5d` in W passed `npm ci` and `npm run check` on the newest `origin/main` (`eeeef65`). Go by the user's answer below. Afterwards `git -C /home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere fetch origin`, then `git -C /home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere merge-base --is-ancestor 87a1fefbc294d8aa6b3adeb6edd076770e413d5d origin/main` shows that it landed.
   - **When `origin/main` moved before the push,** the push is refused: rebase W onto it, run `npm ci` and `npm run check` there, and the new tip is the commit to push. Never force it.
   - **The close** (`land-story`), once `origin/main` holds the commit: the full `verify`, then the last commit removes this handoff and the folder `docs/plans/run-state/runner-changes-anywhere/`. The report names the update for the user, after the merge: `npm run update -- 87a1fefbc294d8aa6b3adeb6edd076770e413d5d` (or the new tip).

## Open files

None.

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update. So the runner's part lands by hand, in the order of the landing: fetch, rebase W onto `origin/main`, `npm ci`, `npm run check`, push. Who does it is the decision below.
- C4 raised the store's version from 18 to 19, for the journal's new step. The update upgrades the store, which it does only with no story under way, so it comes after this story's merge: `npm run update -- <the landed commit>`.
- The project's part changes no `src/` and no `data/`, so the phase that closes needs no start baseline.
- `npm run rehearse` is in `package.json`. The pinned runner has no such command, so it works from the update on; no lint refuses it.
- The bundle `tmp/state/story-runner.bundle` holds W's commits up to the tip above.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- The project's ledger fails its own `--check` on 45 old entries whose commits Git no longer has, as it did before this story. The highest id on the page is lower than the last one taken, so its intro names the next: OPT-301.
- From C1, in W: `export type RunnerClone = { clone: string } | { refusal: string }` and `export function runnerClone(machine: string, env: NodeJS.ProcessEnv = process.env): RunnerClone` (`runner-clone.ts`; `machine` is what `machineFolder(mainRoot)` gives; a malformed file throws); `export const CLONE_FILE = "runner-clone.json"`.
- From C3, in W: `type RunnerWorktree = { path: string; branch: string }`, `runnerWorktree(root: string, id: string, env?): RunnerWorktree` and `removeRunnerWorktree(root: string, id: string, git: GitRun, { force?: boolean; env? }?): string | null` (`runner-worktree.ts`). `Story.target` is `"runner"` or left out.
- From C4, in W: `landRunnerChange(root: string, id: string, deps: LandingDeps): Promise<Landed>`, with `type Landed = { ok: true; commit: string | null } | { ok: false; reason: string }`, and `landedCommit(clone: string, branch: string, git: GitRun): string | null`, the commit a landing pushed and the runner's main branch holds (`runner-landing.ts`). `landingRef(branch)` is `refs/landing/<branch>` in the clone, written before the push, and `removeRunnerWorktree` deletes it. `runnerBranches(root, git, env?): { id: string; clone: string }[]` (`runner-worktree.ts`). `dropOwnInstall(root: string, checkout: string): void` (`own-install.ts`) puts the link back.
- In W, `runner-update.ts` has `askUpdate(root: string, commit: string, by: string, now?: Date): void`, `waitingUpdate(root: string): { commit: string; by: string; at: string } | null`, and `runner-pin.ts` has `parsePin(text: string): { address: string; commit: string } | null` and `pinText(root: string): string | undefined`.
- From C5, in W: `askForLanded(root: string, id: string, git: GitRun, env?): string | null` (`runner-update.ts`) asks for the update to what `id` landed and gives the line for the log, null when nothing landed. It reads the ref `landingRef`, so it goes before `removeRunnerWorktree`.
- From C3, in W: `makeRunnerWorktree(root: string, id: string, { git, install, env }: RunnerWorktreeDeps): Promise<MadeWorktree>`, where `install` is `(cwd: string) => Promise<string | null>` and `MadeWorktree` is `{ ok: true; worktree: RunnerWorktree } | { ok: false; reason: string }`. `LandingDeps` is `Pick<Deps, "git" | "runLogged" | "check" | "log"> & { wait: (since: Date | null) => void; env? }`, with the `Deps` of `run-queue.ts`.
- The lint `projects` looks for the first part of the checked-out branch, here `ageben`, so no file of W may have that word. A new setting needs a file of its own in `src/lib/kept-settings/`, numbered after the last (`docs/changing-the-runner.md#kept-settings`).
- A test or a scene has a machine folder of its own (`ownEnv`, `own-project.mjs`). A script run by hand in W reads this machine's, which names the clone.
- In the merge, the runner's landing comes after the retro and before the project's merge lock, at the place `landing-runner`, whose journal step is `runner-landing`. It stops the story on a conflict or a failed check, and starts no agent.
- `SampleProject` has a public `home`, whose `.local/state/story-runner` is the sample's machine folder; `limits.json` there with `minFreeMb` 0 keeps a heavy run from waiting for memory on a busy machine. `cutOff` fails after 50 s, and kills what works in the sample's home too.
- The pages in W write its own paths as `runner/src/…`, and a section takes an `<a id>` line. A changed scene file under `src/lib/git-scenes/` needs `npm run record-git -- <module>`.
- In W, `npm ci` leaves the install script of `esbuild` unrun, and all tests pass without it.

## Decisions settled

- **Who pushes this story's change of the runner** (the user's, 2026-12-29): the owner of the next phase, for this story only, once and never forced, after a fetch, a rebase and `npm run check`. All but the push is done: Claude Code's auto mode denied that command, so nothing was pushed, and it was not tried another way.
- **When a landing's merge is over** (autonomous): once the store says `done`, no longer when Git's `main` holds the branch's tip. Until then a landing run again goes through the runner's own merge, whose journal takes it on from the fold or the clean-up.
- **A worktree with no `tmp/state`** (autonomous): its fold passes and brings what there is, since nothing of a run is lost with it. It failed before, which stopped each further try of the landing at the same place. A folder that is not there is still refused.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal costs** (autonomous, following the design): nothing. Its agent is the samples' stand-in, first on the `PATH`, and the copy of the store has no runner settings, so it starts no cloud run. The scratch clone has no remote, so it can't push.
- **A new install that is broken** (autonomous): it takes its place only once a command and the hooks start on it, since a session's hooks run from its checkout's install, and a broken one would refuse the edit that mends it.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
- **What a landing checks** (autonomous, following the design): the script `check` of the `package.json` that lands, so a change says itself what it must pass.
- **Which version the merge's checks run on** (autonomous, following the design): the pinned one. Once the runner's part has landed, the run worktree gets the link to the main checkout's install back, since `main` stays on the pin until the update.
- **A conflict or a failed check in the runner's landing** (autonomous): it stops the story for the user. No run merger starts, since its prompt and its checks are the project's.
- **The two ledgers** (autonomous, following the design): `docs/optimizations.md#two-ledgers` in W. An entry goes where the text of its fix stands today, and a replaced one goes with the one that replaced it. The project's name is cut from the entries (`*`), so the lint `projects` keeps the runner's ledger too, and the lint `pages` looks only at its links, since its entries quote what was run in a project.
- **An optimization with no clone, or no network** (autonomous): the applier gets no runner's worktree, and a fix of the runner is `needs-user` with the reason; the project's fixes land as before.
- **What the update replaces** (autonomous): an update that waits for a version without the story's change gives way to it, and the log names who had asked for it. One that waits for a newer version stays.
- **The name of a project** (autonomous, following the design): the lint takes it from the branch, and passes over a name that the runner's main branch already has as a word, since that is a common word.

## Decisions for the user

1. **How the checked change gets onto the runner's `main`.** You chose that the phase owner pushes it. Claude Code's auto mode denied the owner's push as an unwanted action, and an owner may not get round that. The change is rebased, checked and committed, and only the push is left. It would move `main` of `https://github.com/humblevladimirthegreat/story-runner` from `eeeef65` to `87a1fef`, nine commits further, not forced.
   - (a) You push it yourself in a terminal, with `git -C /home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere push origin 87a1fefbc294d8aa6b3adeb6edd076770e413d5d:refs/heads/main`. The next phase sees that it is there and closes the story.
   - (b) You add a permission rule to your Claude Code settings that allows that one command, and the next phase runs it.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is one command, and no agent's permissions change for a push that this story needs only once.
