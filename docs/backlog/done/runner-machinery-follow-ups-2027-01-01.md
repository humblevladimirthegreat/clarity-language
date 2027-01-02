---
{
  "epic": "follow-ups.md",
  "after": [
    "runner-reports-follow-ups-2026-12-29"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "target": "runner",
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 12 follow-ups in the runner's machinery: its launches and worktrees, its commands and checks, and the optimization ledger with the fixes that never landed.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: a fault in a launch, a take-up or the memory guard shows only in a later run, in any project that uses the runner.

It changes the runner, whose code is another repository's, so it has `"target": "runner"`. The files below are named by their installed path; the edits go in the worktree of the runner's clone, never in the installed copy ([the runner's edge](../../meta/code-layout.md#runner-edge)).

It is not cloud-safe for the same reason, and because Part 3 reads branches that only this clone has.

Take first the urgent item, in Part 3: `npm run optimization-ledger -- --check` fails on `main`. One item of Part 1, the wait for a cloud session's first push, also names an access that only the user can give; the story does the rest of it.

It waits on `runner-reports-follow-ups-2026-12-29`, which changes `backlog-standing.ts`, `backlog-doctor.ts`, `conduct.ts` and `handoff-check.ts`.

Parts, in order: Part 1, Launches, worktrees and the memory guard; Part 2, Commands, checks and recordings; Part 3, The optimization ledger and the fixes that never landed.

## Part 1: Launches, worktrees and the memory guard

**Items:**

- 2026-12-29 (`runner-machinery-follow-ups-2026-12-29`, phase 1): a story that gets `"target": "runner"` after it was taken up never gets a worktree of the runner's clone. `giveRunnerWorktree` is called by `plan` alone (`src/lib/run-queue-planning.ts` in the runner's repository, at `87a1fef`), which runs for a story at `todo`, and `advance` in `src/lib/run-queue-taken-up.ts` takes a parked one on at `running`. `conduct` reads the key at each launch and tells the owner of a worktree that is not there. Make it before each phase, as it keeps one that is there. The change is made in the runner's own repository.
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_generic-ui-filesystem.md` sketch 1 and `tips-from_plan-run.md` sketch 4): `npm install` fails with `EALLOWSCRIPTS` in a phase owner's session, and two owners each paid about 50k weighted tokens to find out why. `claudeEnv` in `.runner/node_modules/story-runner/src/conduct.ts` passes on the `npm_config_allow_scripts` that `npx` sets. Leave it out there, as `childEnv` in `src/lib/run-queue-procs.ts` does, with a case in its test. Needs-user reason: "runner/src/conduct.ts is the runner's machinery".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_solver-unread-sentences-2026-12-28.md` sketch 2): a cloud launch that fired and died can only be taken over by hand (about 350k weighted tokens and 9 minutes). Two changes in the runner: `run-story <id> --cancel --dead` ends a launch whose session the user says is dead, and with `--session` claims the story in the same step; and the doctor's fix for a missing worktree (`.runner/node_modules/story-runner/src/lib/backlog-doctor.ts`, two places) names a command that also links the packages, or the take-up links them. Needs-user reason: "the runner's machinery (the launch, the take-up and the store's cloud part)".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_solver-unread-sentences-2026-12-28.md` sketch 3): nobody was told for about 137 minutes that a cloud session had died: the wait for a first push (`FIRST_PUSH_MS` in `.runner/node_modules/story-runner/src/lib/run-story-watch.ts`) ends as soon as `run/<id>` is on `origin`, which it already is after a launch with `--again` or the launch's own push. Keep the tip that the launch pushed, and stop the story when it has not moved within the wait; test a launch with `--again` on a branch that is there. The session died because the cloud environment has no read access to the runner's private repository, which only the user can give. Needs-user reason: "the runner's machinery, and access that only the user can give".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_claims-intermediate-first.md` sketch 4): `unit-worktree -- remove` refuses a unit that `merge` has merged when the lines around a picked commit's change differ on the branch: `pendingOn` in `.runner/node_modules/story-runner/src/unit-worktree.ts` compares patches with their context (four units in one run, about 75k weighted tokens avoidable, and the owner forced the removal). Have `merge` record each unit commit it picked and the commit it became, beside `unit-fork.json`, and `pendingOn` leave out a recorded commit while the branch still holds the one it became. Needs-user reason: "it changes what remove accepts as merged, which guards against lost work".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_forms-tree-trade-trial-9.md` sketch 3): a wait on a build log ran to its 9-minute limit after the memory guard had stopped the build: `stopJob` in `.runner/node_modules/story-runner/src/lib/mem-guard.mjs` kills the job before its report is written, so the report overwrites the `exit` line the shell appended. Split `stopJob` into its two passes and, when stderr is a regular file, write the report between them, after the job is frozen and before it is killed; for a pipe keep today's order. The test: a guarded job with `> FILE` and an appended exit line leaves both, that line last. Needs-user reason: "it changes how the memory guard stops a job, which is no kind on the unattended list".

**Files:** `.runner/node_modules/story-runner/src/lib/run-queue-planning.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-taken-up.ts`, `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-procs.ts`, `.runner/node_modules/story-runner/src/run-story.ts`, `.runner/node_modules/story-runner/src/lib/backlog-doctor.ts`, `.runner/node_modules/story-runner/src/lib/run-story-watch.ts`, `.runner/node_modules/story-runner/src/unit-worktree.ts`, `.runner/node_modules/story-runner/src/lib/mem-guard.mjs`

## Part 2: Commands, checks and recordings

**Items:**

- 2026-12-29 (`follow-ups-refill-2026-12-29`, phase 1): an item that a refill made an idea comes back and is sorted again. Git's merge kept both sides' lines of `docs/backlog/follow-ups.md`, so 21 items the last refill had cleared were there once more. `npm run backlog -- follow-ups-prune` (`.runner/node_modules/story-runner/src/lib/backlog-standing.ts`) drops only what a story quotes word for word, though the `S.md` of that refill lists all 21. Have it drop an item that a refill's `S.md` under `docs/plans/run-state/` lists under *Written*, *Dropped* or *Ideas* too, with a test. The change is made in the runner's own repository.
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_reader-reads-every-part.md` sketch 3): the handoff check costs extra tries (about 66k weighted tokens in one run) on faults it could help with. In `.runner/node_modules/story-runner/src/lib/handoff-check.ts`: an issue about a path that is not in the checkout also names the tracked files with the same name, and a cluster under *Clusters left* with no Done ids takes those of its *Work map* line (medium confidence). Needs-user reason: "it changes what a check accepts and prints, which is no unattended kind, and the runner reads its issues".
- 2027-01-01 (`runner-machinery-follow-ups-2026-12-29`, phase 1): a command run under `tsx` and piped to `head` ends with an `EPIPE` stack trace while `tsx` has not cached all of its code yet, as right after an update of the runner. `esbuild` then transforms in a worker, which Node pipes to the process's stdout, so `console.log` no longer swallows the closed pipe; and since the crash comes before `tsx` writes its cache, the next call may crash too. Shown with `story-runner backlog next --explain | head -1` and an empty `TMPDIR`, three of three. `exitOnClosedPipe` (`.runner/node_modules/story-runner/src/lib/closed-pipe.ts`) is called by two commands alone, and never in one that must outlive its reader: have `.runner/node_modules/story-runner/src/story-runner.mjs` ask for it in each command that only prints. The change is made in the runner's own repository.
- 2027-01-01 (retro of `runner-machinery-follow-ups-2026-12-29.md`): 79 recorded scenes under `src/lib/run-recordings/scenes/` in the runner's repository are out of date, and the replay test still passes: the answer to `token-report -- --story alpha --retro` now ends with a `## Phase reports` line that they lack. So `record-runs -- --all` changes all of them beside whatever a story meant to change. Record them again in a commit of their own. The change is made in the runner's own repository.

**Files:** `.runner/node_modules/story-runner/src/lib/backlog-standing.ts`, `.runner/node_modules/story-runner/src/lib/handoff-check.ts`, `.runner/node_modules/story-runner/src/lib/closed-pipe.ts`, `.runner/node_modules/story-runner/src/story-runner.mjs`, `.runner/node_modules/story-runner/src/lib/run-recordings/scenes/`

## Part 3: The optimization ledger and the fixes that never landed

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, phase 1): **urgent:** it makes a check fail on `main`: `npm run optimization-ledger -- --check` exits 1 on 11 entries whose **Applied:** commit *is not a commit git knows* (OPT-028, 039, 040, 042, 045, 058, 059, 068, 069, 070 and 092 in `docs/meta/optimization-ledger.md`). Each names a commit from before its branch was rebased, which no branch holds any more; most likely git's own clean-up dropped them, since the clone was repacked on 2026-12-31 at 20:48. The rebased commits are on `main` for nine of them: OPT-028 `f18ffec21`, OPT-040 `16df61a19`, OPT-042 `8df2b2c68`, OPT-045 `03a65008d`, OPT-058 `3789258c2`, OPT-059 `83e3fc34b`, OPT-068 `d69750a5b`, OPT-069 `56f7aceb9`, OPT-070 `cca62a40b`; find those of OPT-039 and OPT-092 by their change. Correct the 11 lines, then look for later entries whose commit is no ancestor of `main`, which will fail the same way. The lasting fix is the runner's: `--check` should refuse a commit that is not on `main`, or the rebase should rewrite the hash.
- 2026-12-31 (retro of `optimization-refill-2026-12-29.md`): fixes the optimization applier made never reached `main`: seven local `opt/*` branches hold 16 fix commits that `git cherry -v main <branch>` marks `+`: `opt/agent-ideas-refill-2026-12-25` (3), `opt/every-day-and-per-day` (2), `opt/gate-rule-rulings` (1), `opt/optimization-refill-2026-12-25` (4), `opt/parser-follow-ups-2026-12-28` (3), `opt/row-quotes-whole` (2) and `opt/runner-follow-ups-2026-12-23` (1). At least the four of `opt/optimization-refill-2026-12-25` have `OPT` numbers that `main`'s ledger has since given to other entries (254 to 257), so that branch can't land as it is. For each commit, check whether `main` has the fix in another form; apply the ones still missing by hand, with new ledger numbers, and delete the branches.

**Files:** `docs/meta/optimization-ledger.md`

## Dropped

- 2026-12-31 (retro of `optimization-refill-2026-12-29.md`): fixes the optimization applier made never reached `main`: settled before this story started. On 2027-01-02, between 00:13 and 01:52, the optimizer applied the tips of all seven branches again, merged each and deleted it, so no `opt/*` branch is left. The 16 commits, still in the clone as unreachable objects, and where each fix is now (`RUN` in the runner's repository):
  - `opt/agent-ideas-refill-2026-12-25`: `2e38e8c34` (OPT-218) is `bea55bc13`; `44394966e` (OPT-252) is OPT-342, `c0fc6e17b`; `54827ee14` (OPT-253) is OPT-343, `bf3eb370c`
  - `opt/every-day-and-per-day`: `a3ce6b970` (OPT-246) is OPT-344, `d285e924f`; `32eabaf16` (OPT-247) is OPT-345, `3534dfb2d`
  - `opt/gate-rule-rulings`: `f87a55337` (OPT-186) is OPT-339, `f2ed505be`
  - `opt/optimization-refill-2026-12-25`: `ae3110787` (OPT-254) is RUN-307, `220377c`; `471b2842e` (OPT-255) is the last sentence of the S1 lens in `optimization.md`, which OPT-324, `b60fbe1f7`, wrote; `272c34c38` (OPT-256) is OPT-346, `7d8905f1d`; `6d6abf175` (OPT-257) is OPT-347, `a4f038969`
  - `opt/parser-follow-ups-2026-12-28`: `f35c58158` (OPT-297) is RUN-308, `83d43ce`; `d08fa0774` (OPT-298) is OPT-340 with OPT-349, `c0224804b` and `b7d4c9845`; `9e316cbfb` (OPT-299) is OPT-301, `de282f849`
  - `opt/row-quotes-whole`: `e97702382` (OPT-232) is OPT-340, `c0224804b`; `cbddf7574` (OPT-233) is OPT-341, `43969cc9c`
  - `opt/runner-follow-ups-2026-12-23`: `7588f352d` (OPT-164) is RUN-306, `87acbfa`

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test or a recorded scene that shows it
- Part 1: `unit-worktree -- remove` still refuses a unit whose work is not on the branch, shown by a test
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix of code has a test that shows it
- Part 2: `npm run backlog -- follow-ups-prune` lists an item that an earlier refill's `S.md` has under *Written*, *Dropped* or *Ideas*
- Part 2: the scenes are recorded again in a commit of their own
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: `npm run optimization-ledger -- --check` exits 0, and it or the rebase keeps a later **Applied:** commit from leaving `main`
- Part 3: each of the 16 fix commits is on `main` in some form, or under `## Dropped` with its reason, before its `opt/*` branch is deleted
- the runner's own check (`npm run check`, in the worktree of its clone) passes
- `npm test` passes
- `npm run verify -- --changed`
