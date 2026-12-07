# A held cloud launch

**Status:** READY, 2026-12-07, planned by the run queue. P1 (R1, S1, H1) done 2026-12-07: the record's held shape, `isHeld`, `cloudHeldBy` and the held `cloudLines` line, `slotBlockers` and `exceptCloudHolders`, and the hook's `--cancel` landed with the names below unchanged. P2 (L1, Q1, U2) done 2026-12-07: the launch's hold, `fireStory` and `--cancel`, `pick`'s exception for a held story's blockers, and the page's held view in the new `scripts/runner-ui/cloud-view.ts`. Open decisions settled as recommended (autonomous, 2026-12-07): the story's tests sit beside their peers (`scripts/run-story.test.ts`, `scripts/run-queue-parallel.test.ts`, the record's in `scripts/lib/run-story-record.test.ts`), and the page's pure cloud helpers live in `scripts/runner-ui/cloud-view.ts`, tested from `scripts/runner-ui.test.ts`. Next is P3, the last phase.
**Story:** `cloud-launch-hold.md` (all of it). Design authority *none*: runner tooling only.
**Related:** `scripts/lib/run-story-record.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-watch.ts`, `scripts/run-story.ts`, `scripts/run-queue.ts`, `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui/page.ts`, `scripts/hooks/deny-run-queue.mjs`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`.

## Implementation plan

The story's body is the design: `cloud-launch-hold.md#spec`, its docs list `cloud-launch-hold.md#docs` and its tests `cloud-launch-hold.md#tests`. One phase is left (P1 and P2 have landed): the watcher and the UI server build on the launch's `launchBlock` and `fireStory`. At the end of each phase, and if the user says to stop partway, the conductor consolidates this plan ([consolidate](../../meta/procedures/conducting.md#consolidate)).

**Names the units share.** These are fixed here, so that later units can rely on them without reading the earlier diff first:

