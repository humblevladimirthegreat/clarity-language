# Handoff: lean-tests-trim-workflow

**Status:** IN PROGRESS, 2026-12-13, phase 1 finished in a session build after the runner's phase 1 crashed. *Decided by agent:* (1) a trim never merges cheap, independent branch tests into one long test only to cut the count; a test may check several outcomes of one command when they share a costly setup (a repo, a spawn, a server), and separate tests of one function with one assertion shape fold into one test over a table; (2) the coverage guard compares the trimmed tests with the tests at the new base `f33e0d8d8`, not at `bd2a6d6ba`, since `main` changed eight workflow sources and 26 of the area's test files in between.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 every area test file read and lean | C1–C12 | holds |
| D2 cut by a third, or explained file by file | C1–C12 | holds (23%, explained below) |
| D3 coverage before and after, losses listed | C1–C12, C13 | holds |
| D4 `test-times -- --areas` before and after | C13 | holds |
| D5 full runs with `TEST_BUDGETS=1`, no changed test warned | C13 | holds |
| D6 `npm run verify -- --since main` passes | C13 | holds |

## Done items that hold

- **D1:** each of the 162 files `areaOf` gives as `workflow` was read by its cluster's leaf; 131 changed. `tsc --noUnusedLocals` is clean on the changed files.
- **D4:** before (`bd2a6d6ba`, full run of 2026-12-12) `workflow 159 files, 2002 tests, 39.2 s, 11.6 s over 0.5 s`; after (this branch, 2026-12-13) `workflow 159 files, 1537 tests, 47.6 s, 15.7 s over 0.5 s`. The seconds rose with the whole suite's (177.4 s to 217.7 s, every area 15–40% slower on a busier machine), not from the trim: no test the story changed is over budget.
- **D6:** `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (133 test files)`, after the full `verify` passed.
- **D5:** the baseline and the full `verify` ran with `TEST_BUDGETS=1`. The eight workflow tests in its per-test warnings (`backlog-migrate`, `backlog-store-cli`, `backlog-snapshot`, `run-story-land`, `run-queue-branch-files`, `run-story`, `backlog-store-startup`, `backlog-legacy`) are each a module's real-git or real-process wiring test, kept unchanged.

### D2: the cut, 2002 to 1537 tests (23%)

The first attempt (the crashed phase) reached about a third mostly by gluing independent branch tests into long tests; decision (1) split those back. Per cluster, leaf counts before → after, and why each file cut by less than a third was:

