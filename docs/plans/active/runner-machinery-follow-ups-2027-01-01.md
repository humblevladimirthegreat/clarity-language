# Handoff: runner-machinery-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 3 done.
**Landable cut:** C3: D1, D2, D3, D5, D6, D8, D9 and D10 hold through it, D4 but for the scenes.

The runner's worktree is `/home/node/.local/state/story-runner/worktrees/ageben-runner-machinery-follow-ups-2027-01-01`. Paths with `runner:` are in it.

## Work map

- D1 (Part 1, each item fixed or dropped): C2, C3, C4 and C5, holds
- D2 (Part 1, each fix has a test): C2, C3, C4 and C5, holds
- D3 (`remove` still refuses unlanded work, by a test): C4, holds
- D4 (Part 2, each item fixed or dropped): C7, open; C6 did three of its four items
- D5 (Part 2, each fix of code has a test): C6, holds
- D6 (`follow-ups-prune` lists an item of an earlier refill's `S.md`): C6, holds
- D7 (the scenes recorded again in a commit of their own): C7, open
- D8 (Part 3, each item fixed or dropped): C1, holds
- D9 (`optimization-ledger -- --check` exits 0, and a later commit can't leave `main`): C1, holds
- D10 (each of the 16 fix commits on `main` or dropped): C1, holds
- D11 (the runner's `npm run check` passes): C7, open; it passed at the end of phase 3
- D12 (`npm test` passes): C7
- D13 (`npm run verify -- --changed`): C7

Clusters, in order:

- C1 (D8, D9, D10), the ledger: landable, done.
- C2 (D1, D2), launches: landable, done.
- C5 (D1, D2), the memory guard reports before it kills: landable, done.
- C4 (D1, D2, D3), `unit-worktree` records what `merge` picked: landable, done.
- C6 (D4, D5, D6), the prune, the handoff check, the closed pipe: landable, done.
- C3 (D1, D2), the cloud: landable, done.
- C7 (D4, D7, D11, D12, D13), scenes, rehearsal, whole checks: landable.

## Done items that hold

- D1, D2: phase 3. The last two items of Part 1: a launch whose session pushed nothing (`run-story-watch.test.ts`, `run-story-launch-flow.test.ts`, `run-queue-cloud.test.ts`), and a dead session's launch with the missing worktree (`run-story-dead.test.ts`, `run-story-land.test.ts`, `run-queue-procs.test.ts`, `run-queue.test.ts`, `backlog-doctor.test.ts`, `run-story.test.ts`, both hook tests).
- D3: phase 2. The scene `recorded` of `unit-worktree`: a unit whose pick the branch lost, and one with a commit made after the merge, are both refused.
- D5: phase 2. A test each in `backlog.test.ts`, `handoff-check.test.ts` and `story-runner.test.ts`.
- D6: phase 2. The test *lists an item that an earlier refill's record has under Written, Dropped or Ideas, and not one it left*.
- D8: phase 1. The first item is fixed by C1, the second is under the story's `## Dropped`.
- D9: phase 1. `npm run optimization-ledger -- --check` exits 0 with the pinned runner and with the changed one, which refuses a commit outside the history of `HEAD`; the two landings that rebase rewrite such a hash.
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
- `runner:src/optimize.ts`
- `runner:src/optimize.test.ts`
- `runner:src/lib/git-scenes/optimization-ledger.ts`
- `runner:src/lib/git-scenes/optimize.ts`
- `runner:docs/optimizations.md`
- `runner:src/lib/rehearsal.ts`
- `runner:src/sample-runner-story.test.ts`
- `runner:src/lib/child-env.ts`
- `runner:src/conduct.ts`
- `runner:src/conduct.test.ts`
- `runner:src/lib/run-queue-planning.ts`
- `runner:src/lib/run-queue-phases.ts`
- `runner:src/lib/run-queue-procs.ts`
- `runner:src/lib/run-queue-procs.test.ts`
- `runner:src/run-queue.test.ts`
- `runner:src/lib/mem-guard.mjs`
- `runner:src/lib/mem-guard.d.mts`
- `runner:src/lib/mem-guard.test.ts`
- `runner:src/unit-worktree.ts`
- `runner:src/unit-worktree.test.ts`
- `runner:src/lib/git-scenes/unit-worktree.ts`
- `runner:src/lib/backlog-standing.ts`
- `runner:src/backlog.ts`
- `runner:src/backlog.test.ts`
- `runner:src/lib/backlog-cli.ts`
- `runner:src/run-queue-standing.test.ts`
- `runner:src/lib/handoff-check.ts`
- `runner:src/lib/handoff-check.test.ts`
- `runner:src/lib/handoff-progress.ts`
- `runner:src/lib/closed-pipe.ts`
- `runner:src/lib/say-in-form.ts`
- `runner:src/story-runner.test.ts`
- `runner:docs/backlog.md`
- `runner:docs/queues.md`
- `runner:docs/session-builds.md`
- `runner:docs/cloud-runs.md`
- `runner:src/hooks/deny-run-queue.mjs`
- `runner:src/hooks/deny-run-queue.test.ts`
- `runner:src/hooks/inject-run-story-session.test.ts`
- `runner:src/lib/backlog-commands.ts`
- `runner:src/lib/backlog-doctor.ts`
- `runner:src/lib/backlog-doctor.test.ts`
- `runner:src/lib/git-scenes/run-queue-procs.ts`
- `runner:src/lib/git-scenes/run-story-dead.ts`
- `runner:src/lib/git-scenes/run-story-land.ts`
- `runner:src/lib/git-scenes/run-story-launch-flow.ts`
- `runner:src/lib/git-scenes/run-story-watch.ts`
- `runner:src/lib/run-queue-deps.ts`
- `runner:src/lib/run-queue-modes.ts`
- `runner:src/lib/run-story-dead.ts`
- `runner:src/lib/run-story-dead.test.ts`
- `runner:src/lib/run-story-land.ts`
- `runner:src/lib/run-story-land.test.ts`
- `runner:src/lib/run-story-launch.ts`
- `runner:src/lib/run-story-launch-flow.test.ts`
- `runner:src/lib/run-story-session.ts`
- `runner:src/lib/run-story-watch.ts`
- `runner:src/lib/run-story-watch.test.ts`
- `runner:src/lib/run-story-watch-fakes.ts`
- `runner:src/run-queue.ts`
- `runner:src/run-queue-cloud.test.ts`
- `runner:src/run-story.ts`
- `runner:src/run-story.test.ts`

## Clusters left

- C7 (D4, D7, D11, D12, D13): `runner:src/lib/run-recordings/scenes/`, then the rehearsal, the runner's `npm run check` and the project's checks
  - Record all scenes again (`npm run record-runs -- --all` in the runner's worktree) in a commit of their own, which holds no other scene change.
  - Then `npm run check` there, and `npm run rehearse` in the run worktree when the recording changed anything but the scenes.
  - The project's part is Markdown outside `docs/grammar/` and one line of `docs/backlog/agent-decisions.tsv`, so its whole check is `npm run verify -- --since main`; D12 still needs one `npm test`.

## Open files

None.

## Facts

- 80 scenes ask for `token-report -- --story … --retro` and 1 has the `## Phase reports` line, so the scenes item holds.
- C3 changed what a run that carries a story on does first: in the cloud it pushes, and where the run worktree's folder is gone it makes it again. A replay of a recorded run that starts past `todo` may show it; all replays passed in `npm run check` before the scenes are recorded again.
- A file that runs git's `commit` must be in `COMMITTERS` of `main-commit-scan.test.ts`, which is an allowlist.
- After a change of a git call, `npm run record-git -- --all --check` in the runner's worktree (about 2.5 minutes) names each recording it touches; `npm run record-git -- <module>` records one again. All matched after C3.
- `npm run check` there takes about 3 minutes: 2791 tests passed after C3.
- The run worktree has an install made from the runner's worktree as it was after C3; `npm run rehearse -- --install` makes it anew.
- `npm run rehearse -- parser-and-realizer-follow-ups-2027-01-01` passes after C3, in under 10 minutes. `hooks-and-procedure-follow-ups-2027-01-01` can't be rehearsed, since it changes the runner itself.
- The cloud environment of the routine needs read access to the runner's repository, which only the user can give; `runner:docs/cloud-runs.md` says so under *The routine*.

## Decisions settled

- **How the watcher knows that the session pushed nothing** (autonomous, code shape): with no new field in the record, so the store's version stays. `cloud-fired` gets the pushed tip as an optional `tip`, which sets `cloud.tip`, since the store holds that tip's record already. Then the session has pushed once `origin`'s tip is another one, or once `copied` is later than `fired`; a watcher started again reads the same from the record.
- **A command whose reader is gone** (autonomous, code shape): it goes on to its end, quietly, in place of the exit that the item asks for in *each command that only prints*. A command that writes, such as `setup` or `backlog priority`, crashed on the same pipe, and must finish what it began; and no list of the commands that only print has to be kept. `exitOnClosedPipe` stays in the two that call it.
- **What the prune takes from an `S.md`** (autonomous, code shape): an item under *Written*, *Dropped* or *Ideas*, with or without the reason on the lines after it, in any refill's record. `backlog.md#follow-ups-refill` of the runner now says what that record is.
- **What a cluster left with no ids stands for** (autonomous, code shape): the ids of the lines under *Work map* that start with its id, and only when its whole entry under *Clusters left* names none.
- **`INIT_CWD` in an owner's session** (autonomous, code shape): left out with `npm_config_allow_scripts`, since `conduct` now takes the one `childEnv` that every other child gets.
- **How a later Applied commit is kept on `main`** (autonomous, code shape within what the item offers): both halves of the item. The landing rewrites the hash, and `--check` refuses a commit that the history of `HEAD` lacks.
- **Where the rewrite is committed** (autonomous, code shape): in `land-branch.ts`, which the committer list has for a landing's own worktree.
- **OPT-039's commit** (autonomous, data detail): `7aa3e76bf`, the retro's commit that added its tips file, since the entry is a deferred one whose fix never landed.
- **When a cloud session first pushes** (autonomous, code shape): at its take-up, whatever the story's status, each push tried again until one went through. A session that carried a story on pushed nothing until its phase ended, so the watcher's 30 minutes would have stopped a healthy one.
- **Where a dead session's story goes on** (autonomous, code shape): from the session's last push, copied as the watcher copies it, in a run worktree here. `run/<id>` on `origin` is then deleted, since a later launch would build on it.
- **A session's own `--cancel --dead --session`** (blocking, accepted at high confidence): the hook lets it through as a lone command, as it does `--force`; `--cancel --dead` alone stays the user's. It is line `runner-machinery-follow-ups-2027-01-01-1` of `agent-decisions.tsv`, flagged.
- **A missing run worktree** (autonomous, code shape): the take-up makes it again with its packages, which is the second of the item's two ways, so the doctor's line is a note while the branch is there. A claim's stays a stop that names `--session --again`.
- **A kept branch at a landing** (autonomous, code shape): the landing brings a `run/<id>` or worktree kept from before the launch to the session's tip, and stops on one with commits of its own. It merged the stale one before.
