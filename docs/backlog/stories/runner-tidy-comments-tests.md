---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries",
    "backlog-store-folders",
    "backlog-store-types"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Tidy the runner's code with no change to what it does: comments that still name a story's state file or cite a plan, an unused `park` parameter, a misnamed variable, and test helpers and fixtures left from before the store.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P3): `scripts/lib/run-queue-version.test.ts` copies the helpers `until` and `pending` from `scripts/run-queue-parallel.test.ts`; move both to `scripts/lib/run-queue-world.ts`.
- 2026-12-10 (`backlog-store-switch.md` P4): comments still name a story's state file where the state is the store's record now: `scripts/run-queue.ts` (58-59, 177, 256, 290, 408, 880, 985, 1017, 1025, 1051, 1189, 1220), `scripts/lib/runner-status.ts` (155), `scripts/lib/run-queue-slots.ts` (234, 248), `scripts/lib/run-queue-phases.ts` (476, 667, 674), `scripts/lib/run-queue-standing.ts` (18), `scripts/token-report.mjs` (48).
- 2026-12-10 (`backlog-store-switch.md` P4): test fixtures left in the old format or with a dead import: `addStory` in `scripts/lib/run-story-deps.test.ts` (about line 15) still writes `status` and `priority` into its story file, and `scripts/lib/run-queue-npm-ci.test.ts` imports `putStory` without using it.
- 2026-12-10 (`backlog-store-cloud.md` P2): `scripts/lib/run-story-deps.ts` lines 1 and 117 cite `run-story-in-cloud.md, section 3` from code; a comment cites no story, so cite the section of `cloud-runs.md` that holds it now.
- 2026-12-10 (`backlog-store-cloud.md` P3): `scripts/lib/run-queue-slots.ts` (lines 233-235) and `scripts/lib/runner-lock.ts` (line 141) cite the plans `cloud-launch-hold.md#spec` and `run-story-in-cloud.md` from code; cite the sections of `docs/meta/procedures/cloud-runs.md` instead.
- 2026-12-10 (`backlog-store-parks.md` P2): `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts`) gained an optional `park` parameter that `scripts/run-queue.ts` (about lines 819 and 910) does not pass, since it reads the park itself beside the call; pass it there or drop the parameter.
- 2026-12-10 (`backlog-store-parks.md` P4): the header comment of `scripts/run-queue.ts` (about lines 58-60) says each status change commits the story file and its state file, and that a stop commits it; under the store neither commits.
- 2026-12-10 (`backlog-store-parks.md` P4): in `scripts/lib/run-story-watch.ts` (about 297-303) the watcher's `Wait`, a stop or a park, is held in a variable named `stop`; name it for what it is.

**State at the refill (2026-12-11):** the line numbers in the items have moved. `grep -n 'state file' scripts/run-queue.ts scripts/lib/runner-status.ts scripts/lib/run-queue-slots.ts scripts/lib/run-queue-phases.ts scripts/lib/run-queue-standing.ts scripts/token-report.mjs` lists the comments today (`scripts/run-queue.ts` 59-60, 81, 182, 236, 688, 759, 790, 798, 824, 1008, 1039; `runner-status.ts` 292; `run-queue-slots.ts` 251, 284; `run-queue-phases.ts` 710, 717; `run-queue-standing.ts` 17; `token-report.mjs` 56). `grep -rn 'run-story-in-cloud\|cloud-launch-hold' scripts` lists the plan cites (`run-story-deps.ts` 1 and 119, `run-queue-slots.ts` 252, `runner-lock.ts` 143, `run-queue-phases.ts` 419, `run-queue-modes.ts` 109).

**The change.**

1. Each *state file* comment: say *record* (the story's record in the store) where the code reads or writes the store. In `scripts/run-queue.ts` lines 58-61, the header: a status change and a stop write the record in the store and commit nothing (`backlog.md`, *The store*). Leave `scripts/token-report.mjs` line 56 saying *state file* only where the code still reads one for an old story, and say *record, or the state file of a story that still has one* there, as `backlog.md` does.
2. Each plan cite from code (`run-story-in-cloud.md…`, `cloud-launch-hold.md#spec`): cite the section of `docs/meta/procedures/cloud-runs.md` (or `queues.md`) that holds the rule now; find it with `grep -n` on the cited rule's words.
3. `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts` lines 366 and 390): pass the park at both calls in `scripts/run-queue.ts` (line 619, `takenUp(status, stop, this.resume)`, and line 710, `carried(r.life.status, stopOf(r.life))`), and drop the checks beside them that read the park themselves (`parkOf(r.life) === undefined` at 710; the `lifted` test at 619 only where `takenUp` with the park gives the same answer). Passing it keeps one place that decides; dropping the parameter would leave two. If a test in `scripts/run-queue-parallel.test.ts` or `scripts/lib/run-queue-slots.test.ts` changes outcome, stop and report it.
4. `scripts/lib/run-story-watch.ts` line 298: rename `stop` to `wait` (it holds a stop or a park, `waitOf`), with its uses on the lines below.
5. Move `until` and `pending` from `scripts/run-queue-parallel.test.ts` (lines 19 and 25) to `scripts/lib/run-queue-world.ts` with `npm run move-decl`, and import them in `scripts/lib/run-queue-version.test.ts` in place of its copies (lines 116 and 122).
6. `addStory` in `scripts/lib/run-story-deps.test.ts` (line 19): drop `status` and `priority` from the story file it writes, setting the priority in the store if a test needs one; drop the unused `putStory` import in `scripts/lib/run-queue-npm-ci.test.ts` (line 12).

**Files:** `scripts/run-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-watch.ts`, `scripts/token-report.mjs`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/lib/run-queue-npm-ci.test.ts`.

## Definition of Done

- `grep -rn 'run-story-in-cloud\|cloud-launch-hold' scripts` prints nothing.
- `npm test -- scripts/run-queue-parallel.test.ts`
- `npm test -- scripts/lib/run-queue-version.test.ts`
- `npm test -- scripts/lib/run-story-deps.test.ts`
- `npm test -- scripts/lib/run-queue-npm-ci.test.ts`
- `npm run verify -- --changed`
