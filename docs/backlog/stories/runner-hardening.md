---
{
  "status": "todo",
  "epic": null,
  "priority": 4,
  "after": [
    "cloud-launch-hold"
  ],
  "related": [],
  "size": 6,
  "defer_until": null,
  "reload": true
}
---
Fix the queue runner's open bugs and harden its types against the bug classes behind them, in one story. Several stories touching the runner would each reload it after merging, so this one is kept whole: when the planner's budget is short, it trims the phases instead of handing back a carryover story, where it can.

**Design authority:** none. Runner tooling only. Behavior stays as [queues.md](../../meta/procedures/queues.md) and [runs.md](../../meta/procedures/runs.md) describe it. Where this story makes a step resumable or a check stricter, it updates those pages in the same change.

## Background

The month before 2026-12-07 shipped about twenty runner fixes. They fall into a few repeating classes:

- **Hand-parsed git output.** `160390e45`: a trimmed `git status --short` line lost a letter.
- **Ignored `Git` results.** `a084abbb4`: a refused commit went unread.
- **The cloud's single-story mode.** There the main checkout and the run checkout are one folder, so a write meant for main dirtied the run tree (`5abf674b3`, `476eacb4d`).
- **Unhandled state combinations.** `c293cb785`: `merging` with a drift hold waited forever. `647319e45`: holds formed a loop.
- **Overloaded values.** `f2fa5e378`: `units: 0` meant both "folded `Done` bullet" and "the conductor works alone".
- **In-memory state lost across a reload.** `647319e45`: the take-up order.

A read-only review on 2026-12-07 found the bugs below. Each names its file and function, with line numbers as of commit `9174aae3f`.

## Part 1: bugs

Each fix ships with a test: in `scripts/run-queue.test.ts` and the fake world `scripts/lib/run-queue-world.ts` for the runner, in `scripts/run-story.test.ts` and `scripts/lib/run-story-*.test.ts` for the cloud, in `scripts/runner-ui.test.ts` for the UI. Each test fails before the fix.

**A. A finished phase reruns after a stop that follows its report.** In `runPhases` (`scripts/lib/run-queue-phases.ts` 70-77), a stop can come after a `DONE` report and before `addFinished` and the move of `story.phase`. The stops are a dirty run worktree and a report with no Outcome. On `--resume`, the finished phase reruns with `--rest`, defeating `finished` (`runner-skips-finished-phases.md`, in done/). Two fixes:

- Record a `DONE` in `finished` as soon as the outcome is read, before the dirty check.
- In `skipGonePhase` (line 198), count a phase as still listed only when it is `runnable`. A conductor may fold the current phase into a 0-unit `Done` bullet under the same name.

**B. The merge cannot be resumed once `git merge` has landed.** In `merge` (`run-queue-phases.ts` 299-316), these can stop the run after the merge commit is on main and before `setStatus(done)`: the fold, `git worktree remove`, `git branch -d`, and a crash. The story is left `merging`, and `--resume` re-enters `merge` from the top. Main has moved, so `mainMoved` says rebase, and the rebase runs in a removed worktree. That ends in the misleading stop "the rebase onto main needs the user", and every later resume repeats it. Only a hand edit of the status gets out.

Fix: record the merge's sub-step in the state file (`merge: "rebased" | "merged" | "folded" | "cleaned"`, saved as each step ends). On resume, go on from the step after the last one recorded. Also treat a branch that main already contains (`git merge-base --is-ancestor run/<id> main`) as merged.

**C. A failed fold loses the run state.** `merge` ignores the result of `npm run fold-run-state` (line 302), then removes the worktree, so the run's `tmp/state` is lost without a word. Stop before the removal when the fold fails.

**D. Discarded git results.** Sixteen calls throw their result away. The writes are:

- `refiningOnMain` and `decisionOnMain` (`scripts/lib/run-queue-planning.ts` 222-229, 249-255). `refiningOnMain` deletes the epic file with `rmSync`, then runs `add` and `commit` unchecked, so a failure leaves main half-moved and dirty.
- `planRefill`'s commits (276-299).
- `moveRunState` (`scripts/run-queue.ts` 1000-1001).

