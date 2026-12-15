---
{
  "epic": "follow-ups.md",
  "after": [
    "lean-tests-trim-tooling"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "tooling",
  "audit": "review",
  "effort": "high"
}
---
Fixes the run queue's worktree and two silent fallbacks, the runner tests' stub git, clock and scenes, and the shared test helpers (`commitFiles`, the scenes' `caught`, test records) the runner world records through.

Parts, in order: 1. The run queue: its worktree and two silent fallbacks; 2. The runner's tests: a stub git, the real clock and a missing version file; 3. test-helpers-and-records.

## Part 1: The run queue: its worktree and two silent fallbacks

**Items:**

- 2026-12-11 (retro of `simplify-clause-words-attachment.md`): a run worktree has no `tmp/scratch/`, though the agent rules send scratch scripts there, so a phase owner's first `cat > tmp/scratch/….mjs` heredoc fails (call 36 of that run, its edits then redone by hand); have `makeWorktree` in `scripts/lib/run-queue-procs.ts` (line 353) also `mkdirSync(join(path, "tmp", "scratch"), { recursive: true })`.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `spend` in `scripts/run-queue.ts` (about line 899) builds a step's run id as `takenUp ?? o.since.toISOString()`, so a record with no `takenUp` gets an id no other report uses; fail or log as `usageReport` now does.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `storeRaised` in `scripts/lib/run-queue-reload.ts` returns false without a log line when the merged store-version text is not JSON; log it as `mergedStoreVersions` does.

**State at the refill:** all three still hold.

- `makeWorktree` (`scripts/lib/run-queue-procs.ts` line 377) adds the worktree and calls `seedWorktree` (`scripts/lib/verify-snapshot.ts` line 81), which links `node_modules` and `.venv` and copies `tmp/cache/` and `tmp/state/`, but makes no `tmp/scratch/`. A unit worktree already gets one (`seedWorktree` of `scripts/unit-worktree.ts` line 171).
- `QueueRun.spend` (`scripts/run-queue.ts` line 895) builds `runId` at line 901 as `` `${o.id}@${this.get(o.id).life.takenUp ?? o.since.toISOString()}` ``, inside a `try` whose `catch` logs `run-queue: <id> <step>: its lines were not annotated: …`. `usageReport` (line 923) logs `no usage report: its run id is missing (its record has no takenUp)` and returns.
- `storeRaised` (`scripts/lib/run-queue-reload.ts` line 71) returns false with no log line both when `git show HEAD:<version file>` fails and when `storeVersionOf` (line 52, whose fallback comment at line 56 leans on the merge's log) gives null. `mergedStoreVersions` (line 153) logs each as `run-queue: <id> store version unread (<why>); …`. `QueueRun.storeRaised` (`scripts/run-queue.ts` line 243) calls it from `fill` (lines 587 and 608) and from the slot loop (line 1069), so on every fill: a log line there must not repeat.

**The change.**

1. In `makeWorktree` (`scripts/lib/run-queue-procs.ts` line 377), after `seedWorktree(root, path)`, add `mkdirSync(join(path, "tmp", "scratch"), { recursive: true });` (both are imported already). Put it here, not in `verify-snapshot.ts`'s `seedWorktree`, since the baseline snapshot worktree that function also seeds runs no agent. Add *and tmp/scratch made* to the doc comment above it (line 370).
2. In the `worktree` scene of `scripts/lib/git-scenes/run-queue-procs.ts` (line 151), return `scratch: existsSync(join(path, "tmp", "scratch"))` with the other fields; in `scripts/lib/run-queue-procs.test.ts` (line 33) destructure it and `assert.ok(scratch, "makeWorktree makes tmp/scratch")`. Record again: `npm run record-git -- run-queue-procs`.
3. In `QueueRun.spend` (`scripts/run-queue.ts` line 901), inside the `try`, read `takenUp` first and, when it is undefined, `throw new Error("its run id is missing (its record has no takenUp)")`: the `catch` below already logs it as *its lines were not annotated*, and the step's cost entry is still written, as a failed annotation leaves it now. Drop the `?? o.since.toISOString()`. Log, not fail: the annotation is optional report data, as the `fallback:` comment there says.
4. In `scripts/run-queue.test.ts`, beside *spend hands its entry back without writing it* (line 1019), add a test: a story whose record has no `takenUp` (check how the world sets it; clear it with a store command or `putStory` if it is set), `begin` and `spend` it with `w.deps.log` collecting lines (as line 264 does), and assert a line `run-queue: alpha audit: its lines were not annotated: its run id is missing (its record has no takenUp)` and that the entry is still handed back.
5. Give `storeRaised` (`scripts/lib/run-queue-reload.ts` line 71) a third parameter `unread: (why: string) => void`, called with `git show HEAD:<file> failed: <out>` or `<file> on main holds no version` before it returns false (keep `OWN_STORE_VERSION === null` silent: `mergedStoreVersions` logs that at each merge). Update its doc comment and the fallback comment at line 56 (*`storeRaised` and the merge's `mergedStoreVersions` log it as unread*).
6. In `QueueRun.storeRaised` (`scripts/run-queue.ts` line 243), pass an `unread` that logs `run-queue: store version on main unread (<why>); no reload for a raised store version` once per distinct `why`, keeping the reasons logged in a private `Set<string>` field, so the fill loop does not repeat it.
7. In `scripts/lib/run-queue-reload.test.ts`, add a test calling `storeRaised` with `mockGit` (`scripts/lib/git-mock.ts`) answering `show HEAD:<STORE_VERSION_FILE>` with `not json` and then with a `gitFail(...)`: each returns false and passes its reason to `unread`.

**Files:** `scripts/lib/run-queue-procs.ts`, `scripts/lib/git-scenes/run-queue-procs.ts`, `scripts/lib/git-answers/run-queue-procs.json`, `scripts/lib/run-queue-procs.test.ts`, `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-reload.test.ts`.

## Part 2: The runner's tests: a stub git, the real clock and a missing version file

**Items:**

- 2026-12-12 (user, moving the tests' processes to mocks): the ordering test of `scripts/lib/run-queue-status.test.ts` starts a stub `git` because `PickContext` (`scripts/lib/backlog-queue.ts`) has no `git`; give it one, defaulting to the real git, and the test can run on `mockGit`.
- 2026-12-13 (`lean-tests-recorded-git`, session build): the `--status` test in `scripts/run-queue-standing.test.ts` reads the real clock (`new Date()`); give it a fixed date as the other runner tests have.
- 2026-12-13 (`lean-tests-recorded-git`, session build): the run-queue world's repos (`scripts/lib/run-queue-world.ts`) hold no `scripts/lib/backlog-store-version.json` unless a scene's base adds it (merge and npm-ci do), so the runner's reload logs "store version unread" in the rest; write it in the world's own base.

**State at the refill:**

- Item 1: the code half is done: `PickContext` has `git?: GitRun` (`scripts/lib/backlog-queue.ts` line 207) and `backlogView` takes it as its third argument `run` (`scripts/lib/run-queue-status.ts` line 230, commit `d2964d16f`). The test half still holds: *orders items of one priority by the older `created`…* (`scripts/lib/run-queue-status.test.ts` line 214) still wraps `backlogView` in `gitsRun` (line 76), which writes a stub `git` script to a temp dir and puts it alone on `PATH`; it is the only caller.
- Item 2 still holds: `scripts/run-queue-standing.test.ts` line 107 calls `loadBacklog(w.root, new Date())`. The same call on a world stands at `scripts/run-queue-cloud.test.ts` line 185, `scripts/run-queue.test.ts` lines 866, 870 and 997, and `scripts/run-queue-parallel.test.ts` lines 653, 655, 678, 680, 689, 692, 699 and 723 (twice). The world's clock is `worldNow` (`scripts/lib/run-queue-world.ts` line 53, 2026-12-05), reached as `w.deps.now()`.
- Item 3 partly holds: five of the scene files that build a world now put the version file in their `BASE` (`run-queue-standing`, `cli-run-queue`, `run-queue-fable`, `run-queue-stop-slots`, `run-queue-merge`), and the stops and npm-ci scenes get it there too. Two do not: `scripts/lib/git-scenes/run-queue-cloud.ts` line 17 and `scripts/lib/git-scenes/run-queue-rebase.ts` line 68. A world on no scene runs on the fake git, which keeps no commit.

**The change.**

1. In `scripts/lib/run-queue-status.test.ts`, at line 223, pass `backlogView` a `mockGit` (`scripts/lib/git-mock.ts`) answering `log --format=%ct -- docs/backlog/stories/m.md` with a commit time, as its third argument, and assert on its calls with `gitCalls` (the helper `git-mock.ts` exports after `mockGit`, line 37) in place of `gits`. Delete `gitsRun` (lines 72 to 91) and the imports only it used: `mkdtempSync` and `readFileSync` (line 2) and the `node:os` import (line 3); `rmSync` stays (line 151).
2. Replace `new Date()` with `w.deps.now()` in each `loadBacklog(w.root, new Date())` call listed above, the item's line first; the other lines are the same pattern on the same world, so they go in the same change. Leave `new Date()` that is not a backlog load on a world (as `scripts/run-queue.test.ts` line 537's `settings-launch` stamp) as it is.
3. Add `` [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` `` to the `BASE` files of `scripts/lib/git-scenes/run-queue-cloud.ts` (line 17) and `scripts/lib/git-scenes/run-queue-rebase.ts` (line 68), importing `STORE_VERSION` from `../backlog-store.ts` and `STORE_VERSION_FILE` from `../run-queue-reload.ts` as `run-queue-merge.ts` does (lines 15 and 22). This, not a shared base in `run-queue-world.ts`: the five scene files that have it already keep their recordings, and only these two are recorded again. Then `npm run record-git -- run-queue-cloud` and `npm run record-git -- run-queue-rebase`.
4. Check that no replay of `scripts/run-queue-cloud.test.ts` or `scripts/lib/run-queue-rebase.test.ts` logs `store version unread` any more (collect `w.deps.log` lines once in a scratch run, or grep the test output).

**Files:** `scripts/lib/run-queue-status.test.ts`, `scripts/run-queue-standing.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/git-scenes/run-queue-cloud.ts`, `scripts/lib/git-scenes/run-queue-rebase.ts`, `scripts/lib/git-answers/run-queue-cloud.json`, `scripts/lib/git-answers/run-queue-rebase.json`.

## Part 3: test-helpers-and-records

**Items:**

- 2026-12-12 (user, moving the tests' processes to mocks): `commitFiles` (`scripts/lib/test-repo.ts`) runs `add -A` even when given no files, one git per template for a message-only commit; skip it then, unless a caller relies on it staging edits it wrote itself.
- 2026-12-13 (`lean-tests-recorded-git`, session build): three files in `scripts/lib/git-scenes/` each define their own small `caught` helper; move it to `scripts/lib/git-scene.ts` beside `defineScenes`.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `TEST_PATTERNS` in `scripts/lib/test-files.ts:5` leaves out `scripts/runner-ui/*.test.ts`, so runner-UI tests sit beside `scripts/runner-ui.test.ts` instead; and `statusSlotSchema.status` in `scripts/lib/runner-api.ts` is nullable with no doc saying what null means.
- 2026-12-12 (`lean-tests-mock-clock`, session build): 17 test files on `main` have no current doc-reads record, so `verify --changed` cannot scope them; list them with `npm run test-doc-reads` and record them with `--write FILE…`.

**State at the refill:**
- Item 117: `commitFiles` (`scripts/lib/test-repo.ts:94-98`) always runs `add -A`. The one caller that passes no files is `scripts/lib/git-scenes/run-queue-merge.ts:61` (`w.commitFiles(wt, {}, …)`, through the run-queue world).
- Item 124: five scene files now define their own `caught`: `scripts/lib/git-scenes/meta-docs-tasks.ts:6`, `meta-docs-pages.ts:9`, `token-report-session-cost.ts:12`, `token-report-clusters.ts:39` and `token-report-story.ts:24`. `defineScenes` is at `scripts/lib/git-scene.ts:77`.
- Item 78: `TEST_PATTERNS` (`scripts/lib/test-files.ts:5-12`) has no `scripts/runner-ui/*.test.ts`, and no test sits in `scripts/runner-ui/` today. `statusSlotSchema.status` (`scripts/lib/runner-api.ts:103`) is nullable, and the doc above it (lines 95-99) does not say what null means. Null comes from `scripts/lib/runner-status.ts:304` (`spec?.status ?? null`): no story file names the id.
- Item 108: `npm run test-doc-reads` now lists 5 files with no record, down from 17: `scripts/lib/backlog-files.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue.test.ts` and `scripts/runner-ui.test.ts`.

**The change.**
1. `commitFiles`: skip `add -A` when `files` is empty. First check `run-queue-merge.ts:61`: if the world's `commitFiles` relies on staging edits the scene wrote some other way, have that caller stage them itself. Then run `npm run record-git -- --all --check` and record each module it lists.
2. Export `caught` from `scripts/lib/git-scene.ts` beside `defineScenes`, import it in the five scenes, and record their modules again (`npm run record-git -- <module>` for each).
3. Add `scripts/runner-ui/*.test.ts` to `TEST_PATTERNS`, with a case in `scripts/lib/test-files.test.ts`.
4. `scripts/lib/runner-api.ts:95-99`: add that `status` is the story file's status, null when no story file names the id.
5. Last, after the edits above (a record older than its source counts as missing): `npm run test-doc-reads -- --write` for the five files of item 108, and for any file the edits made stale.

**Files:** `scripts/lib/test-repo.ts`, `scripts/lib/test-repo.test.ts`, `scripts/lib/git-scene.ts`, the five scene files, `scripts/lib/git-scenes/run-queue-merge.ts` (if step 1 needs it), `scripts/lib/git-answers/*.json`, `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/lib/runner-api.ts`, `scripts/lib/test-doc-reads.json`.

## Definition of Done

- Part 1: `npm test -- scripts/lib/run-queue-procs.test.ts`
- Part 1: `npm test -- scripts/run-queue.test.ts`
- Part 1: `npm test -- scripts/lib/run-queue-reload.test.ts`
- Part 2: `npm test -- scripts/lib/run-queue-status.test.ts`
- Part 2: `npm test -- scripts/run-queue-standing.test.ts`
- Part 2: `npm test -- scripts/run-queue-cloud.test.ts`
- Part 2: `npm test -- scripts/run-queue.test.ts`
- Part 2: `npm test -- scripts/run-queue-parallel.test.ts`
- Part 2: `npm test -- scripts/lib/run-queue-rebase.test.ts`
- Part 3: `npm test -- scripts/lib/test-repo.test.ts scripts/lib/test-files.test.ts`
- Part 3: `npm run record-git -- --all --check`
- Part 3: `npm run -s test-doc-reads` lists no file with no record
- Part 3: `npm run verify -- --since main`
- `npm run verify -- --changed`
