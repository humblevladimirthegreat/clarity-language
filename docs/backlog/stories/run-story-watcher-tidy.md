---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "runner-story-stage"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Tidy the cloud watcher, the cloud launch and the runner's log list: log only a stop that counts, show the branch's `cloudLog` at landing, give every git reader untrimmed output, make the launch's `status` dep required, list a watcher log once, and keep one `describe` in the status test file.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`run-story-in-cloud.md` P2): "`scripts/lib/runner-status.test.ts` has two top-level `describe` blocks, against the one-describe-per-file rule; merge them or split the file."
- 2026-12-07 (`run-story-in-cloud.md` P2): "`listLogs` in `scripts/lib/runner-status.ts` would list the watcher log of a story whose id starts with `optimize-` twice, as `optimize/<id>-cloud` and as `cloud/<id>`; leave `-cloud.log` files out of the optimize glob."
- 2026-12-07 (`run-story-in-cloud.md` P3): "`landStory` in `scripts/lib/run-story-watch.ts` does not write the branch's `cloudLog` lines (`StoryState.cloudLog`) into the watcher's log at landing, though the field's comment in `scripts/lib/backlog.ts` says the landing can show them; log them before the merge."
- 2026-12-08 (`runner-hardening.md` P1): "`launch` (`scripts/lib/run-story-launch.ts`) reads the story file's git status through an optional `LaunchDeps.status`, falling back to the real git when the root has a `.git`, because the fakes in `scripts/run-story.test.ts` assert the exact list of `deps.git` calls. Give those fakes a `status`, make the field required, and drop the `.git` fallback."
- 2026-12-08 (`runner-hardening-core.md` P1): "`scripts/lib/run-story-watch.ts` `seenLine` still logs a stop older than the record's `fired`, though W1 no longer writes it into `seen.stop`; log only a stop that counts."
- 2026-12-08 (`runner-hardening-core.md` P4): "`scripts/lib/run-story-watch.ts` (about line 380) still passes the trimming `deps.git` to `remoteTip`; harmless for a sha line, but the readers elsewhere now take an untrimmed git (`Deps.gitRaw`). Give the watcher's deps one too, so every reader gets untrimmed output."

**State at the refill (2026-12-08):** all six stand. `scripts/lib/runner-status.test.ts` has `describe("runnerStatus")` (line 66) and `describe("listLogs and readLog")` (line 222). `listLogs` (`scripts/lib/runner-status.ts` line 280) matches `^optimize-(.+)\.log$` in `tmp/logs/queue/`, the same folder `cloudLogPath` writes `<id>-cloud.log` to. `landStory` (`scripts/lib/run-story-watch.ts` line 172) logs nothing of `read?.state.cloudLog`. `LaunchDeps.status` is optional (`scripts/lib/run-story-launch.ts` line 186), with the `.git` fallback at line 253. `seenLine` (line 288) prints `b.state.stop` whatever its age, while the caller (lines 409 to 413) has already worked out `stop`, the one that counts. The watch loop passes `deps.git` to `remoteTip` (line 380); `WatchDeps` (line 31) has no `gitRaw`, while `run-queue.ts`'s `Deps` has one (line 164) and `remoteTip` defaults to `gitRaw` (`scripts/lib/run-queue-procs.ts` line 348).

**The change.**

1. `runner-status.test.ts`: wrap both blocks in one top-level `describe("runner-status", …)`, the two as nested `describe`s; merging rather than splitting keeps the shared fixtures in one file.
2. `listLogs`: skip a file ending in `-cloud.log` in the optimize loop, so each watcher log is listed once, as `cloud/<id>`; add a case with a story id `optimize-x` to the `listLogs` tests.
3. `landStory`: when it has the branch's state (`read`, or the branch it reads in `mergeBranch`), log each `cloudLog` line, prefixed `watch: <id> cloud: `, before the merge; nothing when the field is absent. A landing that finds the merge done already logs none.
4. `launch`: make `LaunchDeps.status` required, drop the `existsSync(join(root, ".git"))` fallback, pass the real `git` as `status` in `scripts/run-story.ts` where it builds the launch deps, and give each fake in `scripts/run-story.test.ts` a `status` (a clean status for the existing cases, so their asserted `deps.git` call lists stay as they are).
5. `seenLine`: take the counted `stop` (or null) as an argument instead of reading `b.state.stop`, so a stop older than the fire is not logged.
6. Add `gitRaw` to `WatchDeps`, wire the real `gitRaw` from `scripts/lib/run-queue-procs.ts` in `scripts/run-story.ts`, give the test fakes one, and pass it to `remoteTip` at line 380 and to every other reader of git output in `run-story-watch.ts` (`mainSaysDone`'s `git show` included, which already re-adds the trimmed newline).

**Files:** `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-launch.ts`, `scripts/run-story.ts`, `scripts/run-story.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/runner-status.test.ts scripts/run-story.test.ts` passes, with new cases for the `optimize-x` watcher log listed once, a landing that logs the branch's `cloudLog` lines, and a watch whose branch holds a stop older than the fire logging no stop; `grep -c '^describe(' scripts/lib/runner-status.test.ts` prints `1`; `npm run verify -- --changed` passes.