Check each write and stop with git's message. Keep the reads and best-effort calls that are meant to be ignored (`rebase --abort`, `merge --ff-only main`), each marked as a deliberate discard (Part 2, item 1).

**E. A rebase failure is misread.** In `rebaseOntoMain` (`run-queue-phases.ts` 357-360):

- A failed `merge-base` leaves `base` empty, so `changed` becomes git's error text. `buildReads` can then say false, and the verify after the merge's rebase is skipped.
- Any failed rebase, even one refused for a dirty tree, launches the run-merger agent as if it were a conflict.

Read `changed` with a parser that fails loudly. Start the run merger only when the rebase stopped on a conflict, and stop with git's message otherwise.

**F. Run-state lines are duplicated.** `moveRunState` (`run-queue.ts` 992-998) appends every `full-runs.jsonl` line of the story on each stop, so the committed run-state copy collects duplicates. Merge it the way `fold-run-state`'s `mergeJsonl` does, keyed by session.

**G. A state-file path is spelled by hand.** `blockingDirtyPaths` (`scripts/lib/run-queue-state.ts` 251) spells the path out where it should use `storyStateFile` from `plan-paths.ts`.

**H. A hand `--land` and a watcher land one story at once.**

- `landByHand` (`scripts/lib/run-story-watch.ts` 172-179) refuses while a live watcher is named, but never records itself.
- Meanwhile the UI's status poll (`status` in `scripts/runner-ui.ts` 183-188) sees no live watcher and starts one, and that watcher lands at once.
- The same window opens in `launch` (`scripts/lib/run-story-launch.ts` 176-177) between the record's write and the watcher's pid.
- Both landings share one worktree. The loser commits a false stop on main into the state file of a story main already marks done.

Fix: take an exclusive landing lock per story inside `landStory` (`openSync(..., "wx")` holding the pid and start time). `status()` and `startWatcher` pass over a story whose landing lock is live.

**I. A second landing merges again.** `landStory` (`run-story-watch.ts` 133-166) never checks whether main already holds the merge. A refused `git push origin main`, or a watcher that dies between the merge and the push, leads to a second landing that:

- builds the worktree again from `origin/run/<id>`;
- reruns the verify, and the run merger if the first rebase needed it;
- overwrites main's state file with the branch's copy, losing the first landing's `spent` entries.

After a refused push, the cloud record is never removed. `--again` refuses a done story and the UI shows no button, so the user is stuck.

Fix: when the story is `done` on main, a landing skips to pushing main, deleting `origin/run/<id>` and removing the record. The landing records its own step in the cloud record, so a retry goes on from there. This shares the sub-step approach of B.

**J. The launch reads the working tree, but the cloud sees only pushed commits.** `launchBlock` (`run-story-launch.ts` 155) reads story files on disk, uncommitted edits included. Two ways in:

- `backlog new --cloud` leaves an uncommitted story file.
- A hand edit adds `"cloud": true` or a **User decision** line.

Either way the launch passes. The session then refuses the story without pushing, and the watcher waits forever while the story counts as in the cloud.

Fix: refuse the launch while the story file has uncommitted changes, or read readiness from `git show main:<file>`. Also give the watcher a deadline for the first push, 30 minutes after `fired`, after which it records a stop.

**K. The UI writes a stale `plans`.**

- `applySettings` (`scripts/runner-ui/page.ts` 907-913) sends every input, while the inputs stop refreshing once the form is dirty (889-901).
- `countMerge` counts `plans` down at each merge, and the next apply writes the old value back.
- `setRunKeys` (`scripts/lib/run-queue-settings.ts` 258-268) then drops an asked `stopAfter`, because `plans` changed.
- After a refused edit, the form stays dirty and frozen indefinitely.

Fix: send only the field that changed. In `setRunKeys` and the UI's `settings` route, an absent key keeps the current value and `null` clears it. Keep refreshing the inputs the user is not editing.

**L. The launch counts done stories as under way.** `run-story-launch.ts` 79-81 adds every cloud record's story, done ones included. A record left behind (see I) then refuses every launch in the same epic. Filter out done stories, as `pick` does (`run-queue.ts` 614).

