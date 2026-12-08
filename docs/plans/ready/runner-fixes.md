# The runner's small faults: locks, loop and merge, cloud watcher, runner UI, stage leftovers

**Status:** READY, 2026-12-08, planned by the run queue. P1 done 2026-12-08 (A1, A2, A3, B2, C1, D1, R1; full test suite and `tsc` green; `verify`'s build dies at a missing `vue-tsc` in the shared `node_modules`, before and after the phase alike, so the suite ran as `npm test`). Next: P2.

**Epic:** `follow-ups.md`, story `runner-fixes.md` (all five parts: 1. runner-locks; 2. run-queue-loop-fixes; 3. run-story-watcher-tidy; 4. runner-ui-tidy; 5. stage-leftovers)

**Related:** [queues.md](../../meta/procedures/queues.md), [code layout](../../meta/code-layout.md), `scripts/lib/runner-lock.ts`, `scripts/lib/run-story-record.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-status.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-launch.ts`, `scripts/run-story.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/backlog.ts`, `scripts/lib/story-stage.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

The story's body is the design: the items it quotes, *The change* of each part and each part's **Definition of Done**. The story file sits under `docs/backlog/stories/`, outside the cite path of an **Epic:** plan, so the units below state what they need from it, with the line numbers checked against the tree on 2026-12-08. Many of the story's own line numbers have moved since it was written; where a unit and the story differ, the unit's numbers are the checked ones.

The story lists its five parts in an order, but no part reads another's output: the order matters only where two parts edit one file. So the units are cut by file, not by part, and the two phases exist because some files are edited by two parts. `scripts/run-queue.ts` is edited by part 1/2 (`--status`, unit A2) and by parts 2 and 4 (B1). `scripts/lib/run-queue-phases.ts` is edited by part 2's park fix (B1) and its merge fixes (B2). `scripts/runner-ui/cloud-view.ts`, `stage-view.ts` and `scripts/runner-ui.test.ts` are edited by part 1 (A3) and part 5 (E2). `scripts/lib/runner-lock.ts` is edited by part 1 (A1) and part 4 (B1). `scripts/lib/runner-launch.ts` is edited by part 4 twice (D1, B1). Part 1 runs whole in phase 1, as the story asks it to run first.

The bug letters (part 4, step 5) go to the unit that already owns each test file, from the map in [bug tests](#bug-tests), so no file is opened twice. `scripts/lib/backlog.test.ts` is E1's in phase 2, so the grep proof that every letter has a test runs after phase 2.

`npm run brief` warns `split` on B1, of three items. They all edit `run-queue.ts`, so a split would put two units of one wave on that file; each item is a few lines and its test.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Phases

- **P2 the park, the passed-over lines, one child constant, and the stage leftovers.** Units: B1, E1, E2.
  - Ownership: B1 holds `run-queue.ts`, `run-queue-phases.ts`, `runner-lock.ts`, `runner-launch.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `run-queue-rebase.test.ts`; E1 holds `backlog.ts`, `scripts/lib/backlog.test.ts`, `story-stage.ts` and its test; E2 holds `cloud-view.ts`, `stage-view.ts`, `page.ts` and `scripts/runner-ui.test.ts`. They share no file, and none reads another's output.
  - Builds on P1: `runner-lock.ts` now exports `processStartMs` and `alive(pid, since?, startOf?)`, and `withMergeLock` takes an optional `onTakeover`. `runner-launch.ts`'s `launchRunner` options take an optional `lockDrift` and its success message may end with an `npm ci` note. In `run-queue-phases.ts`, `closeEpic` takes the git runner and `storiesLimitNote` words a `0` that is not `countedOut` as *a stop on request*. `scripts/run-queue.test.ts` is 1591 lines, over the 1500-line ceiling (a follow-up holds the split); keep B1's additions short. In the runner UI, `CloudState` and `BacklogStoryView.cloud` take `"unusable"`, the view carries `cloudError`, `backlogWhere` checks `"unusable"` first, and `page.ts`'s `RunnerStatus` has `lockError`. Line numbers in P2's units may have moved; find each site by name.

### Bug tests

The bugs A to Q of `runner-hardening.md` (`git show main:docs/backlog/done/runner-hardening.md`) and their tests, found by the fix commits on 2026-12-08: `file:line` of each `it(`, then the letter. A test that covers two bugs carries one letter, the one given here. Every letter has at least one test. P1 prefixed every file's tests but E1's. The lint tests in `scripts/lint-unused-results.test.ts` came with part 2 of that epic, not with a bug, and get no letter. `scripts/run-queue.test.ts` holds no bug test (the fix commits only changed assertions there).

- E1: `scripts/lib/backlog.test.ts` 244 Q.

Each rename prefixes the test's name string with `bug <letter>: ` and changes nothing else; a line number that has moved is found by the test's name. Check that each named `it(` is the one the letter's paragraph describes; one that is not is listed in the report, not renamed.

### Units

Every brief's **Reserved** list holds the files the other units of the wave may edit, and the conductor's files: `AGENTS.md`, everything under `.claude/`, `package-lock.json`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**B1 The park survives a resume's rebase; no busy story passed over; one RUN_QUEUE_CHILD** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) On `--resume`, `carryDecision` (`scripts/run-queue.ts` lines 913-931; its call of `rebaseOntoMain` at line 917, only when `this.mode.rebasesOnResume`; called from `advance` at line 838 when `unblocked`, line 790) rebases the run branch; each of `rebaseOntoMain`'s stops (`scripts/lib/run-queue-phases.ts` lines 539-571; `tr.stop` at 544, 549, 558, 564, 566, 568) is a plain stop, so the park is lost and the next `--resume` reruns the phase with `--rest` without the user's decision on the branch. `QueueRun.stop(id, reason, parked = false)` (`run-queue.ts` line 1163) already takes the park as its third argument (passed `true` by `scripts/lib/run-queue-planning.ts` lines 115 and 330); line 1171 forces `parked = false` when a run state is left uncommitted, so check that this case cannot meet it, or report it. Give `rebaseOntoMain` an optional `{ parked?: boolean }` that each of its stops passes on, and have `carryDecision` pass `parked: true`, with its reason as now; the other callers (lines 466 and 603) are unchanged. The story then stays parked, and the next `--resume` takes it back through `pickNext`'s settled-park branch (line 882) and rebases again before the Status note and the `--rest` rerun. Test in `scripts/run-queue.test.ts` (the parked-resume cases at lines 736-775): a parked story whose resume rebase stops is parked after it, and a second `--resume` with the rebase passing runs the rebase, the note and the phase with `--rest`. A case in `scripts/lib/run-queue-rebase.test.ts` that the option reaches `stop` is welcome. Reproduction: a parked story, `--resume`, the rebase refused → the story's `stop.parked` is `false`.
(2) While a slot is busy, `pickNext` (lines 860-894; `inSlot` at 862, `held` at 880-881, the log of `passedOverLines` at 886; `passedOverLines` at line 261) logs the busy story itself as passed over. Drop from what it logs each passed-over story whose id is in `inSlot`, and an epic whose only passed-over stories are such; `noneReady`'s explanation is unchanged. Test in `scripts/run-queue-parallel.test.ts` (passed-over cases at lines 223-263 and 697): with one slot busy, the log holds no `passed over` line naming the busy story. Reproduction: two slots, one busy with story `one` → the runner log has `one (p1): passed over`.
(3) `QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD"` is defined twice: `scripts/run-queue.ts` line 1322 (used at 1383 and 1411) and `scripts/lib/runner-launch.ts` line 13 (used at 33). Export it from `scripts/lib/runner-lock.ts` beside `QUEUE_RELOAD_ENV` (line 52, with a doc line) and import it in both in place of their copies. `run-queue.ts` is 1491 lines against the 1500-line ceiling (a warning, [code layout](../../meta/code-layout.md)): keep its net growth to a few lines. Run `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-rebase.test.ts scripts/lib/runner-launch.test.ts scripts/lib/runner-lock.test.ts`; `command grep -rn '"RUN_QUEUE_CHILD"' scripts --include='*.ts'` finds the one definition in `runner-lock.ts`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-launch.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-rebase.test.ts`.

**E1 No merging alias; a bare-number phase written P<n>** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) `storyFront` (`scripts/lib/backlog.ts` from line 206) reads a status `merging` as `finishing` (comment lines 210-211, the alias at 212). No story file says `"status": "merging"` now. Delete the alias and its comment, and the test that pins it (`scripts/lib/backlog.test.ts` line 537, *reads a story file that says `merging`, the old name, as finishing, and passes it*, in `describe("backlog: validate")` at line 506). Then prefix the one bug test of that file per [bug tests](#bug-tests). `command grep -n merging scripts/lib/backlog.ts scripts/lib/backlog.test.ts` finds nothing.
(2) `storyStage` (`scripts/lib/story-stage.ts`, 88 lines) writes a running story's phase as stored (line 82) and in `goes on at` (line 62, `at` at 61), so a phase stored as `"2"` reads `2`. Write a phase that is all digits as `P<n>` in both places, through one small helper. Add a `"2"` row to the table of `scripts/lib/story-stage.test.ts` (`describe("storyStage")` at line 11, its `it` at 56) for the running word, and a case for `goes on at`. Run `npm test -- scripts/lib/backlog.test.ts scripts/lib/story-stage.test.ts`.
**May edit:** `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`.

**E2 A slot story's stop and hold in the backlog status cell** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) The runner UI's backlog status cell for a local story under way ignores its slot's stop and hold: `LiveSource` (`scripts/runner-ui/cloud-view.ts` lines 36-40; its `stories` element at 38 has `{id, status, step, phase, rest}`) and `LiveStory` (line 126, `{id, status, step, phase, rest, cloud}`) carry neither, `liveStories` (lines 133-140) builds the local entries without them (line 135), and `liveStage` (`scripts/runner-ui/stage-view.ts` lines 89-91) calls `storyStage` with `stop: null, held: null`, while the slot cards (stage-view.ts line 56) pass `slot.stop` and `slot.held`. Add `stop` and `held` to `LiveStory` (and to `LiveSource`'s element if that is where the slot's are read; `page.ts`'s `RunnerSlot`, lines 35-44, carries `stop` and `held`), fill them in `liveStories` for a local slot (`null` for a cloud entry, which has its own), and pass them in `liveStage`, so a stopped or held slot story reads in the backlog as its card does. Reproduction: a slot story stopped at P2 → its card reads `stopped at P2`, its backlog cell `P2`. Test in `scripts/runner-ui.test.ts` (describe `"runner-ui page"`): `liveStories` and `statusCell` for a stopped and for a held slot story give the card's words. Run `npm test -- scripts/runner-ui.test.ts`.
**May edit:** `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`.

### Rule digest

> - The design is the story's, `runner-fixes.md` (a story file under `docs/backlog/stories/`): its quoted items, *The change* of each part and each part's **Definition of Done**. This plan's items restate what each unit needs; where they differ from the story, the plan's line numbers are the checked ones (a moved line is not a changed premise: find the text).
> - These are fixes to the runner's own machinery: change only what the item names, keep every existing log line and message as it is unless the item rewords it, and keep each existing test's assertions unchanged unless the item says otherwise.
> - A unit that needs to change a file beyond its **May edit** list stops and reports. Files under `.claude/`, `AGENTS.md` and `package-lock.json` are the conductor's.
> - A test file registers `beforeEach` / `afterEach` and any `mock` inside a `describe`, never at its top level ([test hooks](../../meta/code-layout.md#test-hooks)); a test file holds one top-level `describe`, so add new cases inside the existing ones.
> - Never run `npm install`, `npm ci` or anything that writes `node_modules`: a unit worktree's `node_modules` is a link to the conductor's.
> - Never run `git stash`: the stash stack is shared by every checkout and worktree. To set changes aside, copy the files under `tmp/scratch/` and copy them back.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your items name. Grep with `-l` or `-c` first; plain `grep` in this shell is ugrep, so use `command grep` for `--include`.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`). Match the surrounding code's formatting by hand; never run prettier.
> - Check with `npm test -- FILE…` for each test file your item names and each you changed, then `npm run verify -- --changed`; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A new or edited test file is recorded with `npm run test-doc-reads -- --write FILE…` only when its check says it has no current record.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports, fields, options and messages added or changed, with their signatures), **renamed** (bug tests renamed, count, and any listed one not renamed, with why), **proofs** (the outputs your items ask you to report), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `package-lock.json`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **Each phase, before the wave:** `npm run verify -- --baseline` (`--reuse` when only `docs/backlog/`, `docs/plans/` and `tmp/` changed since the last full verify), then, once its `BASELINE` line has printed, `npm run unit-worktree -- add` with the phase's units.
- **Each unit:** the `npm test -- …` its items name, then `npm run verify -- --changed`.
- **After P2's merge,** on the merged tree, report each in a line:
  - `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/runner-status.test.ts scripts/lib/backlog.test.ts scripts/lib/story-stage.test.ts scripts/lib/runner-launch.test.ts scripts/runner-ui.test.ts` passes with the new cases (part 2's, part 4's and part 5's proofs).
  - `command grep -rn '"RUN_QUEUE_CHILD"' scripts --include='*.ts'` finds the one definition in `scripts/lib/runner-lock.ts`; `command grep -n merging scripts/lib/backlog.ts scripts/lib/backlog.test.ts` finds nothing; `command grep -rhoE "bug [A-Q]:" scripts --include='*.test.ts' | sort -u` lists all seventeen letters A to Q.
  - Then the one full `npm run verify` against the phase's baseline, with no `npm test` before it. It passes against the story's baseline, so it is the final check; no style tail, recall check or checkpoint work, since nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit, after its merge: `runner-fixes <ID>: <what it did>` (for instance `runner-fixes A1: locks count EPERM as alive, read a reused pid as dead, guard the merge lock's takeover`). Then the consolidated plan at each phase's end. Expected: 3 in P2, plus its plan commit (P1's 7 and its plan commit are in).
