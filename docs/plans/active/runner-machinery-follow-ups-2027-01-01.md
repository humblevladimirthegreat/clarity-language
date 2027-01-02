# Handoff: runner-machinery-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 1 done.
**Landable cut:** C1: D8, D9 and D10 hold through it.

The runner's worktree is `/home/node/.local/state/story-runner/worktrees/ageben-runner-machinery-follow-ups-2027-01-01`. Paths with `runner:` are in it.

## Work map

- D1 (Part 1, each item fixed or dropped): C2, C3, C4, C5, open
- D2 (Part 1, each fix has a test): C2, C3, C4, C5, open
- D3 (`remove` still refuses unlanded work, by a test): C4, open
- D4 (Part 2, each item fixed or dropped): C6, C7, open
- D5 (Part 2, each fix of code has a test): C6, open
- D6 (`follow-ups-prune` lists an item of an earlier refill's `S.md`): C6, open
- D7 (the scenes recorded again in a commit of their own): C7, open
- D8 (Part 3, each item fixed or dropped): C1, holds
- D9 (`optimization-ledger -- --check` exits 0, and a later commit can't leave `main`): C1, holds
- D10 (each of the 16 fix commits on `main` or dropped): C1, holds
- D11 (the runner's `npm run check` passes): C7, it passed at the end of phase 1
- D12 (`npm test` passes): C7
- D13 (`npm run verify -- --changed`): C7

Clusters, in order:

- C1 (D8, D9, D10), the ledger: landable, done.
- C2 (D1, D2), launches: landable. Size ~85k whole, far less by the slices below.
- C5 (D1, D2), the memory guard reports before it kills: landable. Size ~39k.
- C4 (D1, D2, D3), `unit-worktree` records what `merge` picked: landable. Size ~64k.
- C6 (D4, D5, D6), the prune, the handoff check, the closed pipe: landable. Size ~67k.
- C3 (D1, D2), the cloud: landable. Size ~134k whole, so read it by slices or split the first-push wait from `--cancel --dead`.
- C7 (D4, D7, D11, D12, D13), scenes, rehearsal, whole checks: landable. Its one fix so far is in: a rehearsal under a live runner.

Forecast: 3 phases against a `size` of 2. C2, C5, C4 and C6 share no file, so C3, C4 or C5 can each go to a leaf.

## Done items that hold

- D8: phase 1. The first item is fixed by C1, the second is under the story's `## Dropped`.
- D9: phase 1. `npm run optimization-ledger -- --check` exits 0 with the pinned runner and with the changed one, which refuses a commit outside the history of `HEAD`; the two landings that rebase rewrite such a hash (`ledger-commits.test.ts`, the scene `ledgerRebased` of `optimize`, and the resumed landing in `runner-landing.test.ts`).
- D10: phase 1. All 16 are on a `main` in another form, and the seven branches are gone; the pairs are in `## Dropped`.

## Closed files

- `docs/meta/optimization-ledger.md`
- `runner:src/lib/ledger-commits.ts`
- `runner:src/lib/ledger-commits.test.ts`
- `runner:src/lib/land-branch.ts`
- `runner:src/lib/runner-landing.ts`
- `runner:src/lib/runner-landing.test.ts`
- `runner:src/lib/main-commit-scan.test.ts`
- `runner:src/optimization-ledger.ts`
- `runner:src/optimization-ledger.test.ts`
- `runner:src/optimize.test.ts`
- `runner:src/lib/git-scenes/optimization-ledger.ts`
- `runner:src/lib/git-scenes/optimize.ts`
- `runner:docs/optimizations.md`
- `runner:src/lib/rehearsal.ts`
- `runner:src/sample-runner-story.test.ts`

## Clusters left

- C2 (D1, D2): `runner:src/conduct.ts` (`claudeEnv`, line 491), `runner:src/conduct.test.ts` (lines 220 to 230), `runner:src/lib/run-queue-taken-up.ts` (`advance`, line 165), `runner:src/lib/run-queue-planning.ts` (`plan`, line 36), `runner:src/lib/runner-story.ts`, `runner:src/lib/run-queue-phases.ts` (`runPhases`)
  - Leave `npm_config_allow_scripts` out of `claudeEnv`, as `childEnv` does.
  - Call `giveRunnerWorktree` before each phase of a story with `"target": "runner"`, not in `plan` alone; it keeps a worktree and an install that are there. `plan` stops the story with its reason when it returns one.
- C5 (D1, D2): `runner:src/lib/mem-guard.mjs` (`stopJob`, line 238; the guard's `check`, from line 375), `runner:src/lib/mem-guard.d.mts` (line 64), `runner:src/lib/mem-guard.test.ts` (line 275)
  - Split `stopJob` into its freezing pass (SIGSTOP until a scan finds no new process, then `commonCommands`) and its killing pass (SIGKILL until none is left). When the guard's stderr is a regular file (`fstatSync(2).isFile()`), write the report between the two; for a pipe keep today's order, the report after the kill.
  - The test: a guarded job with `> FILE` and an appended exit line leaves both in the file, that line last.
- C4 (D1, D2, D3): `runner:src/unit-worktree.ts` (`forkOf` line 131, `pendingOn` line 145, `mergeUnits` line 232, `removeUnits` line 348), `runner:src/unit-worktree.test.ts`, `runner:src/lib/git-scenes/unit-worktree.ts`
  - `merge` records each unit commit it picked with the commit it became, beside `unit-fork.json`. `pendingOn` leaves out a recorded commit only while the branch still holds the one it became, so a unit whose pick was dropped is still refused (D3). A runner's rebase between phases changes the commit it became: then the pair no longer holds, and today's patch comparison decides.
- C6 (D4, D5, D6): `runner:src/lib/backlog-standing.ts` (`pruneQuotedItems`, line 243), `runner:src/backlog.ts` (lines 624, 981, 1059), `runner:src/lib/backlog-standing.test.ts`, `runner:src/lib/handoff-check.ts` (`handoffIssues`), `runner:src/lib/handoff-check.test.ts`, `runner:src/story-runner.mjs`, `runner:src/story-runner.test.ts`, `runner:src/lib/runner-commands.json`, `runner:src/lib/closed-pipe.ts`
  - The prune also drops an item that an `S.md` under `docs/plans/run-state/` lists.
  - The handoff check names the tracked files of the same name beside a path that is not in the checkout, and a cluster under *Clusters left* with no Done ids takes those of its *Work map* line.
  - `story-runner.mjs` asks for `exitOnClosedPipe` in each command that only prints, and never in one that must outlive its reader (the runner, a watcher, a launcher).
- C3 (D1, D2): `runner:src/lib/run-story-watch.ts` (`FIRST_PUSH_MS` line 42, `watchBranch` line 205), `runner:src/lib/run-story-watch.test.ts`, `runner:src/run-story.ts` (flags from line 53, checks from line 231, `cancel` line 425), `runner:src/lib/run-story-launch.ts` (`cancel` line 425), `runner:src/lib/run-story-session.ts` (line 259), `runner:src/lib/backlog-doctor.ts` (lines 153 and 333), `runner:docs/cloud-runs.md`
  - The watcher keeps the tip that the launch pushed, and stops the story when it has not moved within the wait; the test launches with `--again` on a branch that is there.
  - `run-story <id> --cancel --dead` ends a launch that fired and whose session the user says is dead, and with `--session` claims the story in the same step.
  - Both of the doctor's fixes for a missing worktree name a command that also links the packages, or the take-up links them.
- C7 (D4, D7, D11, D12, D13): `runner:src/lib/run-recordings/scenes/`, then the rehearsal, the runner's `npm run check` and the project's checks
  - Record all scenes again (`npm run record-runs -- --all` in the runner's worktree) in a commit of their own, before or after every other scene change, never with one.
  - The project's part is Markdown outside `docs/grammar/` so far, so its whole check is `npm run verify -- --since main`; D12 still needs one `npm test`.

## Open files

None.

## Facts

- `childEnv(): NodeJS.ProcessEnv` in `run-queue-procs.ts` deletes `npm_config_allow_scripts` and `INIT_CWD` from a copy of this process's environment.
- `giveRunnerWorktree(root: string, id: string, checkout: string, { git, runLogged }: RunnerStoryDeps): Promise<string | null>`: null, or why the story has none. It is called in `run-queue-planning.ts` line 52 and `run-story-session.ts` line 259.
- `advance(tr: QueueRun, id: string, resumed: boolean): Promise<void>` runs `restarted`, `restoreReports` and `runPhases` for a story at `running`.
- `cancel(root: Checkout, id: string, deps: CancelDeps): number` refuses with exit 2 a story with no cloud entry and one whose `cloud.fired` is not null; else it ends the watcher, sends `{ kind: "cloud-ended", id }` and removes the watcher's pid file.
- An `S.md` of a refill has `## Written` with a `### <story>` heading for each story, and lists each item under it as a `- ` bullet with the item's full text (`docs/plans/run-state/follow-ups-refill-2027-01-01/S.md`).
- 80 scenes ask for `token-report -- --story … --retro` and 1 has the `## Phase reports` line, so the scenes item holds.
- A file that runs git's `commit` must be in `COMMITTERS` of `main-commit-scan.test.ts`, which is an allowlist: put a new commit in a listed module of the same kind of checkout.
- After a change of a git call, `npm run record-git -- --all --check` in the runner's worktree (about 2.5 minutes) names each recording it touches.
- The run worktree has an install made from the runner's worktree; `npm run rehearse -- --install` makes it anew.
- `npm run rehearse -- parser-and-realizer-follow-ups-2027-01-01` passes on the runner as it is after C1, in under 10 minutes. `hooks-and-procedure-follow-ups-2027-01-01` can't be rehearsed, since it changes the runner itself.
- Until phase 1, a rehearsal under a live runner always refused (`the runner is already running`): the run worktree's copy of `tmp/state` holds that runner's lock, which went into the scratch clone. `rehearsal.ts` now removes it from the clone.

## Decisions settled

- **How a later Applied commit is kept on `main`** (autonomous, code shape within what the item offers): both halves of the item. The landing rewrites the hash, and `--check` refuses a commit that the history of `HEAD` lacks. It is `HEAD` and not `main`, since the applier checks the ledger on its own branch. The rewrite reads the ledger lines that the branch changed, not a list taken before the rebase, so a landing taken up again after one that died repairs what that one left.
- **Where the rewrite is committed** (autonomous, code shape): in `land-branch.ts`, which the committer list has for a landing's own worktree, so the list takes no new file.
- **OPT-039's commit** (autonomous, data detail): `7aa3e76bf`, the retro's commit that added its tips file, since the entry is a deferred one whose fix never landed.
