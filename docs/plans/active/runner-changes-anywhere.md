# Handoff: runner-changes-anywhere

**Status:** IN PROGRESS, 2026-12-29, phase 4 done: C5.
**Landable cut:** C5: D1, D2a, D3, D4, D5, D6, D7, D8, D9 and D10 hold through it; its commits are in the runner's clone and not pushed.

Two repositories. **The runner's part** is on the branch `ageben/runner-changes-anywhere` of the runner's clone, in the worktree `/home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere` (called **W** below; paths that start with `src/`, `docs/`, `agents/` or `samples/` are W's where this page says *in W*). **The project's part** is on this branch. Never edit the installed copy in `.runner/node_modules/`.

Work in W with `( cd W && … )`. Its checks: `npm run -s typecheck` (9 s), `npm test -- src/FILE.test.ts` (1 s for a small one, 35 s for the sample of a runner's story), `npm run -s lint` (19 s), and all tests with `npm test` (about 2 min, 2,714 pass at C5). `npm run check` is the three in one (2 min 20 s). `npm run record-git -- --all --check` (about 1 min) names each recording of Git that no longer holds. At each phase's end, write `git -C W bundle create <this checkout>/tmp/state/story-runner.bundle origin/main..ageben/runner-changes-anywhere`: W is in the container's own layer, so a rebuild of the container would lose its commits.

## Work map

- D1 (a story with the target gets two worktrees; a machine with no clone is refused): C3, done.
- D2a (the setting that names the clone, and the settings page): C1, done. D2b (the dev container's lasting clone and login): C7.
- D3 (a rehearsal from an install of the run worktree's own, on a copy of the store; a test with two versions): C3, done.
- D4 (the hook that refuses an edit of the installed runner): C2, done.
- D5 (the landing's order, stopped after each step and gone on with): C4, done.
- D6 (the merge leaves the pin alone, and the update is asked for after it): C5, done.
- D7 (two projects land one after the other): C4, done.
- D8 (the runner's own checks hold a landing): C5, done.
- D9 (a refused push stops the story and keeps its work): C4, done.
- D10 (a new setting has a default; an older settings file is kept in a test): C5, done.
- D11 (optimizations and the ledger, between the two repositories): C6.
- D12 (a real change landed this way: the follow-up on a landing that failed after its merge): C7.
- D13 (`npm run verify -- --changed` passes): C7.

Clusters, each with its size by `outline --cluster`:

- C1 (D2a), done: landable.
- C2 (D4), done: landable.
- C3 (D1, D3), done: not landable (a story with the target would have no landing for its runner branch until C4).
- C4 (D5, D7, D9), done: not landable (the update after the merge is C5's, so a landed change would never be asked for).
- C5 (D6, D8, D10), done: landable.
- C6 (D11), about 101k, with the design below: landable.
- C7 (D2b, D12, D13), about 45k: landable.

Forecast: 5 phases (C1 with the map; C2 and C3; C4; C5; C6 and C7). Project files the story changes: `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/`, `docs/backlog/follow-ups.md`, `AGENTS.md`, `.runner/rules/optimizations.md`.

## Done items that hold

- D2a: `src/lib/runner-clone.test.ts` in W, phase 1. The clone is `/home/node/.local/state/story-runner/clone`, and `runner-clone.json` beside it names it. The settings page says so under *The clone to change it in*; C7 adds what the dev container does.
- D4: `src/hooks/deny-installed-runner.test.ts` in W, phase 2. The project gets the hook when `update` runs `setup` (C7).
- D1 and D3: `src/sample-runner-story.test.ts` in W, phase 2. It runs the shell sample's story change-the-runner from its take-up through a rehearsal of another story, with a stand-in for `npm`.
- D5: the same test in W, phase 3. It kills the runner in the runner's own check, right after the push and right after the project's merge, and the run after them ends the story with one landing in each repository. `src/lib/runner-landing.test.ts` kills a landing after each of its Git calls.
- D6: `src/sample-runner-story.test.ts` in W, phase 4. A second story is under way as the first one merges: the update is asked for, waits for it, and the next story runs on the new version. `src/lib/runner-update.test.ts` has the cases that ask for nothing.
- D8: `src/lints/run.test.ts` in W, phase 4: the check of a landing is the type check, the lint and every test, and each sample project has a test that runs its stories; `src/lib/run-replay.test.ts` replays each recording, and C4's test stops a landing on a failed check. The lint `projects` finds the project's name.
- D10: `src/lib/project-settings.test.ts` in W, phase 4, on the files of `src/lib/kept-settings/`.
- D7 and D9: `src/lib/runner-landing.test.ts` in W, phase 3, with real Git: two projects at once, a push with no access, a branch that moved, a failed check, a conflict, work in no commit.

## Closed files

None of this checkout's. In W, without backticks since the handoff check looks each path up in this checkout:

- under src/lib: runner-clone.ts, machine-folder.ts, runner-worktree.ts, own-install.ts, own-install-mark.ts, runner-story.ts, rehearsal.ts, backlog-store-rehearsal.ts, backlog-files.ts, seed-worktree.ts, runner-landing.ts, story-states.json, story-states.ts, backlog-schemas.ts, backlog-commands.ts, backlog-store.ts, backlog-doctor.ts, run-queue-places.test.ts, git-scenes/run-story-land.ts, run-queue-phases.ts, runner-update.ts, run-queue-world.ts, git-scenes/run-queue-merge.ts, own-project.mjs, sample-project.ts, project-settings.ts, kept-settings, with their tests
- under src/hooks: deny-installed-runner.mjs, shell-writes.mjs, bash.mjs, bash-denials.mjs, with their tests; and hooks.json
- src/rehearse.ts, src/conduct.ts, src/backlog.ts, src/test.mjs, src/record.mjs, src/sample-runner-story.test.ts, samples/rehearsal, samples/claude.mjs, samples/shell
- under src/lints: projects.ts, run.ts, with their tests; C6 may leave the runner's ledger out of `projectNames` in run.ts

## Clusters left

All paths of C6 are W's unless said otherwise.

1. C6 (D11), designed in phase 4 from the page, the two agents and the names in the code; `optimize.ts` (389 lines), `optimization-ledger.ts` (817) and their tests are not read yet. Files: `optimize.ts`, `optimization-ledger.ts`, `docs/optimizations.md`, `agents/retro.md`, `agents/optimization-applier.md`, a new ledger; in this checkout `docs/meta/optimization-ledger.md` and `.runner/rules/optimizations.md`. `grep -rn "OPT-" src` finds each reader of an id.
   - **The runner's ledger** is `docs/optimization-ledger.md`, in the format of a project's, with entries only. Every opportunity stays in the project's ledger, whichever code it is about, since its status follows a story of that project's backlog.
   - **Ids.** An entry there is `RUN-NNN`. One that moves keeps its number (OPT-212 becomes RUN-212), so an old mention still leads to it, and the intros of both ledgers say so. `superseded by` takes either form. The next id counts from the highest on the page, so see that the project's next one is not the number of an entry that moved.
   - **The commit of an entry that moves** is in the project's repository, before the copy of the runner (4a44693 in W). Give **Applied:** a form that says so, which `checkLedger` doesn't look up. Such an entry can't be reverted by its commit, so `harm` makes it `regressed`.
   - **The launcher** (`apply`, `optimize.ts`, 173) makes a second worktree with `makeRunnerWorktree(root, "opt-<name>", …)` where the machine names a clone, and the applier's prompt names it and its ledger. After the applier, `landRunnerChange` comes first, then the project's `landBranch`, then `askForLanded` and `removeRunnerWorktree`. A landing that changed only the ledger asks for no update, since each update holds back new stories until the ones under way have merged. A refused landing keeps both worktrees, as a failed landing does today.
   - **The applier** makes a fix whose files are the runner's in that worktree, with its entry in the runner's ledger, and any other here. It checks the first by W's read-me. A fix that needs both is `needs-user`. On a machine with no clone, a fix of the runner is `needs-user`, naming the setting.
   - **The retro's triage** (`--open`, `--triage`) lists the entries of both ledgers, the runner's from the clone's `origin/HEAD`, or from the installed package on a machine with no clone. A watch line's id says which ledger it is for.
   - **The sorting.** `tmp/scratch/sort-ledger.mjs` in this checkout follows each path of **Change:** through Git's renames: 61 entries changed only the runner (493 KB), 149 only the project (1,040 KB), and 91 both (663 KB). `--list` names each with its other paths. In 46 of the 91 one of those is `scripts/lib/test-doc-reads.json`, a record that a test's change writes, so it decides nothing. The rest go where most of the fix is. 57 of the 152 have this project's name in their text, which the lint `projects` refuses: leave the ledger out of the lint, as a record of runs in projects.
   - The ledger goes into every install with the package, so cut the **Runs:** of an entry that is no longer watched (`kept`, `superseded`, `reverted`) to its last one, if the format allows it.
2. C7 (D2b, D12, D13): in this checkout `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/code-layout.md`, `AGENTS.md`, `package.json` (a script `rehearse`, beside `procedure`) and `docs/backlog/follow-ups.md`; in W the follow-up's fix (`land` and `finishLanding`, `run-story-land.ts`, 191 to 317). Then the landings, the update (`npm run update -- <commit>`) and the story's close.

## Open files

None of this checkout's. In W, without backticks as above, each with what is left:

- run-story-land.ts under src/lib: C7's fix
- the page project-settings under docs: C7's sentence on the dev container

## Facts

- The pinned runner's `storyFileSchema` is a strict object, so a story file with `target` on `main` breaks the backlog of a project still on the version before. This story's own file therefore gets no `target`, and no story here may have one before the update. So C7 lands the runner's part by hand, in the order of the landing: rebase W onto `origin/main`, `npm ci`, `npm run check`, push.
- C4 raised the store's version from 18 to 19, for the journal's new step. The update of C7 upgrades the store, which it does only with no story under way.
- The project's part has no check of its own until C6: every change here so far is the handoff and the story, so the story is docs-only and needs no baseline.
- `machineLimits` (`src/lib/machine-folder.ts`) throws on a name it does not know in `limits.json`, so a new key there would break each project on an older version that shares the folder.
- An update asked for while a story is under way waits for every one of them (`askUpdate`, made by `updateAtReload`), this story included.
- `docs/meta/optimization-ledger.md` is 2.3 MB with about 300 entries, and its check looks each **Applied** commit up in Git (`gitHasCommit`), which the runner's repository does not have for an entry that moves.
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

- **Who pushes this story's runner change** (autonomous, stated by an owner): the owner of the last phase, by `docs/meta/code-layout.md#runner-edge`: "A story of this repo that changes the runner does both, the push before the update." The phase owner's file says that an owner never pushes, since the runner does that between phases; the runner does so for this repository's branch and not for the clone. The push goes to the runner's `main` once its own checks pass, never forced. No phase before C6 pushes anything, so the user can still say otherwise.
- **Where the clone's setting is** (autonomous, following the design): a file of its own in the machine's folder, since the setting is the machine's and an unknown key in `limits.json` breaks older versions.
- **The dev container** (autonomous, following the design): one named volume, mounted at the machine's folder, holds the setting, the clone and a login file that Git uses for the runner's repository only. `post-create.sh` makes the clone when it is missing. The user rebuilds the container and gives the token once; no phase copies the present one.
- **What a rehearsal costs** (autonomous, following the design): nothing. Its agent is the samples' stand-in, first on the `PATH`, and the copy of the store has no runner settings, so it starts no cloud run. The scratch clone has no remote, so it can't push.
- **A new install that is broken** (autonomous): it takes its place only once a command and the hooks start on it, since a session's hooks run from its checkout's install, and a broken one would refuse the edit that mends it.
- **What a rehearsal runs on** (autonomous, following the design): a scratch clone of the project, whose Git folder and so whose store are its own, with a copy of the store in it.
- **What a landing checks** (autonomous, following the design): the script `check` of the `package.json` that lands, so a change says itself what it must pass.
- **Which version the merge's checks run on** (autonomous, following the design): the pinned one. Once the runner's part has landed, the run worktree gets the link to the main checkout's install back, since `main` stays on the pin until the update.
- **A conflict or a failed check in the runner's landing** (autonomous): it stops the story for the user. No run merger starts, since its prompt and its checks are the project's.
- **The two ledgers** (autonomous, following the design): the ids, the opportunities and the launcher's order as C6 says. No code has them yet, so C6's owner may still choose otherwise.
- **What the update replaces** (autonomous): an update that waits for a version without the story's change gives way to it, and the log names who had asked for it. One that waits for a newer version stays.
- **The name of a project** (autonomous, following the design): the lint takes it from the branch, and passes over a name that the runner's main branch already has as a word, since that is a common word.