**M. A stale stop shows as live.** The watcher writes `seen.stop` (`run-story-watch.ts` 231) before deciding that a stop older than `fired` does not count. After **Run again in cloud**, the UI card (`cloudStep`, `page.ts` 262) and `cloudLines` (`scripts/lib/run-story-record.ts` 344) show the old stop until the next push. The backlog column meanwhile says running.

Fix: write `seen.stop` only when it counts. Give the UI and `cloudLines` one shared `effectiveStop(record)` to read.

**N. The landing runs optimize after a failed cloud retro.** `retro` (`run-queue-phases.ts` 425-426) returns `null` both for "recorded earlier" and for "skipped", and `optimize` (454) runs on `null`. A retro that failed in the cloud is therefore followed by a local optimize in the landing, and in a local `--resume` after a failed retro. Fix: record the retro's exit in its `spent` entry, and have `optimize` read it (Part 2, item 2).

**O. Smaller defects.**

- `next --slots` and `next --count` (`scripts/lib/backlog-queue.ts` 170-213) ignore cloud stories, as plain `next` does not.
- Every landing logs a false "settings file is not usable" line. `scripts/run-story.ts` 58 formats settings with no limit; give it `plans: 1`, as `cloudLimits` does.
- The watcher's tip (`run-story-watch.ts` 216) is the first word of output that mixes stderr into stdout, so an SSH warning reads as the tip.
- `startWatcher` (`run-story-launch.ts` 128-131) and `launchRunner` (`scripts/lib/runner-launch.ts`) attach no `error` listener, so a failed spawn crashes the runner UI.

**P. Check whether `cloud-launch-hold` covered this.** The launch's slot check (`run-story-launch.ts` 76-82) misses stories the runner counts as under way: a held story that waits off its slot, and a stopped story that `--resume` will carry. `cloud-launch-hold`, point 4, widens the launch's count. Once it has landed, check both cases with a test, and close any gap by building "under way" in one shared function that `pick`, the launch and `next --slots` all use.

**Out of scope, recorded only.** Two problems are left alone:

- `alive()` (`scripts/lib/runner-lock.ts` 45) can read a reused pid as alive.
- The merge lock's takeover (126-128) has a time-of-check/time-of-use window.

Both need a reused pid or two waiters within microseconds of each other. Add one line each to `docs/backlog/follow-ups.md`.

## Part 2: types

These are what keep the classes above from coming back. Each item replaces a pattern; it does not wrap it. Decisions made 2026-12-07:

- **User decision (2026-12-07):** the JSON files are validated with zod, added as a dependency (the current major). Each file gets one schema, and its TypeScript type comes from the schema with `z.infer`, so the type and the check cannot drift apart.
- No type-aware ESLint for `scripts/`. The `assertNever` switches and the lint in item 1 cover what it would add.
- The story's lifecycle invariants (item 3) are checked by a function, not modelled as a separate type per status. A full type per status would change the state file's format for little gain over a check run at every save.

**1. Results that must be checked.**

- The `Git` type becomes `GitResult = { ok: true; out: string } | { ok: false; out: string; reason: GitFailure }`. `GitFailure` is a closed union, `"conflict" | "busy" | "dirty" | "no-such-ref" | "spawn" | "other"`, classified in one place in `scripts/lib/run-queue-procs.ts`. It replaces `MAIN_BUSY`'s substring tests in `gitMain`, and the conflict test of E.
- Add a lint, `npm run lint:unused-results`, built on the TypeScript compiler API like the repo's other `scripts/lint-*.ts`. It fails on an expression statement whose type is `GitResult`, or the `Promise<boolean>` of `Deps.npm`, anywhere under `scripts/`. A deliberate discard is written `void deps.git(...)` with a comment saying why. Wire the lint into the build.
- Add typed readers in the procs module and use them everywhere output is now split by hand:
  - `statusEntries(cwd): { code: string; path: string }[]`, from `git status --porcelain=v1 -z`;
  - `changedFiles(cwd, range): string[]`, from `git diff --name-only -z`;
  - `remoteTip(root, ref): string | null`, which reads stdout only.

  The `git` dep's output stops merging stderr into stdout, or keeps the two apart.