- `CloudRecord` (`scripts/lib/run-story-record.ts`, landed in P1): `session`, `url` and `fired` become `string | null`, and a new optional field `held?: { by: string[]; why: string; since: string; ceiling: number | null }`. The new helper `isHeld(record)` is true when `held` is set and there is no `stop`. The new helper `cloudHeldBy(root): Map<string, string[]>` maps each record that has `held` to its `by`. P1 guarded the watcher's stop check as `record.fired !== null && stop.at < record.fired`, so a stop on an unfired record counts as current; `cloudLines` prints a held record as `cloud: <id> held for <by> (<why>) since <since>, <watcher>[, stop: …]`.
- `slotBlockers(backlog, candidate, underWay): { why: string; by: string[] } | null` (`scripts/lib/run-queue-slots.ts`, landed in P1; `by` has no repeats): `why` is exactly the string `slotBlock` returns today, and `by` is the ids of every under-way story that blocks for any of its reasons. `slotBlock` becomes `slotBlockers(…)?.why ?? null`. The other new helper, `exceptCloudHolders(underWay, cloudHeld, candidate)`, drops each under-way story whose held cloud record names `candidate` in its `by` (point 3's exception).
- `launchBlock(root, backlog, id, opts: { again?: boolean; ownHeld?: boolean }): LaunchBlock` (`scripts/lib/run-story-launch.ts`, landed in P2), where `LaunchBlock = { refuse: string } | { hold: { why: string; by: string[] } } | null`. With `ownHeld`, the story's own held record does not count as *already in the cloud*; the watcher passes it.
- `fireStory(root, id, ceiling, deps)` (same file, landed in P2): steps 2 to 4 of the launch. Its deps type is `FireDeps` (a `Pick` of `LaunchDeps`) and its result type `FireOutcome`. It pushes `main` when it is ahead, fires once with the ceiling, and writes the record's `session`, `url` and `fired`. It keeps `watcher`, drops `held`, `stop` and `seen`, and writes nothing on a failure. It returns `{ ok: true; url } | { ok: false; why; code }`, where `code` is 2 for a refused push or a missing key and 1 for a failed fire. Both the launch and the watcher call it.
- `cancel(root, id, deps: CancelDeps)` (same file, landed in P2; `CancelDeps` is `{ kill, log }`) backs `run-story <id> --cancel`, dispatched in `main()` of `scripts/run-story.ts`; it exits 2 with no record or a fired one, else ends the watcher's group, removes the record and exits 0. The launch now checks a refusal, then the `.env` key, then holds or fires; its widened under-way count includes the stories the runner would carry on even with no lock.
- In the runner UI's backlog view, `cloud` is `"running" | "stopped" | "held" | null`, where `held` means `isHeld`. The view also gains `cloudBlock: string | null`. The new POST action is `cancel`, with body `{ id }`. The page (P2) already codes against these: its copy of the types and its pure helpers (`cloudStep`, `liveStories`, `cloudRows`, `backlogWhere`, `cancelAction`, `cloudAction`, `holdTarget`, `launchNote`) are in `scripts/runner-ui/cloud-view.ts`. Its confirm wordings are *Cancel Y's held cloud run?*, *Hold Y and run it in the cloud once X merges?* (*…once the stories under way merge?* when `cloudBlock` names none, and *…run it again in the cloud…* for **Run again in cloud**), and a held story's backlog row reads `<status> (in cloud, held)`.
- The launch's hold line is `run-story: <id> held for <by joined ", "> (<why>); the watcher fires it once <by> lands`.

### Phases

- **P3, the watcher and the UI server.** Units: W1, U1. Tail: D1. W1 owns the watcher, plus `scripts/run-story.ts` and `scripts/run-story.test.ts` for the watcher's deps and tests. U1 owns `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts` and `scripts/runner-ui.test.ts`. Both need L1's `launchBlock` and `fireStory`, and they share no file. D1, the docs, runs after the merge and reads the merged code. This is the last phase. Checks, the Definition of Done and commits are under [Checks](#checks).

### Units

**W1 The watcher fires a held story.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) `cloud-launch-hold.md#spec` point 2, in `scripts/lib/run-story-watch.ts`. `WatchDeps` (lines 21-36) gains `fire`, `routine` and `heldPollMs`. Add `HELD_POLL_MS = 60 * 1000` beside `WATCH_POLL_MS` (line 18). In `watchStory` (lines 195-241), after it writes its pid and before the branch loop, check every `heldPollMs` while the record `isHeld`. Each check is local, with no fetch, and runs `launchBlock(root, loadBacklog(root), id, { ownHeld: true })`, which has three outcomes:
  - **`hold`:** the record stays held. When `by` or `why` changed, rewrite them and log the change.
  - **`refuse`:** write the reason into `stop`, log it and exit 3.
  - **null:** call `fireStory` with `held.ceiling`. A failure goes into `stop` and exits 3, and is never retried. On success, log the URL and go on into the 5-minute branch loop as today.
  If the record disappears during the held loop (a `--cancel`), exit 0. `landByHand` (lines 172-179) refuses a record whose `fired` is null with exit 2, *not fired yet*. In `scripts/run-story.ts`, `watchDeps` (near lines 57-71; L1 shifted the file's lines) passes `fireRoutine`, `routineEnv(REPO_ROOT)` and `HELD_POLL_MS`.
(2) Tests in `scripts/run-story.test.ts`, under `describe("run-story watcher")`, with `watchFakes()` (lines 251-307) extended by a fire and a routine. `pause` throws on its n-th call to end the loop, as now. Cover these cases:
  - The watcher stays held while X is under way, and rewrites `by` when it changes.
  - Once X is done, it fires: one push of a `main` that is ahead, one fire with the stored ceiling, the record filled and `held` gone, and then the branch loop.
  - When the story turns not ready, it writes `stop` and exits 3 without firing.
  - A failed fire writes `stop`, exits 3 and is not retried.
  - It exits 0 once a cancel has removed the record.
  - `--land` refuses a held record.
**May edit:** `scripts/lib/run-story-watch.ts`, `scripts/run-story.ts`, `scripts/run-story.test.ts`.

**U1 The UI server: held view, `cloudBlock` and `cancel`.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) `cloud-launch-hold.md#spec` point 6, server side.
  - **The backlog view.** In `scripts/lib/run-queue-status.ts`, `BacklogStoryView` (lines 76-95) gains `"held"` in `cloud` and gains `cloudBlock: string | null`. `storyView` (lines 113-130) sets `cloud: "held"` when `isHeld(record)`, and `"stopped"` for a record with a stop, held or not. For a cloud-safe story with no record, it sets `cloudBlock` to `launchBlock(root, backlog, id, {})`'s `hold.why`, and to null otherwise.
  - **The `cancel` action.** In `scripts/runner-ui.ts`, add `cancel` to `ACTIONS` (line 42), with an async branch beside `cloud` (lines 173-179, dispatched at line 267) and an injected `cloudCancel` dep. The dep's default runs `tsx scripts/run-story.ts <id> --cancel`, as `runCloudLaunch` (around lines 54-65) does for a launch. A bad id answers 400 and a refusal 409.
  - **The status poll.** `status` (lines 181-187) already restarts a dead watcher for any record with no stop. Keep that for held records, and say so in its comment.
  - **The header.** Update the route list in the header comment.
(2) Tests in `scripts/runner-ui.test.ts`, under `describe("runner-ui server")`, with `setUp()` (lines 25-49) given a `cloudCancel` stub. Cover the `cancel` action (ok, refused, bad id or Origin), the backlog's `cloud: "held"` for a held record and `"stopped"` for a held one with a stop, a `cloudBlock` of `same epic as …` beside a sibling in the cloud, and the dead-watcher restart for a held record.
**May edit:** `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/run-queue-status.test.ts` (its whole-view `deepEqual` gains `cloudBlock`).

**D1 The procedure pages.**
Agent `worker`, `model: opus`, effort `high`; no procedure (wording per `docs/meta/doc-style.md`). Read the merged code's header comments and `git diff <first commit of this plan>^ -- scripts/` stat first, then only the functions the docs name.
(1) `docs/meta/procedures/queues.md`, *A story in the cloud* (lines 32-71), per `cloud-launch-hold.md#docs`. Launch step 1 now holds instead of refusing on a slot check. Add a paragraph, *A held launch*, after the launch's steps. It covers the record, the watcher's minute check and its three outcomes, the epic's place and its exception, `--cancel` (denied to sessions like `--cloud`), and the widened under-way count with its effect on a plain launch. Bring *The watcher and the landing* and *Status, landing by hand, and again* in line, including the `held for …` status line and the `--land` and `--again` refusals. In *The runner UI* section (find it with `npm run -s outline`), cover the held card, its Cancel button and the two confirm wordings.
(2) `docs/meta/procedures/backlog.md`, *Ready and next* (lines 94-136). Say that a held story has a cloud record too, so `next` passes it over with `in cloud`.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`.

### Rule digest

> - Read `AGENTS.md` first; it routes. This plan changes no grammar, data or engine output: runner tooling only. The design is `cloud-launch-hold.md#spec`; the names under *Names the units share* in the plan are fixed, so use them as written.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Source files: about 800 lines soft, a 1500-line ceiling that warns. A test file registers `beforeEach` / `afterEach` inside a `describe`, never at its top level. Tests stub git, the fire, the clock, `kill` and `spawn` through the injected deps, as the existing tests do; never fire a real routine, push or kill a real process.
> - Two kinds of `held`: the state file's (a story waiting on footprints) and the cloud record's (a launch waiting on the slot checks). Code that reads both says which one it means.
> - Scripted edits go in a file under `tmp/scratch/`, never inline. No prettier: match the surrounding formatting by hand.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the unit, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Reserved (the conductor's): `AGENTS.md`, every file under `.claude/`, this plan, the story `cloud-launch-hold.md` and its state file, and every file on another wave unit's list.
> - Stop and report, without working around, when a premise here no longer holds (a line number or function named here has moved past finding, or a test that passes today would have to change its expected output beyond what an item says).
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.
> - Do not commit. Report in these fields, about 150 words: **done**, **files touched** (count), **verify** line, **tests** line, **names** (any shared name you could not keep as the plan fixes it, and what you used instead), **edited beyond the brief**, **skips** with reasons, **left**, **read**, **inefficient**.

### Checks

- **Each unit:** `npm run verify -- --changed` and `npm test -- FILE` for each test file it changed, before its commit in its worktree.
- **P3:** after the merge and the tail:
  1. `npm test -- scripts/run-story.test.ts scripts/runner-ui.test.ts`.
  2. One full `npm run verify` against the phase's baseline.
  3. The Definition of Done: `npm run verify -- --since origin/main` passes.
  4. Write a held record by hand for one open, cloud-safe story other than this one: `tmp/state/queues/cloud/<id>.json` holding `{"session":null,"url":null,"fired":null,"watcher":null,"held":{"by":["x"],"why":"same epic as x","since":"2026-12-07T00:00:00Z","ceiling":null}}`. Run `npm run -s backlog -- next --explain` and grep for the id: it shows `in cloud`. Then delete the file.
  5. Read D1's diff against the merged code, so that both procedure pages are in line with the code.
- **Commits:** one per unit, each message starting `cloud-launch-hold <ID>:` then one for each consolidation of this plan, each ending with the co-author line.
