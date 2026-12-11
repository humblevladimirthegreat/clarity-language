---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Share one tip copy between the cloud landing by hand and the watcher, merge only the tip the record holds, and make the cloud fake answer git from what a test really merged and pushed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-cloud.md` P3): the landing's `--land` by hand and the watcher each have a private `copyTip` (`scripts/lib/run-story-land.ts`, `scripts/lib/run-story-watch.ts`), and the landing's copies the record but not the session's new log lines; share one copy so a hand landing logs them too.
- 2026-12-10 (`backlog-store-cloud.md` P3): `mergeBranch` (`scripts/lib/run-story-land.ts`) makes the run worktree from `origin/run/<id>` as last fetched, which can be newer than `cloud.tip` when the session pushed after the last copy; check the two agree, or copy that tip, before the merge.
- 2026-12-10 (`backlog-store-parks.md` P3): the cloud fake in `scripts/lib/run-story-watch-fakes.ts` answers every `merge-base --is-ancestor` ok and `ls-remote` of any ref with the run tip, so a landing test that does not wrap git (as `confirming` in `scripts/lib/run-story-land.test.ts` does) finds every begun landing step already done; make the fake answer from what the test merged and pushed.

**The change.**

1. Make the fake honest first, so the steps below are tested against it: in `scripts/lib/run-story-watch-fakes.ts` (the `git` fake, `ls-remote` at line 162), answer `merge-base --is-ancestor A B` from the commits the test merged into `main` and pushed (a set the fake's `merge` and `push` fill), and `ls-remote` of a ref from the refs the test pushed, the run tip only for `run/<id>`. Fix each test in `scripts/lib/run-story-land.test.ts` and `scripts/lib/run-story-watch.test.ts` that relied on the old answers; `confirming` (line 80 of the land test) may then lose what it wraps, but keep it where it states a case on purpose.
2. One `copyTip`: keep the watcher's (`scripts/lib/run-story-watch.ts` line 154), which also tells a fresh copy apart, export it, and have it return the session's new log lines (`newLogLines`, used at line 289) beside the tip, so both callers log them. Replace the landing's private `copyTip` (`scripts/lib/run-story-land.ts` line 243) with a call to it that keeps the landing's exit codes (2 for a retry, 3 through `failed` for a stop) and logs the new lines as the watcher does.
3. In `mergeBranch` (`scripts/lib/run-story-land.ts` line 271), make the run worktree from `cloud.tip`, the commit the record copied, not from `origin/run/<id>` (line 291): the landing merges what the record says was checked, and a later push is the next landing's. When `cloud.tip` is undefined, refuse with exit 2 and a line naming the copy, since `landStory` copies first (line 144).
4. Tests: a hand landing logs the new log lines; a push after the last copy does not change what `mergeBranch` merges.

**Files:** `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/lib/run-story-land.test.ts`, `scripts/lib/run-story-watch.test.ts`.

## Definition of Done

- `npm test -- scripts/lib/run-story-land.test.ts`
- `npm test -- scripts/lib/run-story-watch.test.ts`
- `npm run verify -- --changed`
