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
Make `verify` fail when the build died before its jobs, let the scoped check find every test that reads a changed doc, and make the token report and the ledger's `--triage` refuse bad input and say what they did not read.

It runs in 3 parts, in this order (1. verify-build-reached-tests; 2. test-doc-reads-record; 3. token-report-cli-fixes). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: verify-build-reached-tests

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


## Part 2: test-doc-reads-record

Record the doc reads of every test file `npm run test-doc-reads` lists as not recorded, so that a scoped verify stops running each of them for any doc change.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-lint-references.md` P1): `npm run test-doc-reads` lists many test files with no current record (for example `src/realize/*.test.ts` and `src/spec/*.test.ts`), so each of them runs for any doc change in a scoped verify; record them with `npm run test-doc-reads -- --write`.

**State at the refill (2026-12-11):** it holds. `npm run -s test-doc-reads` lists 69 test files as `not recorded` (for example `src/realize/numbers-digitless.test.ts` and `src/parse/word.test.ts`). The record is `scripts/lib/test-doc-reads.json`.

**The change.**

1. Run `npm run test-doc-reads -- --write` to record every test file (about 4 minutes), and commit `scripts/lib/test-doc-reads.json` alone. Recording every file, not only the listed ones, also refreshes the stale records.
2. If some file still shows as `not recorded` after the write, it reads no doc or fails when run alone. Name each such file in the handoff with the reason the tool prints, and leave it.

**Files:** `scripts/lib/test-doc-reads.json`.


## Part 3: token-report-cli-fixes

Make the token report and the ledger's `--triage` refuse bad windows, say plainly what they did not read, print a ledger status as the page writes it, and read Bash commands the way the meta-reads view does.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`retro-pack.md` P1): `scripts/token-report.mjs` now compares `--since`/`--until` as Dates (`listTranscripts` in `scripts/lib/token-report-parse.ts`), so an unparseable value filters nothing instead of failing; `parseArgs` should refuse a value `new Date()` cannot read.
- 2026-12-09 (`meta-docs-reads-report.md` P1): `npm run token-report -- --meta-reads --agent X` with no `--since` reads every date of every project folder of the repo (gigabytes), by the existing rule for `--agent`; refuse it without a window, or default the window as the plain view does.
- 2026-12-09 (`meta-docs-reads-report.md` P1): under `--meta-reads` with no `--dir`, `--session` or `--story`, the *No API calls* message of `scripts/token-report.mjs` prints every project folder's path on one line (140 today); print their count and the repo instead.
- 2026-12-08 (`retro-pack.md` P4): `--triage` shows a dormant entry's status as `dormant (was deferred (…))` (`entryStatusLabel` in `scripts/optimization-ledger.ts`) rather than as the page writes it, `dormant (was deferred: …)`; print the page's text.
- 2026-12-08 (`retro-pack.md` P4): `npm run -s optimization-ledger -- --triage <id>` on a story whose transcripts are not on this machine (`simplify-page-fixes`, `parse-cli-rejection-id`) matches nothing and says nothing about it; print a line naming the story's missing sessions (`StoryRun.missing` in `scripts/lib/token-report-story.ts`), so a `not exercised` verdict from such a story is not taken at face value.
- 2026-12-09 (`meta-docs-reads-report.md` P1): `bashReadPaths` (`scripts/lib/ledger-probe.ts`) reads the words of a heredoc body as `cat` operands and does not split a command at line breaks, so a ledger `read` probe can match too much or too little; drop heredoc bodies and split at line breaks first, as `bashPrints` (`scripts/lib/token-report-meta-reads.ts`) does.

**State at the refill (2026-12-11):** every item still holds. `parseArgs` in `scripts/token-report.mjs` (line 178) stores `--since` and `--until` as strings, and line 312 turns them into `Date`s unchecked; line 225 empties `since` for `--agent`, `--session`, `--show` and `--story`, and lines 315 to 318 read every repo folder (`repoProjectDirs`) under `--meta-reads` with no `--dir` or `--session`; line 367 prints `readDirs.join(", ")`. `entryStatusLabel` is at `scripts/optimization-ledger.ts` line 444; `readStoryEvidence` (line 651) calls `resolveStory` and drops its `missing` list (`StoryRun.missing`, `scripts/lib/token-report-story.ts` line 42, filled at line 175); `triageLines` is at line 609. `bashReadPaths` is at `scripts/lib/ledger-probe.ts` line 200; `oneLine` in `scripts/lib/token-report-meta-reads.ts` (line 40) already drops heredoc bodies and turns line breaks into `;`.

**The change.**

1. `scripts/token-report.mjs` `parseArgs` (line 178): refuse with exit 2 and one line (`--since takes a date such as 2026-12-01, not "X"`) a `--since` or `--until` value for which `new Date(value)` is invalid; the default `until` of `"9999"` stays as it is.
2. Same function: refuse `--meta-reads` with `--agent` and no `--since` (exit 2, a line saying `--meta-reads --agent reads every folder of the repo: give it --since`), rather than defaulting a window, since a silent 7-day window would hide the agent's older reads. Keep line 225 for the other views.
3. `scripts/token-report.mjs` line 367: when `readDirs` has more than one folder, print their count and the repo (`No API calls in 140 project folders of <repo> between …`) instead of the joined paths; one folder still prints its path.
4. `scripts/optimization-ledger.ts` `entryStatusLabel` (line 444): print a dormant entry as `dormant (was deferred: <trigger>)`, the page's text; check the page's form against an entry in `docs/meta/optimization-ledger.md` and match it exactly.
5. `scripts/optimization-ledger.ts` `readStoryEvidence` (line 651): return the run's `missing` sessions with the evidence (a field on `ProbeEvidence`, `scripts/lib/ledger-probe.ts` line 48, or beside it), and have `triageLines` (line 609) print one line under `## Ledger triage` when any is missing: `N sessions of <id> have no transcript on this machine (<ids>): a "not exercised" below may be wrong`.
6. `scripts/lib/ledger-probe.ts` `bashReadPaths` (line 200): run the command through `oneLine` (export it from `scripts/lib/token-report-meta-reads.ts` if needed, or move `HEREDOC` and `oneLine` into `ledger-probe.ts` and import them back) before `bashSimpleCommands`, so heredoc bodies are dropped and each line break splits a command.
7. Tests: `scripts/lib/token-report.test.ts` (or the file that tests `parseArgs`' refusals) for steps 1 and 2; `scripts/optimization-ledger.test.ts` for steps 4 and 5 (with `storyEvidence` injected through `MainOptions`); `scripts/lib/ledger-probe.test.ts` for step 6, a heredoc whose body holds `cat x.md` reading nothing, and two `cat` lines in one command each read.

**Files:** `scripts/token-report.mjs`, `scripts/optimization-ledger.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/token-report-meta-reads.ts`, and their tests named above.


## Definition of Done

- Part 1: `npm test -- scripts/lib/verify.test.ts scripts/lib/folder-tests.test.ts scripts/lib/changed-scope.test.ts` passes, with the new cases above.
- Part 1: A case in `scripts/lib/folder-tests.test.ts` reads the real sources of `src/interpret/standing.test.ts` and `src/parse/gloss-inverse.test.ts` and finds each one's `docs/grammar` listing recursive.
- Part 2: `npm run -s test-doc-reads | grep -c 'not recorded'` prints `0`, or only the files the handoff names.
- Part 3: `npm test -- scripts/lib/token-report.test.ts scripts/optimization-ledger.test.ts scripts/lib/ledger-probe.test.ts scripts/lib/token-report-meta-reads.test.ts` passes, with the new cases above.
- Part 3: `npm run -s token-report -- --since notadate` exits 2 with one line naming the value.
- Part 3: `npm run -s token-report -- --meta-reads --agent main` exits 2 and names `--since`.
- `npm run verify -- --changed` passes.