- **C1 backlog store, 155 → 130.** `backlog-store` 37→29, `contract` 21→14, `wiring` 2→1 met or neared it; `startup` 18→16, `for` 10→8, `seed` 16→15, `branch` 13→12, `backup` 8, `clone` 13, `upgrade-dry-run` 4, `scan` 2, `cli` 5, `cloud`, `snapshot`, `procs` 1 each: every remaining test pins a different branch or upgrade step; `procs` keeps its allowed race test.
- **C2 backlog, 229 → 130.** `commands` 62→41 and `decide` 7→6: each remaining test pins a different command or `decide` path; `backlog-data` has one test.
- **C3 backlog library, 174 → 151.** `record` 24→8; `migrate` 28→24, `doctor` 12→11, `refill` 7→6, `standing` 13→12: each remaining test pins a branch or a check; `files` 22, `queue` 28, `legacy` 11, `refine` 11, `snapshot` 13, `epic-move` 5: only assertions folded, every test a different branch.
- **C4 run-queue scripts, 176 → 143.** `run-queue` 83→65, `parallel` 51→41: each remaining test pins a loop, slot, hold or drift branch; `cloud` 15→14, `ceiling` 4→3, `doctor` 2, `standing` 8, `usage` 3: each a distinct path.
- **C5 run-queue library (first half), 135 → 111.** `merge` 28→19, `rebase` 8→6, `fable`, `prompts` met it; `args`, `blocked`, `dirty`, `leftover`, `reload` lost one each, `life` 18→15, `branch-files`, `npm-ci`, `lines`, `run-state`, `resume`, `events`, `procs` (three of its tests moved to `git-run.test.ts` on `main`): each remaining test pins a different flag, transition, stop cause or reader.
- **C6 run-queue library (second half), 141 → 108.** `settings` 22→15, `slots` 31→22, `status` 28→16; `state` 9→8, `stop-later` 13→11, `stop-slots` 9→8, `stops` 14→13, `standing` 5, `store` 3, `version` 7: each remaining test is its own function, scenario or stop point.
- **C7 run-story, 166 → 140.** `run-story` 5→2, `cloud` 14→10; `branch` 8→7, `cost` 7→5, `deps` 23→22, `fire` 11→8, `land` 24→22, `launch-flow` 19→15, `record` 9→7, `session` 10→9, `watch` 23→20, `claim` 3, `launch` 10: each remaining test pins its own branch, and three deleted tests came back for coverage.
- **C8 runner, 171 → 130.** `runner-status` 41→28, `runner-ui` 83→60, `runner-lock` 18→14: each remaining test a different branch or endpoint; `launch` 14→13, `settings-commands` 7, `stops` 5, `ui-park` 1, `ui-polls` 2: each a different branch, `ui-park` the one end-to-end test.
- **C9 token-report and usage, 176 → 158.** Only `usage-window-deltas` 5→3 met it; the token-report files (`clusters` 10, `misses` 15, `meta-reads` 14→13, `retro` 13→12, `parse` 12→11, `story` 27→24, `report` 27→23, `session-cost` 10→9, `closure` 7→6) each pin a distinct counting, miss or section rule, and the run-stats and usage files (`backfill` 12→10, `run-stats` 11→10, `run-usage` 8→7, `usage-latest` 4) a different field or branch; `token-report-script` is its allowed spawn.
- **C10 ledger, procedure, conduct, machine-load, 187 → 124.** `conduct` 18→14, `machine-load` 11→9, `optimize` 14→12, `machine-load-checkouts` 4, `release` 3: each remaining test covers a different function or launcher branch, and `machine-load` keeps its real sampler.
- **C11 hooks, merge drivers, unit worktrees, 178 → 158.** Most hook files already had one test per deny or allow branch plus their one spawn (`guard-long-read`, `unit-baseline`, `sidebar`, `unit-cap`, `install` and the 2–4-test hooks unchanged; `fail-closed`'s crash branches each need a process); `unit-worktree` 26→21, `deny-run-queue` 20→16, `count-calls` 13→11, `guard-long-output` 11→9, `procedure-at-edit` 10→8, `context-threshold` 9→8, `lexicon-csv` 10→9: the rest each pin a distinct branch.
- **C12 the rest, 159 → 80.** Mostly row-per-test tables folded (`story-stage` 49→2, `retro-gate` 15→1, `step-readings` 5→1).

### D3: coverage

`npx --no-install tsx tmp/scratch/cov.ts run NAME <the 162 files>` (Node's `--experimental-test-coverage`, own-process files run apart) at `f33e0d8d8` and after the merge, compared with `cov.ts diff2`, which counts a branch lost only when a newly unreached block appears on a line that still runs (V8 omits a block whose count equals its parent's, so a count of reached entries shifts with call counts). It listed 14 entries; one was a real loss, now restored (`scripts/runner-ui/cloud-view.ts:80`, the card's *not watching* row, pinned in `runner-ui.test.ts`). The rest need no test:

- `backlog-record.ts:148`, `procedure-sections.ts:336`, `run-queue-settings.ts:379`, `run-queue-state.ts:212`, `runner-api.ts:370`, `runner-settings-commands.ts:160`, `runner-settings-import.ts:14`: each is an `export function` header line that reads 0 while its body's first line is hit 5 to 296 times.
- `scripts/hooks/procedure-at-edit.mjs` 199–202, 206–207 (`checkoutOf`'s walk-up and its git refusals): the unchanged test *takes an edit's path relative to its checkout* passes asserting each of them (git runs in the nearest folder that exists; outside a checkout; git missing). The file alone read 0 there at the base too, since the hook is both imported and spawned.
- Leaf by leaf (C1–C12, each against its own before), every line a deleted test reached was restored or shown reached by another; the three restored tests are in C4, C7 and C11's reports.
- Not a loss of this story: `backlog-store-clone.ts:165` (`opts.git ?? REAL_GIT`) went unreached on `main` with `db123d5ec`, which moved that test onto `mockGit`; `storePath`'s real lookup keeps its one real test in `backlog-store.test.ts`.

## Closed files

Every changed test file; nothing is left open.

## Clusters left

None: C13 lands with `npm run run-story -- lean-tests-trim-workflow --land`.

## Open files

None.

## Facts

- Before measures: `bd2a6d6ba` (full run, `test-times --areas`), `f33e0d8d8` (coverage, `cov-base2-*.lcov`); after: this branch.

## Decisions settled

- (1) and (2) of the Status line, each local to this story and reversible, high confidence.
