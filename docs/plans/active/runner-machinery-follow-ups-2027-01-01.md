# Handoff: runner-machinery-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 2 done.
**Landable cut:** C6: D3, D5, D6, D8, D9 and D10 hold through it, D1 and D2 but for two cloud items, D4 but for the scenes.

The runner's worktree is `/home/node/.local/state/story-runner/worktrees/ageben-runner-machinery-follow-ups-2027-01-01`. Paths with `runner:` are in it.

## Work map

- D1 (Part 1, each item fixed or dropped): C3, open; C2, C4 and C5 did four of its six items
- D2 (Part 1, each fix has a test): C3, open; each of those four has its test
- D3 (`remove` still refuses unlanded work, by a test): C4, holds
- D4 (Part 2, each item fixed or dropped): C7, open; C6 did three of its four items
- D5 (Part 2, each fix of code has a test): C6, holds
- D6 (`follow-ups-prune` lists an item of an earlier refill's `S.md`): C6, holds
- D7 (the scenes recorded again in a commit of their own): C7, open
- D8 (Part 3, each item fixed or dropped): C1, holds
- D9 (`optimization-ledger -- --check` exits 0, and a later commit can't leave `main`): C1, holds
- D10 (each of the 16 fix commits on `main` or dropped): C1, holds
- D11 (the runner's `npm run check` passes): C7, it passed at the end of phase 2
- D12 (`npm test` passes): C7
- D13 (`npm run verify -- --changed`): C7

Clusters, in order:

- C1 (D8, D9, D10), the ledger: landable, done.
- C2 (D1, D2), launches: landable, done.
- C5 (D1, D2), the memory guard reports before it kills: landable, done.
- C4 (D1, D2, D3), `unit-worktree` records what `merge` picked: landable, done.
- C6 (D4, D5, D6), the prune, the handoff check, the closed pipe: landable, done.
- C3 (D1, D2), the cloud: landable.
- C7 (D4, D7, D11, D12, D13), scenes, rehearsal, whole checks: landable.

## Done items that hold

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

## Clusters left

- C3 (D1, D2): `runner:src/lib/run-story-watch.ts` (`FIRST_PUSH_MS` line 42, `watchBranch` line 202), `runner:src/lib/run-story-watch.test.ts` (the test *bug J*, line 190), `runner:src/lib/backlog-commands.ts` (lines 211 and 747), `runner:src/lib/run-story-launch.ts` (`seedBranch`, `pushAndFire`, `fireStory`, `cancel`), `runner:src/run-story.ts` (`MODES` line 44, the flags from line 105, the checks from line 231, `cancel` line 425), `runner:src/lib/run-story-session.ts` (`worktreeFor`, line 253), `runner:src/lib/backlog-doctor.ts` (the two `git worktree add` fixes, lines 153 and 333), `runner:docs/cloud-runs.md`. Three parts, in this order, each with its own commit:
  - **The first push.** The design is settled, see *Decisions settled*: `cloud-fired` carries the tip that the launch pushed, and the watcher stops the story when `origin` still has that tip `FIRST_PUSH_MS` after the fire. The test launches with `--again` on a branch that is there; a second one has the session push in time.
  - **`--cancel --dead`.** `run-story <id> --cancel --dead` ends a launch that fired and whose session the user says is dead (`cancel` refuses it today), and with `--session` claims the story in the same step. First read what the claim does with `run/<id>` on `origin`, which holds the dead session's commits: the claim has to go on from them.
  - **The doctor.** Both fixes for a missing worktree name a command that also links the packages (a claim's may be `run-story -- <id> --session --again`, whose `worktreeFor` makes the worktree and syncs it), or the take-up links them.
- C7 (D4, D7, D11, D12, D13): `runner:src/lib/run-recordings/scenes/`, then the rehearsal, the runner's `npm run check` and the project's checks
  - Record all scenes again (`npm run record-runs -- --all` in the runner's worktree) in a commit of their own, before or after every other scene change, never with one.
  - The project's part is Markdown outside `docs/grammar/`, so its whole check is `npm run verify -- --since main`; D12 still needs one `npm test`.

## Open files

- `runner:src/lib/run-story-session.ts`: one log line changed for C6, nothing owed there; C3 opens it for its own part.

## Facts

- The cloud part of a record (`cloudSchema`, `backlog-record.ts`, strict): `{ session, url, fired: string | null; held?; tip?: string; copied?: string; stop?; landing?; landingBegun? }`. `cloud-copied` (the watcher's alone) sets `tip` and `copied`, and refuses a tip that the record has.
- `case "cloud-fired": return withCloud(records, c.id, (cloud) => ({ ...cleared(cloud), session: c.session, url: c.url, fired: c.fired }));` and its schema `z.strictObject({ kind: z.literal("cloud-fired"), id, session: z.string(), url: z.string(), fired: z.string() })`.
- `seedBranch(root: Checkout, id: string, git: FireDeps["git"]): string | null` pushes the store's record as one commit on `run/<id>` before every fire, a first launch's too, so the watcher always finds the branch. It has the tip at hand: `pushBranchFiles(git, root, push: BranchPush): { ok: true; commit: string; warning?: string } | { ok: false; why: string }`.
- `watchBranch` sets `pushed = true` at any tip, and only `!pushed` leads to the stop. At `tip === cloud.tip` it reads the record from the store and copies nothing. `seenOf` (`run-story-cloud.ts`) shows a branch as seen only with both `tip` and `copied`.
- `cancel(root: Checkout, id: string, deps: CancelDeps): number` refuses with exit 2 a story with no cloud entry and one whose `cloud.fired` is not null; else it ends the watcher, sends `{ kind: "cloud-ended", id }` and removes the watcher's pid file.
- `worktreeFor(root: Checkout, story: Story, deps: SessionBuildDeps): Promise<string | null>` makes or keeps the run worktree and syncs its packages; null, or why it failed.
- `launchBlock` with `session` refuses a story that is in the cloud, so the claim comes after `cloud-ended`.
- `syncRunnerWorktree(tr, id, cwd)` (`run-queue-phases.ts`) gives a runner story its worktree and install at the take-up and before each phase.
- Every command of an installed runner goes on to its end when its reader is gone (`outliveReader`, called in `say-in-form.ts`).
- 80 scenes ask for `token-report -- --story … --retro` and 1 has the `## Phase reports` line, so the scenes item holds.
- A file that runs git's `commit` must be in `COMMITTERS` of `main-commit-scan.test.ts`, which is an allowlist.
- After a change of a git call, `npm run record-git -- --all --check` in the runner's worktree (about 2.5 minutes) names each recording it touches; `npm run record-git -- <module>` records one again.
- The run worktree has an install made from the runner's worktree as it was after C6; `npm run rehearse -- --install` makes it anew.
- `npm run rehearse -- parser-and-realizer-follow-ups-2027-01-01` passes, in under 10 minutes. `hooks-and-procedure-follow-ups-2027-01-01` can't be rehearsed, since it changes the runner itself.

## Decisions settled

- **How the watcher knows that the session pushed nothing** (autonomous, code shape): with no new field in the record, so the store's version stays. `cloud-fired` gets the pushed tip as an optional `tip`, which sets `cloud.tip`, since the store holds that tip's record already. Then the session has pushed once `origin`'s tip is another one, or once `copied` is later than `fired`; a watcher started again reads the same from the record.
- **A command whose reader is gone** (autonomous, code shape): it goes on to its end, quietly, in place of the exit that the item asks for in *each command that only prints*. A command that writes, such as `setup` or `backlog priority`, crashed on the same pipe, and must finish what it began; and no list of the commands that only print has to be kept. `exitOnClosedPipe` stays in the two that call it.
- **What the prune takes from an `S.md`** (autonomous, code shape): an item under *Written*, *Dropped* or *Ideas*, with or without the reason on the lines after it, in any refill's record. `backlog.md#follow-ups-refill` of the runner now says what that record is.
- **What a cluster left with no ids stands for** (autonomous, code shape): the ids of the lines under *Work map* that start with its id, and only when its whole entry under *Clusters left* names none.
- **`INIT_CWD` in an owner's session** (autonomous, code shape): left out with `npm_config_allow_scripts`, since `conduct` now takes the one `childEnv` that every other child gets.
- **How a later Applied commit is kept on `main`** (autonomous, code shape within what the item offers): both halves of the item. The landing rewrites the hash, and `--check` refuses a commit that the history of `HEAD` lacks.
- **Where the rewrite is committed** (autonomous, code shape): in `land-branch.ts`, which the committer list has for a landing's own worktree.
- **OPT-039's commit** (autonomous, data detail): `7aa3e76bf`, the retro's commit that added its tips file, since the entry is a deferred one whose fix never landed.