**2. Tagged unions in place of overloaded values.**

- `planPhases` returns `kind: "units" | "conductor" | "folded"` in place of `units` plus `noWave?`. `runnable` and `nextPhase` switch on it.
- `retro` returns `{ kind: "ran"; exit: number } | { kind: "recorded"; exit: number | null } | { kind: "skipped" }`.
- The six control-flow errors (`Stop`, `Parked`, `Reload`, `NoPlansLeft`, `Halted`, `Held`) become one `SlotEnd` error carrying `kind`. `run()` and `singleExit()` switch on it.
- Every switch over these ends in an `assertNever`, added once to a shared lib, so a new kind fails `tsc`.

**3. One place for the story's lifecycle.**

- Add `stateProblems(status, state): string[]` to `scripts/lib/run-queue-state.ts`. It checks the invariants, among them:
  - `running` and `planned` have `phase` and `phases`;
  - `merging` has no drift hold;
  - `held.by` is never the story itself;
  - `stop` and `held` together only as a stop recorded while held.
- `QueueRun.save` runs it and throws on a problem. `npm test` runs it over every tracked state file.
- The merge's sub-step (B) and the landing's step (I) are recorded fields that resumption reads, not inferred from git.

**4. Checkouts and modes.**

- Brand the two kinds of root: `type MainCheckout = string & { readonly __checkout: "main" }`, and the same for `RunCheckout`. `writeStoryState`, `setStoryStatus`, `commitStory` and `gitMain` take a `MainCheckout`. `Deps.worktree` returns a `RunCheckout`.
- The cloud's deps (`scripts/lib/run-story-deps.ts`), where both are one folder, make both from the clone in one marked function.
- Replace `QueueRun.single: string | null` and its fourteen `=== null` checks with a `mode` object: `LocalMode | CloudMode`, each implementing at least `rebaseBeforePhase`, `finishMerging` (`merge` or `cloudFinish`), `push`, `mayWriteState(id)` and `readiness`. A new mode-dependent step then has to be decided in both modes.

**5. Checking JSON where it is read.** Twelve `JSON.parse(...) as X` casts in the runner's files read files other processes or agents write:

- state files (`readStoryState` in `scripts/lib/backlog.ts`);
- the runner lock and the merge lock (`runner-lock.ts`);
- cloud records (`run-story-record.ts`);
- agent result files (`PlannerResult`, `MergerResult` and the auditor's, written by a model).

Each file gets a zod schema in the module that owns the file. The exported type is `z.infer` of the schema, and every hand-written type it replaces (`StoryState`, `RunnerLock`, `CloudRecord`, `PlannerResult`, `MergerResult`) is deleted. Each read goes through `schema.safeParse`. A failure stops the story with the file's path and zod's issue paths, never a crash deep in the loop. Agent result schemas keep today's leniency: an unknown key is dropped, never refused, since a model writes the file. Writes go through the same schema, so the runner never writes a file it would refuse to read.

## Docs

- [queues.md](../../meta/procedures/queues.md): the merge resumes from its recorded step; the landing's lock and its resumable steps; the launch refuses an uncommitted story; the watcher's first-push deadline; the UI's settings write only the field that changed.
- [code-layout.md](../../meta/code-layout.md), or wherever the build's lints are listed: `lint:unused-results` and the deliberate-discard form.

## Definition of Done

- A test per bug A to O (and P if a gap is left) fails before its fix and passes after.
- `npm run typecheck` passes with the unions and brands in place. Every JSON file the runner reads goes through its zod schema, and no `as` cast remains on a parsed JSON file in the runner's files.
- `npm run lint:unused-results` passes and runs in the build. A planted discarded `deps.git("commit", ...)` makes it fail (shown in a probe, not committed).
- `npm test` passes, including `stateProblems` over the tracked state files.
- `npm run verify` passes.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/lib/run-story-*.ts`, `scripts/run-story.ts`, `scripts/lib/runner-*.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-queue.ts`, `scripts/fold-run-state.ts` (to share `mergeJsonl`), `package.json` and `package-lock.json` (zod), a new `scripts/lint-unused-results.ts`, and their tests.

**Open decisions:** none.
