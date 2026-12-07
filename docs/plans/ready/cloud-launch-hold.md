# A held cloud launch

**Status:** READY, 2026-12-07, planned by the run queue.
**Story:** `cloud-launch-hold.md` (all of it). Design authority *none*: runner tooling only.
**Related:** `scripts/lib/run-story-record.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-watch.ts`, `scripts/run-story.ts`, `scripts/run-queue.ts`, `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui/page.ts`, `scripts/hooks/deny-run-queue.mjs`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`.

## Implementation plan

The story's body is the design: `cloud-launch-hold.md#spec`, its docs list `cloud-launch-hold.md#docs` and its tests `cloud-launch-hold.md#tests`. Three phases, because the launch and the runner need the record's new shape and the slot helper first, and the watcher and the UI server need the launch's new `launchBlock` and `fireStory`. At the end of each phase, and if the user says to stop partway, the conductor consolidates this plan ([consolidate](../../meta/procedures/conducting.md#consolidate)).

**Names the units share.** These are fixed here, so that later units can rely on them without reading the earlier diff first:

- `CloudRecord` (`scripts/lib/run-story-record.ts`): `session`, `url` and `fired` become `string | null`, and a new optional field `held?: { by: string[]; why: string; since: string; ceiling: number | null }`. The new helper `isHeld(record)` is true when `held` is set and there is no `stop`. The new helper `cloudHeldBy(root): Map<string, string[]>` maps each record that has `held` to its `by`.
- `slotBlockers(backlog, candidate, underWay): { why: string; by: string[] } | null` (`scripts/lib/run-queue-slots.ts`): `why` is exactly the string `slotBlock` returns today, and `by` is the ids of every under-way story that blocks for any of its reasons. `slotBlock` becomes `slotBlockers(…)?.why ?? null`. The other new helper, `exceptCloudHolders(underWay, cloudHeld, candidate)`, drops each under-way story whose held cloud record names `candidate` in its `by` (point 3's exception).
- `launchBlock(root, backlog, id, opts: { again?: boolean; ownHeld?: boolean }): LaunchBlock` (`scripts/lib/run-story-launch.ts`), where `LaunchBlock = { refuse: string } | { hold: { why: string; by: string[] } } | null`. With `ownHeld`, the story's own held record does not count as *already in the cloud*; the watcher passes it.
- `fireStory(root, id, ceiling, deps)` (same file): steps 2 to 4 of the launch. It pushes `main` when it is ahead, fires once with the ceiling, and writes the record's `session`, `url` and `fired`. It keeps `watcher`, drops `held` and `stop`, and writes nothing on a failure. It returns `{ ok: true; url } | { ok: false; why; code }`, where `code` is 2 for a refused push or a missing key and 1 for a failed fire. Both the launch and the watcher call it.
- In the runner UI's backlog view, `cloud` is `"running" | "stopped" | "held" | null`, where `held` means `isHeld`. The view also gains `cloudBlock: string | null`. The new POST action is `cancel`, with body `{ id }`.
- The launch's hold line is `run-story: <id> held for <by joined ", "> (<why>); the watcher fires it once <by> lands`.

### Phases

- **P1, the record and the slot helper.** Units: R1, S1, H1 (*conductor*). R1 owns the record module and its test, plus the one type guard in `scripts/lib/run-story-watch.ts` that the nullable `fired` forces. S1 owns the slots module and its test. H1 owns the hook and its test. They share no file, and none reads another's output. Checks and commits are under [Checks](#checks).
- **P2, the launch, the runner and the page.** Units: L1, Q1, U2. L1 owns the launch, `scripts/run-story.ts` and `scripts/run-story.test.ts`. Q1 owns `scripts/run-queue.ts` and the parallel runner test. U2 owns the page, a new DOM-free page module and `scripts/runner-ui.test.ts`. All three use P1's names, and none uses another's: the page codes against the view and action names fixed above, not against the server code. Checks and commits are under [Checks](#checks).
- **P3, the watcher and the UI server.** Units: W1, U1. Tail: D1. W1 owns the watcher, plus `scripts/run-story.ts` and `scripts/run-story.test.ts` for the watcher's deps and tests. U1 owns `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts` and `scripts/runner-ui.test.ts`. Both need L1's `launchBlock` and `fireStory`, and they share no file. D1, the docs, runs after the merge and reads the merged code. This is the last phase. Checks, the Definition of Done and commits are under [Checks](#checks).

### Units

**R1 The held record.**
Agent `worker`, `model: opus`, effort `high`; no procedure (the code layout limits are in the digest).
(1) In `scripts/lib/run-story-record.ts`, change `CloudRecord` (lines 17-24) to the shape under *Names the units share* in this plan's implementation section: `session`, `url` and `fired` become `string | null`, and it gains the optional `held` field as `cloud-launch-hold.md#spec` point 1 gives it. Let `isRecord` (line 56) accept null for those three fields and check `held`'s shape when it is present. Add `isHeld(record)` and `cloudHeldBy(root)`, each with a doc comment saying that this `held` is the cloud record's, not the state file's (point 7). In `cloudLines` (lines 98-107), print a held record as `cloud: <id> held for <by joined ", "> (<why>) since <since>, <watcher>`, with no URL and no branch part, and with `, stop: …` after it when it has a stop. `runner-status.ts` prints through `cloudLines`, so the runner's `--status` follows. The new `null`s break the type check in one place: `stop.at < record.fired` in `scripts/lib/run-story-watch.ts` (line 233). Guard it there as `record.fired !== null && …`, and change nothing else in that file. Then run `npx --no-install tsc --noEmit -p .` and fix any other place the `null`s reach with a guard only.
(2) Tests. In `scripts/lib/run-story-record.test.ts`, check that a held record (`session`, `url` and `fired` null) parses, that `inCloud` reads it as `in cloud`, and that `isHeld` and `cloudHeldBy` hold. Beside the `cloudLines` test (from line 96), check the held line with and without a stop. In `scripts/lib/backlog.test.ts`, beside the `in cloud` case (around line 399), check that `next --explain` shows a story with a held record as `in cloud`.
**May edit:** `scripts/lib/run-story-record.ts`, `scripts/lib/run-story-record.test.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/backlog.test.ts`.

**S1 Who blocks, and the held record's exception.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) In `scripts/lib/run-queue-slots.ts`, under the *Slots* banner (`slotBlock` is at lines 170-186), add `slotBlockers` as *Names the units share* in this plan's implementation section gives it. Its `why` is the first reason in today's order, and its `by` lists every blocking id in under-way order: each same-epic story; each `after` path either way; the refill under way; and for a candidate that is itself a refill, every story under way. Redefine `slotBlock` through it so that every string it returns stays byte-identical. Add `exceptCloudHolders(underWay, cloudHeld: ReadonlyMap<string, readonly string[]>, candidate)`, which returns `underWay` without each story whose entry in `cloudHeld` names `candidate.id`. Its doc comment cites `cloud-launch-hold.md#spec` point 3 in words: without the exception, a parked blocker resumed through `pick`'s `back` path would wait forever on the held record. S1 takes the map as a parameter and reads no record, so it needs nothing from R1.
(2) Tests in `scripts/lib/run-queue-slots.test.ts`, beside the `slotBlock` cases (around lines 155-177), using its `checkout` and `block` helpers. Cover `slotBlockers` for a same-epic pair (`by` lists both siblings under way), an `after` path, and both refill reasons. Every existing `slotBlock` case keeps its expected string. Cover `exceptCloudHolders` dropping a holder for the story its `by` names and keeping it for any other story.
**May edit:** `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-slots.test.ts`.

**H1 The hook names `--cancel`** (*conductor*).
Agent `conductor`, `model: opus`, effort `high`; no procedure. One page, `scripts/hooks/deny-run-queue.mjs`: the header comment (lines 13-16), `runsStory`'s doc (lines 158-159) and `STORY_REASON` (line 214).
(1) `runsStory` (line 161) already denies every `run-story` call except `--status` and `--in-cloud` inside a cloud session, so `--cancel` is denied with no change to the code. Add `--cancel` to the three lists of denied modes above. In `scripts/hooks/deny-run-queue.test.ts`, add `npm run run-story -- a --cancel` to the denied commands (lines 118-121).
**May edit:** `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/deny-run-queue.test.ts`.

**L1 The launch holds, and `--cancel`.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) The hold and the widened count, in `scripts/lib/run-story-launch.ts` (`cloud-launch-hold.md#spec` points 1, 4 and 5).
  - Widen `underWay` (lines 76-82). It counts the lock's stories while the runner runs, then each story `underWay` in `scripts/lib/backlog-queue.ts` (line 29) would carry on: open, past `todo` or stopped, and not parked, with `readStoryState` (`scripts/lib/backlog.ts` line 284) as `stateOf`. Then it counts every cloud record, held ones included. Pass the result through `exceptCloudHolders` with `cloudHeldBy(root)` and the candidate, and leave out the candidate itself.
  - Change `launchBlock` (lines 89-100) to the signature under *Names the units share* in this plan's implementation section. Every reason before the slot check becomes `{ refuse }` with today's string. The slot check becomes `{ hold }` from `slotBlockers`. With `again`, a record that `isHeld` refuses with `<id> is still held`, while a held record with a stop launches afresh. With `ownHeld`, the story's own held record is not *already in the cloud*.
  - Pull steps 2 to 4 out of `launch` (lines 153-186) into `fireStory`. `launch` then runs in this order:
    - a refusal exits 2, as today;
    - a missing `.env` key exits 2, checked before a hold too;
    - on a hold, it writes the held record (`session`, `url` and `fired` null, `held` with `since: now` and the ceiling, keeping the watcher of an old record), starts a watcher unless the record's is alive, prints the hold line and exits 0, pushing and firing nothing;
    - otherwise it calls `fireStory` and goes on as today.
  - Update the header comment and `STORY_USAGE`.
  - `--cancel`. Add the mode `cancel` (`<id> --cancel`) to `MODE_FLAGS`, `StoryArgs`, `parseStoryArgs` and `STORY_USAGE`, and add `cancel(root, id, deps)` to the same file, with an injected `kill(pid, signal)`. It refuses with exit 2 when there is no record, and when the record has fired (`fired` not null, *a session is running*). Otherwise it ends the watcher's process group (`kill(-pid, "SIGTERM")` when the watcher is alive), removes the record, logs the cancel and exits 0. Dispatch it in `main()` of `scripts/run-story.ts` (lines 126-160).
(2) Tests in `scripts/run-story.test.ts`, under `describe("run-story launch")`, with its `fakes()` (lines 38-69). The existing case at line 113, a slot refusal, becomes a hold. Add cases for each of these:
  - A launch blocked only by the same epic writes a held record, fires nothing, pushes nothing, starts a watcher and exits 0.
  - Every other block still exits 2, and so does a missing key beside a hold.
  - With the runner stopped and a sibling past `todo`, a launch holds; with the sibling parked, it fires.
  - `--cancel` deletes an unfired record and calls `kill` on the watcher's group, and refuses a fired one.
  - `--again` refuses a held record with no stop. A held record with a stop launches afresh.
  - The case at line 194 keeps its four-field record.
  - `parseStoryArgs` takes `--cancel`.
**May edit:** `scripts/lib/run-story-launch.ts`, `scripts/run-story.ts`, `scripts/run-story.test.ts`.

**Q1 The runner keeps a held story's place.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) `cloud-launch-hold.md#spec` point 3. In `pick` (`scripts/run-queue.ts`, lines 602-632), every cloud record already counts as under way (`inCloudNow`, line 613), and `inCloud` already keeps a held story from being taken up. Add the exception: build `cloudHeldBy(this.deps.root)` once, and have the `held` closure (line 623) call `slotBlock(backlog, s, exceptCloudHolders(underWay, cloudHeld, s))`. In `noneReady` (lines 674-694), do the same in `beside` (line 686). Leave the carry path (lines 619-621) as it is, since it calls no `slotBlock`. Update the two methods' doc comments.
(2) Tests in `scripts/run-queue-parallel.test.ts`, beside the cloud cases (around lines 640-680), using its `toCloud` helper (lines 107-109) with a held variant: `session`, `url` and `fired` null, plus `held`. These are the story's `pick` tests, kept beside the other cloud cases of `pick` (see [Open decisions](#open-decisions)). Cover these cases:
  - `pick` never takes up a held story.
  - It starts no other story of the held story's epic.
  - With `--resume`, it resumes a parked blocker named in the record's `by`.
  - It carries on an unparked blocker named in `by`.
  - `noneReady` ends with 0 when only a held story and the stories it holds back are open.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue-parallel.test.ts`.

**U2 The page shows a held run.**
Agent `worker`, `model: opus`, effort `high`; no procedure (the page's header, lines 1-10, gives its rules).
(1) `cloud-launch-hold.md#spec` point 6, in `scripts/runner-ui/page.ts`, against the server's names fixed under *Names the units share* in this plan's implementation section. The server side lands in P3.
  - **Types.** In the page's own copy of the types (`CloudView` from line 31, the backlog view at lines 59-74), make `session`, `url` and `fired` nullable, add `held`, add `"held"` to `cloud`, and add `cloudBlock`.
  - **A new module.** Move the page's pure cloud helpers into a new module with no DOM, `scripts/runner-ui/cloud-view.ts`, imported by the page: `cloudStep` (lines 260-272), `liveStories` (lines 381-387) with its `LiveStory` type (line 375), and new helpers for the card's rows, the backlog row's *where* text and the confirm wording.
  - **The card and the row.** `cloudStep` gives `["held", "warn"]` for a held record with no stop. `liveStories` leaves out held records, so the backlog row does not read **running** and `epicSummary` (lines 489-501) does not count the story as running. The cloud card (`cloudCard`, lines 279-296) shows `held for: X (<why>)` and `since` rows, and no session row when `url` is null. Its head holds a **Cancel** button that posts `cancel` with `{ id }`, confirmed as *Cancel Y's held cloud run?*. The backlog row (line 554) reads `in cloud, held`.
  - **`cloudButton`** (lines 651-675) returns that **Cancel** button for a story whose `cloud` is `"held"`. For a story with a `cloudBlock`, **Run in cloud** confirms as *Hold Y and run it in the cloud once X merges?*, where X is the story id `cloudBlock` names, or *the stories under way* when it names none. When the launch's answer has no URL, the page shows `held for …` from its message where it now shows the session link, and copes with that.
  - **Banners.** The page's banners stay in its `// ---- Title ----` style.
(2) Tests in `scripts/runner-ui.test.ts`, in a new `describe("runner-ui page")` that imports `scripts/runner-ui/cloud-view.ts`. Cover the held badge, the held card's rows and its Cancel action, the backlog row's `in cloud, held`, `liveStories` leaving out a held record (and, as now, a stopped one), and both confirm wordings.
**May edit:** `scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui.test.ts`.

**W1 The watcher fires a held story.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) `cloud-launch-hold.md#spec` point 2, in `scripts/lib/run-story-watch.ts`. `WatchDeps` (lines 21-36) gains `fire`, `routine` and `heldPollMs`. Add `HELD_POLL_MS = 60 * 1000` beside `WATCH_POLL_MS` (line 18). In `watchStory` (lines 195-241), after it writes its pid and before the branch loop, check every `heldPollMs` while the record `isHeld`. Each check is local, with no fetch, and runs `launchBlock(root, loadBacklog(root), id, { ownHeld: true })`, which has three outcomes:
  - **`hold`:** the record stays held. When `by` or `why` changed, rewrite them and log the change.
  - **`refuse`:** write the reason into `stop`, log it and exit 3.
  - **null:** call `fireStory` with `held.ceiling`. A failure goes into `stop` and exits 3, and is never retried. On success, log the URL and go on into the 5-minute branch loop as today.
  If the record disappears during the held loop (a `--cancel`), exit 0. `landByHand` (lines 172-179) refuses a record whose `fired` is null with exit 2, *not fired yet*. In `scripts/run-story.ts`, `watchDeps` (lines 57-71) passes `fireRoutine`, `routineEnv(REPO_ROOT)` and `HELD_POLL_MS`.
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
**May edit:** `scripts/runner-ui.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui.test.ts`.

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
- **P1:** after the merge, `npm test -- scripts/lib/run-story-record.test.ts scripts/lib/run-queue-slots.test.ts scripts/hooks/deny-run-queue.test.ts scripts/lib/backlog.test.ts`, then one full `npm run verify` against the phase's baseline.
- **P2:** after the merge, `npm test -- scripts/run-story.test.ts scripts/run-queue-parallel.test.ts scripts/runner-ui.test.ts`, then one full `npm run verify` against the phase's baseline.
- **P3:** after the merge and the tail:
  1. `npm test -- scripts/run-story.test.ts scripts/runner-ui.test.ts`.
  2. One full `npm run verify` against the phase's baseline.
  3. The Definition of Done: `npm run verify -- --since origin/main` passes.
  4. Write a held record by hand for one open, cloud-safe story other than this one: `tmp/state/queues/cloud/<id>.json` holding `{"session":null,"url":null,"fired":null,"watcher":null,"held":{"by":["x"],"why":"same epic as x","since":"2026-12-07T00:00:00Z","ceiling":null}}`. Run `npm run -s backlog -- next --explain` and grep for the id: it shows `in cloud`. Then delete the file.
  5. Read D1's diff against the merged code, so that both procedure pages are in line with the code.
- **Commits:** one per unit, each message starting `cloud-launch-hold <ID>:` (`cloud-launch-hold H1:` for the conductor's own unit), then one for each consolidation of this plan, each ending with the co-author line.

## Open decisions

1. **Where the story's tests go** (autonomous). The story names `scripts/run-queue-cloud.test.ts` and `scripts/lib/run-story-record.test.ts` for its launch, watcher and `pick` tests. Today `scripts/run-queue-cloud.test.ts` tests only the cloud session's single-story mode. The launch and watcher tests, with their `fakes()` and `watchFakes()`, are in `scripts/run-story.test.ts`. The `pick` cases with cloud records are in `scripts/run-queue-parallel.test.ts`, with `toCloud`. **Recommendation:** put each test beside the peers it extends (L1, W1 and Q1 above), and keep the record's own tests in `scripts/lib/run-story-record.test.ts` (R1). The Definition of Done asks that the tests the story lists pass, whichever file holds them.
2. **The page's tests** (autonomous). `scripts/runner-ui/page.ts` is a browser bundle with no tests, and runs DOM code. **Recommendation:** U2 moves the pure cloud helpers into the DOM-free `scripts/runner-ui/cloud-view.ts` and tests them from `scripts/runner-ui.test.ts`, as the story asks. The DOM wiring (the buttons' `post` calls) stays untested, as the rest of the page is.
