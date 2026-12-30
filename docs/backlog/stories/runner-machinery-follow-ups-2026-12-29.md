---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "target": "runner",
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 12 follow-ups in the runner: its gates and the machine's folder, its hooks with the tests that hold them, and its commands.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: a fault in a gate or a lock shows only in a later run, in any project that uses the runner.

It changes the runner, whose code is another repository's, so its frontmatter needs `"target": "runner"`: with it, the phase owner gets a worktree of the runner's clone. The version installed here refuses that key, and the one on the runner's `main` (`87a1fef`) knows it. Set it once `npm run update` has moved the pin, before this story gets a priority. The files below are named as the items name them, by their installed path; the edits go in the clone, never in the installed copy ([the runner's edge](../../meta/code-layout.md#runner-edge)). It is not cloud-safe for the same reason.

Take first the items that harm other work: the tests whose records name no hook, so that a change to a hook can skip them (Part 2, two items); the two tests of `diagnose-background.test.ts` that fail in a cloud session (Part 2, found twice, so one fix settles both items); and the merge that runs no full check (Part 1).

The item on the older slots holds only once no checkout is on a version from before the machine's folder. While one is, it goes under `## Dropped` with that reason.

Parts, in order: Part 1, The gates and the machine's folder; Part 2, Hooks and their tests; Part 3, Commands.

## Part 1: The gates and the machine's folder

**Items:**

- 2026-12-28 (`runner-own-folder`, phase 8): nothing checks that a runner already up can read the settings a merge brings. `parseProjectSettings` in `.runner/node_modules/story-runner/src/lib/project-settings.ts` refuses a key its schema lacks, and `queueDeps` in `.runner/node_modules/story-runner/src/lib/run-queue-deps.ts` reads the main checkout's file at every use, so a story that adds a setting to `.runner/project.json` ends the live runner in the next gate, before its reload. A rehearsal on a second clone showed it. The settings page now says to write a new setting in `.runner/project-added.json` first; a check could read the branch's file with the schema on `main` and fail on a key it refuses.
- 2026-12-28 (`runner-any-project`, phase 2): a story whose last phase reports `DONE` while `main` has not moved merges with no run of `checks.full` by the runner: the phase skips the gate, and `mergeCommit` in `.runner/node_modules/story-runner/src/lib/run-queue-phases.ts` owes the check only after a rebase that brings something it reads. Only the owner's own last run vouches for the branch. The sample runs show it (`greet-by-name` in `.runner/node_modules/story-runner/src/sample-shell.test.ts`), and `queues.md#the-gate` said the merge always runs the check. Owing it at the merge when no gate passed on the branch's tip would settle it; this repo's `verify --reuse` makes that cheap.
- 2026-12-28 (`runner-machine-limits`, phase 1): the older slots can go once no checkout is on a version from before the machine's folder. `oldSlotsDir` in `.runner/node_modules/story-runner/src/lib/heavy-lock.mjs` and what `holdSlot` does with it (the second `flock`, the second ticket and holder file) only keep such a checkout and a newer one apart. `takeOldLog` in `.runner/node_modules/story-runner/src/lib/machine-load.ts` only moves the load samples such a version left in the clone. Take them out with the *Switching over* paragraph of `.runner/node_modules/story-runner/docs/slots.md`, and delete `.git/heavy-slots/` and `.git/test-slots/` from the clone.

**Files:** `.runner/node_modules/story-runner/src/lib/project-settings.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-deps.ts`, `.runner/project.json`, `.runner/node_modules/story-runner/src/lib/run-queue-phases.ts`, `.runner/node_modules/story-runner/src/sample-shell.test.ts`, `.runner/node_modules/story-runner/docs/queues.md`, `.runner/node_modules/story-runner/src/lib/heavy-lock.mjs`, `.runner/node_modules/story-runner/src/lib/machine-load.ts`, `.runner/node_modules/story-runner/docs/slots.md`

## Part 2: Hooks and their tests

**Items:**

- 2026-12-28 (retro of `runner-any-project.md`): **urgent:** it makes a check pass when it should fail. `WITHOUT_PARSER` in `.runner/node_modules/story-runner/src/hooks/without-parser.ts` replaces `NODE_OPTIONS`, so `test-doc-reads` loses its preload in the hooks that a test starts with it, and the records of `.runner/node_modules/story-runner/src/hooks/parser-missing.test.ts` and `.runner/node_modules/story-runner/src/hooks/fail-closed.test.ts` in `scripts/lib/test-doc-reads.json` name no hook: a change to a hook selects neither in `verify -- --changed`, and the result cache can skip both. `scripts/hooks/parser-missing.test.ts` had the same record and hid a failure from phase 1's full `verify`; it states its reads now. Add the import to what `process.env.NODE_OPTIONS` holds, record the three tests again, and check that each record names the hooks.
- 2026-12-28 (retro of `forms-tree-trade-trial-9.md`): two tests of `.runner/node_modules/story-runner/src/hooks/diagnose-background.test.ts` (lines 58 and 74) fail in a cloud session on an unchanged tree. The hook's diagnosis there names other processes than they expect: at line 58 it says that `cat` reads the output of its own `sh -c cat; echo done`, and at line 74 that a fed socket is blocked. Find what differs there (it was not looked into), and correct the hook or the tests.
- 2026-12-29 (retro of `runner-changes-anywhere.md`): the edit-time hook says that a script is missing when it is there, in a Bash call that works in two checkouts. `callOf` in `src/hooks/procedure-at-edit.mjs` of the runner's repository gives one root a call: it does not follow `W=<path>; cd $W`, and it can take another checkout for the whole call. So `npm run check` in the runner's worktree got *no such script; nearest: spec*, and `npm run backlog` in the project's got *nearest: check*. Check each script against the `package.json` of the folder it runs in, and say nothing when that folder is not known.
- 2026-12-28 (retro of `cache-folders-listed-by-git.md`): **urgent:** it makes a check pass when it should fail. The record of `runner/src/hooks/deny-merge-main.test.ts` in `scripts/lib/test-doc-reads.json` is out of date: `npm run full-check -- --check read-records` finds that the test reads `project-settings.ts`, `settings-defaults.ts` and `settings-questions.ts` of `runner/src/lib/`, which its record lacks, so the result cache can skip the test after a change to them. `cache-unread-marks.md` does not name this test. Record it again with `npm run test-doc-reads -- --write runner/src/hooks/deny-merge-main.test.ts`, and check whether the cause is the one that story fixes (it was not looked into).
- 2026-12-28 (`solver-unread-sentences-2026-12-28`, phase 1): **urgent:** it makes a check fail on the code of `main` in a cloud session. Two tests of `.runner/node_modules/story-runner/src/hooks/diagnose-background.test.ts` (*names a process blocked on a stdin nothing in the command writes*, *reads a stdin as fed when a process of the command holds its writer on another fd*) fail there, also with no change of the branch: `diagnose` takes the `sh -c` that holds the pipe for the writer in the first, and names no writer in the second. The machine ran Linux 6.18 (Firecracker) with Node 24.24.

**Files:** `.runner/node_modules/story-runner/src/hooks/without-parser.ts`, `.runner/node_modules/story-runner/src/hooks/parser-missing.test.ts`, `.runner/node_modules/story-runner/src/hooks/fail-closed.test.ts`, `scripts/hooks/parser-missing.test.ts`, `scripts/lib/test-doc-reads.json`, `.runner/node_modules/story-runner/src/hooks/diagnose-background.test.ts`, `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`, `.runner/node_modules/story-runner/src/hooks/deny-merge-main.test.ts`

## Part 3: Commands

**Items:**

- 2026-12-28 (`runner-project-settings`, phase 3): `npm run unit-worktree -- remove <ID>` prints `removed <path>` and exits 0 for a unit that has neither a worktree nor a branch, so a mistyped ID reads as a success. `removeUnits` in `scripts/unit-worktree.ts` returns the path whether or not it found anything to remove.
- 2026-12-28 (`runner-any-project`, phase 3): in a project that installs the runner and has no npm scripts, the runner's log lines, the hooks' reasons and most commands' messages still name a command as `npm run …`, which does not run there (`run-queue: doctor:   fix: npm run backlog -- backup` in the log of `.runner/node_modules/story-runner/src/start-project.test.ts`). `commandLine` and `inProjectForm` in `.runner/node_modules/story-runner/src/lib/runner-commands.ts` give the project's own form, which `setup`, `doctor`, `procedure` and a phase's prompt use. Passing what the runner prints through `inProjectForm` where it is written out would settle them all.
- 2026-12-29 (`runner-repository`, session build): the `--help` of an installed runner's commands names its pages as `runner/docs/…`, which a project that installs the package does not have: the specs are plain text that `defineCli` (`.runner/node_modules/story-runner/src/lib/define-cli.mjs`) prints as it stands, while the pages and hooks are rewritten with `RUNNER_PATH`. The change is made in the runner's own repository.
- 2026-12-29 (`runner-repository`, session build): nothing checks any more that a command of the runner parses its arguments before it does any work: `lintCliEntries` in `scripts/lib/cli-entry-lint.ts` skips the package's commands, and the runner's own lints (`.runner/node_modules/story-runner/src/lints/`) have no such rule. Copy the rule there. The change is made in the runner's own repository.

**Files:** `.runner/node_modules/story-runner/src/unit-worktree.ts`, `.runner/node_modules/story-runner/src/lib/runner-commands.ts`, `.runner/node_modules/story-runner/src/start-project.test.ts`, `.runner/node_modules/story-runner/src/lib/define-cli.mjs`, `scripts/lib/cli-entry-lint.ts`, `.runner/node_modules/story-runner/src/lints/`

## Dropped

- *the older slots can go once no checkout is on a version from before the machine's folder* (Part 1): nine worktrees of this clone still are, by the `scripts/lib/heavy-lock.mjs` of the commit each is on: six of the seven on an `opt/` branch (all but `opt/parser-follow-ups-2026-12-28`), `reader-no-silent-drops`, and the two under `tmp/worktrees/review-*`. The item holds again once those worktrees are gone.
- *The record of `runner/src/hooks/deny-merge-main.test.ts` in `scripts/lib/test-doc-reads.json` is out of date* (Part 2): the record is gone. `03380762a` took `runner/` out of this repo, `scripts/lib/test-doc-reads.json` names no file of it, and the runner's own repository keeps no such records: its `npm run check` runs every test.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test or a recorded scene that shows it
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: the record of each test the items name lists the hooks and modules that the test reads
- Part 2: each changed hook has a test of a call it judged wrongly before, and of one beside it that it still judges as it did
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fix has a test that shows it
- the runner's own check (`npm run check`, in the worktree of its clone) passes
- `npm test` passes
- `npm run verify -- --changed`

## Open decisions

1. **How this story gets a runner that can build it.** Ten of its twelve items change the runner's own repository, and two are dropped with their reasons. The version installed here (`eeeef65`) gives a story no worktree of that repository and can't land a change there, and a phase owner may not push: Claude Code's auto mode denied that push for `runner-changes-anywhere`. The runner's `main` (`87a1fef`) does both. No code is changed yet. The work map is on the run branch, with a cause for the test failures seen in a cloud session: with the `ss` program hidden, this machine gives the same wrong answers.
   - (a) Update first, then go on with this story in place. You do four things, in this order. First, `npm run backlog -- priority runner-reports-follow-ups-2026-12-29 none`, so that the reloaded runner does not take that story up without its target. Second, `npm run update`: the runner starts no new story, and updates once the stories under way have merged; a parked one does not hold it back. Third, once the update is in, add `"target": "runner"` to the frontmatter of both stories on `main`, commit, and give the other one its priority 5 back. Fourth, answer this decision. The next owner then makes the runner's worktree by hand at the place and on the branch the handoff names, since the updated runner makes it only for a story it takes up anew, and installs it with `<main checkout>/.runner/node_modules/.bin/story-runner rehearse --install`. The runner lands both parts.
   - (b) Update first, then start this story over. The first three steps are those of (a), with this story's priority taken off too. Then `npm run backlog -- abort runner-machinery-follow-ups-2026-12-29 "waits for the updated runner"`, and give it back its priority 4 in place of an answer here. The updated runner takes it up anew and makes the worktree itself. The work map stays only under the tag that the abort sets, so phase 1 maps again.
   - (c) Build it with the version installed now, in a worktree of the clone made by hand. You push the runner's part yourself at the end, as for `runner-changes-anywhere`, which costs one more park, and nothing rehearses the changed runner.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is the order the story asks for, it keeps the map, and the runner checks and lands its own change with no push by hand. (b) is right if you would rather have no worktree made by hand. For (a) and (b), check first that the runner can push: the clone has no login of its own (no `login` file in `~/.local/state/story-runner/`), and I did not test whether the machine's general Git login may write to that repository. `git -C ~/.local/state/story-runner/clone push --dry-run origin origin/main:main` in a terminal shows it: *Everything up-to-date* means that it may. A refused push stops the story later, with its work kept.

   **User decision (2026-12-30):** (a). It is the order the story asks for, it keeps the map, and the runner checks and lands its own change with no push by hand. (b) is right if you would rather have no worktree made by hand. For (a) and (b), check first that the runner can push: the clone has no login of its own (no `login` file in `~/.local/state/story-runner/`), and I did not test whether the machine's general Git login may write to that repository. `git -C ~/.local/state/story-runner/clone push --dry-run origin origin/main:main` in a terminal shows it: *Everything up-to-date* means that it may. A refused push stops the story later, with its work kept.

2. **How the failed update of the runner gets made.** You chose to update the runner first and then go on with this story. The runner tried that update on 2026-12-30 at 00:44. It failed, and the old version was put back. The new version upgrades the backlog's store (18 to 19), and that upgrade refuses while a runner is alive. The process that makes a waiting update is the runner itself, so each further try at a reload fails the same way. With the runner stopped and no story under way, `npm run update` makes the update at once. I read that in the code and did not try it, since it changes the main checkout and the store.
   - (a) Update by hand with the runner stopped, then go on with this story in place. You do four things, in this order. First, `npm run run-queue -- --stop after-story ageben-marked-in-tests`: that story is under way and would hold the update back, and the runner ends once it has merged or parked. Second, `npm run update` in a terminal. It should end with *the runner went from eeeef652d1 to …*. If it says that the update waits, something is still under way: take it back with `npm run update -- --cancel`, and run it again once that has ended. Third, add `"target": "runner"` to the frontmatter of this story and of `runner-reports-follow-ups-2026-12-29` on `main`, and commit. Fourth, answer this decision and launch the runner. The next owner then makes the runner's worktree by hand, at the place and on the branch the handoff names, and the runner lands both parts.
   - (b) Build first, update before the landing. Your answer is enough to start. The next owner makes the same worktree by hand from `87a1fef`, builds the runner's part there and checks it with that repository's `npm run check`. Then it parks once more, until you have done the first three steps of (a). You push nothing by hand. Nothing rehearses the changed runner while it is built.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It keeps the order you chose, and the steps are the same in both, so (b) only adds a park. Accept it only after the third step: an answer given sooner starts the next owner on the old version, and it parks again. (b) is right if you want the work to go on before you can stop the runner.

   **User decision (2027-01-01):** (a). The runner was updated by hand to `87a1fef` on 2027-01-01, and both stories have `"target": "runner"` on `main`. Go on in place.
