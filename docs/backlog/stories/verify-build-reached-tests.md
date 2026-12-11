---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make `verify` fail, never save a baseline, when the build died before its jobs ran, and make the scoped check find the tests that walk a folder recursively.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`runner-fixes.md` P1): the main checkout's `node_modules` (which run worktrees symlink) lacks `vue-tsc`, which `package.json` lists, so `verify`'s build dies spawning `node_modules/.bin/vue-tsc` (ENOENT) before its test job runs. The baseline records that as one key (*exit 1 with no failed job line*), and every later full `verify` then reports PASS having run no test. Run `npm ci` in the main checkout, and make `verify` refuse to save or match a baseline whose build ended with no job line, rather than reading it as an open error.
- 2026-12-08 (`run-stats-schema.md` P1): `verify` prints PASS when the build crashes with an unhandled spawn `ENOENT` before the test job, because the crash's one error key matches a baseline that crashed the same way (`verify: BASELINE saved, 1 error key(s) … every job passed; 14s`); treat a build that never reached its tests as a failure, not a baseline key.
- 2026-12-08 (`verify-worktree-fixes.md` P2): the scoped check's folder lookup (`folderTestsOf` in `scripts/verify.ts`, `folderTests` in `changedScope`, `scripts/lib/changed-scope.ts`) asks only for a changed file's own folder, so a change in a subfolder of a folder that a test walks recursively (`docs/grammar/` for `src/interpret/standing.test.ts` and `src/parse/gloss-inverse.test.ts`) selects neither test. Have `folderTestIndex` (`scripts/lib/folder-tests.ts`) record which listings recurse, and try the parent folders for those.

**State at the refill (2026-12-11):** the main checkout's `node_modules/.bin/vue-tsc` is there again, so the `npm ci` half of the first item needs nothing; its `verify` half still holds. `run` in `scripts/verify.ts` (line 188) pushes one key, `build | (failed) | exit N with no failed job line; …` (line 207), when the build exits nonzero and no job failed, and `main` (line 366) saves it as a baseline key (lines 391 to 400) or matches it against one like any other key. `folderTestIndex` (`scripts/lib/folder-tests.ts` line 16) maps a recursive walk only to the folder it starts from (header comment, line 11), and `changedScope` (`scripts/lib/changed-scope.ts` line 129) asks `folderTests` for `posix.dirname(path)` only (line 157).

**The change.**

1. `scripts/verify.ts` `run` (line 188): mark a build that exited nonzero with no failed job line as one that never reached its jobs (for example a `crashed: true` field on `Run`, set beside the push at line 207), and move the test of that condition into a small exported function in `scripts/lib/verify.ts` (say `buildCrashed(code, jobs)`) so it can be unit-tested.
2. `scripts/verify.ts` `main` (line 366): when the run crashed, print `verify: FAIL` with one line naming the crash and the log (`LAST_LOG_REL`), whatever the baseline holds; with `--baseline`, refuse to save (exit 1, no `BASELINE saved` line) and say the build never reached its jobs. A crash is never a key to match, so a later full `verify` cannot PASS against a baseline that crashed the same way.
3. `scripts/lib/folder-tests.ts`: have `foldersListed` (line 29) also report which listings recurse: `readdirSync` with `recursive: true`, a `globSync` pattern with `**`, and a listing inside a function that calls itself on an entry of it, the hand-written walk of `src/interpret/standing.test.ts` (line 59) and `src/parse/gloss-inverse.test.ts` (line 15); and `folderTestIndex` (line 16) return them apart, for example as a second map of recursive folders; update the header comment (line 11).
4. `scripts/lib/changed-scope.ts` `changedScope` (line 129, the lookup at line 157): for a changed file, take the tests listing its own folder as now, and also the tests whose recursive listing covers any parent folder of it. Thread the new lookup through `folderTestsOf` in `scripts/verify.ts` (line 258).
5. Tests: in `scripts/lib/verify.test.ts`, the crash condition (nonzero exit, no job line, gives a crash; a failed job line does not); in `scripts/lib/folder-tests.test.ts`, a recursive `readdirSync` and a `**` glob are reported as recursive and a plain one is not; in `scripts/lib/changed-scope.test.ts`, a change under a subfolder of a recursively listed folder selects that test.

**Files:** `scripts/verify.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/lib/folder-tests.ts`, `scripts/lib/folder-tests.test.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`.

## Definition of Done

- `npm test -- scripts/lib/verify.test.ts scripts/lib/folder-tests.test.ts scripts/lib/changed-scope.test.ts` passes, with the new cases above.
- A case in `scripts/lib/folder-tests.test.ts` reads the real sources of `src/interpret/standing.test.ts` and `src/parse/gloss-inverse.test.ts` and finds each one's `docs/grammar` listing recursive.
- `npm run verify -- --changed` passes.
