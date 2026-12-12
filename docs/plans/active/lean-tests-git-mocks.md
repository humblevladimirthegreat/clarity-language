# Handoff: `lean-tests-git-mocks`

**Status:** IN PROGRESS, 2026-12-12, phase 4 done, Definition of Done holds (the user read D5 as (b) and D6 as (a)). *Decided by agent:* the `cleanGit` default in `wave-active.ts` and `unit-baseline.ts`; the store's upgrade tests keep files; a test that builds no repo moves out of a file that builds one (see below).

Story: `lean-tests-git-mocks.md`; design `lean-tests.md#git-mocks`. Phases 1 and 2 moved every module that runs git onto a `GitRun` and its tests onto `mockGit`; phases 3 and 4 cut the slowest real-repo tests. What is left turns on the two decisions below, then the landing.

## Work map

- **D1** no source spawns `git` but `scripts/lib/git-run.ts`; each module that runs git takes a `GitRun`: holds (C1 to C17).
- **D2** each test of such a module passes a `node:test` mocked `GitRun`, one real-repo test per module, no test of git's own behaviour: holds (C2 to C22).
- **D3** the backlog store's tests open SQLite in `:memory:` unless a file is their subject: holds (C12a).
- **D4** any mocking package added is named here with why: none added; holds.
- **D5** test files that build a real git repo take at most 15 s together, read as 30 % of the before figure at this measure (27.9 s): 26.1 s at load about 9 in the last full run; holds.
- **D6** full runs set `TEST_BUDGETS=1`; a story test in their per-test warnings is only a module's one real-repo test, under 0.5 s alone: holds (C24 put backlog's backup/restore on a mocked git).
- **D7** the full `TEST_BUDGETS=1 npm run verify`: 0 new since the baseline (`lint ageben` fails on the baseline only); the runner checks `--since main` after its rebase.

## Done items that hold

- **D1**: phase 2, `grep -rlE '(spawnSync|execFileSync|spawn|execFile|execSync|exec)\(\s*"git"'` over `scripts` and `src` finds only `git-run.ts` (and `run-queue-status.test.ts`, which runs a PATH shim it writes, no repo).
- **D2**, **D3**, **D4**: phase 4 full `verify` (`TEST_BUDGETS=1`), PASS, 0 new.

## Closed files

`scripts/lib/git-run.ts`, `scripts/lib/git-mock.ts`, `scripts/lib/git-mock.test.ts`, `docs/meta/testing.md`, `scripts/lib/test-cost-allow.tsv`, and every source and test file changed on the branch (`git diff --name-only main...HEAD`). Phase 4 closed `scripts/lib/verify-snapshot.test.ts`, the new `scripts/lib/verify-snapshot-repo.test.ts`, `scripts/unit-worktree.test.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/lib/token-report.test.ts`, the new `scripts/lib/token-report-script.test.ts`; `scripts/backlog.test.ts` is closed but for C24's backup test if decision 2 takes (a).

## Clusters left

In order; C24's shape waits on the decisions.

- **C24 what the decisions leave** (D5, D6). Decision 1 (a): cut the files below 15 s at this measure, starting from the list in *Facts*. Decision 2 (a): `scripts/backlog.test.ts`'s *backs the store up, pushed once origin takes it, and restores it into a clone with no database* (near line 1190) onto a mocked git, which needs `scripts/backlog.ts`'s `snapshotGit` (near line 1328) to take its `input` from the caller (`backlog.ts` is at the 1500-line ceiling); its real clone is already `backlog-store-backup.test.ts`'s *a store's backup and restore in a real clone*. Under (b) of both, C24 is empty.
- **C25 measure and landing** (owner; D5, D7): a full run with `TEST_BUDGETS=1` when C24 changed a test, the D5 measure, `npm run test-times -- --write`, the records here, then the landing.

## Open files

None: every cluster begun is finished.

## Facts

- **After C24** (the last full verify, `TEST_BUDGETS=1`, load about 9, the suite 232 s against the 177 s record): repo-building 34 files, 26.1 s; the largest unit-worktree 6.8, then lint-meta-docs 1.5, unit-baseline 1.3. `test-times -- --areas`: `language 81 2069 31.1 23.5`, `engine 161 2349 90.5 45.6`, `learner 38 533 8.0 1.5`, `workflow 158 1971 59.1 19.5`, `tooling 116 1360 43.4 30.2`, `total 554 8282 232.0 120.3`. Story tests in the per-test warnings: lint-meta-docs 1.1, unit-baseline 1.0, run-story-land 0.7, backlog-store-backup's real clone 0.6, each its module's one real-repo test and with no warning when its file runs alone; engine-diff's lock waits (`lean-tests-mock-clock`'s subject). backlog's backup/restore runs on `objectGit` in `scripts/backlog.test.ts`, a mock holding the snapshot's objects by sha-1; `snapshotGit` takes a mocked `input` carried on the CLI's `GitRun`.
- **Measure for D5.** *Test files that build a real git repo* are the test files that run `git init` or `git clone`, themselves or through `scripts/lib/backlog-legacy-fixture.ts` or `scripts/merge-drivers/test-repo.ts`. Their seconds come from the full run's `tmp/logs/test-times-*.json` (`files`). The script is `tmp/scratch/repo-tests.mjs` in the run worktree (`node tmp/scratch/repo-tests.mjs 1` lists each file); it sums `files` for the test files matching `grep -rlE '(git|gitIn|run)\(.{0,30}"(init|clone)"|\["(init|clone)"|backlog-legacy-fixture|merge-drivers/test-repo|\./test-repo' scripts src --include='*.test.ts' --include='*.test.mjs'`.
- **Before (D5)**, the full run of 2026-12-11 (main's `tmp/logs`): repo-building test files 37, 92.9 s. `test-times -- --areas`: `language 79 2052 50.8 38.6`, `engine 160 2334 144.5 92.5`, `learner 36 521 12.1 4.8`, `workflow 154 1982 166.3 67.0`, `tooling 110 1401 83.5 63.0`, `total 539 8290 457.2 266.0`.
- **After phase 3** (its full verify, load about 7): repo-building 36 files, 28.7 s; the largest backlog-migrate 4.4, verify-snapshot 3.5, unit-worktree 2.8, runner-ui 2.7, backlog 2.7, token-report 2.0, engine-diff 1.5, then each under 1 s. `test-times -- --areas`: `language 81 2068 27.0 20.9`, `engine 161 2341 85.0 47.0`, `learner 38 532 8.2 2.5`, `workflow 157 2008 56.9 9.2`, `tooling 114 1350 36.2 25.3`, `total 551 8299 213.4 104.9`. Suite record 368 → 213 s (`test-times.tsv`).
- **After phase 4** (its full verify, load about 9): repo-building 34 files, 18.4 s; the largest backlog-migrate 4.0, unit-worktree 2.8, engine-diff 1.3, token-report-script 1.1, runner-status 1.0, then unit-baseline, procedure-at-edit, lint-meta-docs, run-story-land, backlog-legacy 0.8 to 0.9, each other under 0.6. `test-times -- --areas`: `language 81 2068 20.5 15.3`, `engine 161 2341 69.7 40.4`, `learner 38 532 6.4 1.4`, `workflow 158 2010 47.8 10.4`, `tooling 115 1351 32.9 23.1`, `total 553 8302 177.3 90.5`. Suite record 213 → 177 s. verify-snapshot, runner-ui and backlog left the measure (no repo of their own now but backlog's backup test; see the phase-4 moves).
- **Story tests in phase 4's per-test warnings** (`tmp/logs/test-cost.txt`): `backlog.test.ts` backup/restore 1.1 s; `lint-meta-docs.test.ts` 0.6, `run-story-land.test.ts` 0.6, `backlog-snapshot.test.ts` 0.5: each its module's one real-repo test, under 0.4 s alone; `engine-diff.test.ts` lock waits 1.1 and 0.6 s (`lean-tests-mock-clock`'s subject).
- **Phase-4 moves:** verify-snapshot's spawned lock tests run their probe on `mockGit` in a checkout that is no repo (HEAD from a `HEAD` file, a commit's worktree a copy of `commits/<head>/`); its one real-repo test is `scripts/lib/verify-snapshot-repo.test.ts`. unit-worktree's two script runs are one spawn (the lock test). runner-ui's refill test, backlog's first `done` test and backlog-migrate's *nothing to move* describe run on `mockGit`. token-report's spawn is `scripts/lib/token-report-script.test.ts`, with the allow row moved to it.
- **D5's measure against the story's figure.** The story's *50 s at the epic's measure* counted 12 files; the measure here counts 36 (every file that runs `git init` or `git clone`, fixtures included), 92.9 s before. 15 s is 30 % of 50 s, and 30 % of 92.9 s is 27.9 s. If C21 and C22 cannot bring this measure to 15 s, the owner states both figures and parks on the reading for the user, rather than landing on its own reading.
- **Story tests in phase 3's per-test warnings** (`tmp/logs/test-cost.txt`): `backlog.test.ts` backup/restore 1.1 s (C22); `engine-diff.test.ts` three lock waits, 1.2, 0.6, 0.6 s (not changed by the story but for the repo helper of their `before`: `lean-tests-mock-clock`'s subject); `lint-meta-docs.test.ts`, `unit-baseline.test.ts`, `run-story-land.test.ts`, `verify-reuse.test.ts` 0.6 s each and `run-queue-version.test.ts` 0.7 s: each its module's one real-repo test, under 0.4 s alone.
- **After phase 2** (its full verify, load about 8): repo-building 36 files, 62.2 s; the largest heavy-lock 17.1, backlog-migrate 8.3, engine-diff 6.0, verify-snapshot 4.8, unit-worktree 3.8, backlog 2.9, runner-ui 2.4. `test-times -- --areas`: `language 80 2066 30.3 23.6`, `engine 160 2341 104.2 58.0`, `learner 38 532 10.4 3.5`, `workflow 157 1989 76.9 22.6`, `tooling 113 1350 48.5 33.6`, `total 548 8278 270.3 141.3`.
- **D4:** no package added.
- **Exports:** `git-run.ts`: `GitResult`, `GitRun`, `GitInputRun`, `git`, `gitRaw`, `gitInput`, `classifyGit`, `GIT_LOCATION_VARS`, `GitEnv`, `gitWithEnv(env) → { git, gitRaw, gitInput }`, `cleanGit`. `git-mock.ts`: `mockGit(answers, fallback?)` (longest whole-word key; string = stdout; no answer throws), `gitFail(out, reason?)`, `gitCalls(mock)`, `GitMock`. A mocked string answer is not trimmed, as `git` would trim it. `backlog-snapshot.ts`: `SnapshotGit = { run, input }`.
- **Phase-2 signatures** (all optional, default the real git): `storePath(cwd, run)` (trims itself); `storeFor(root, { readOnly?, git? })`; `upgradeDryRun(root, { git? })`; `prepareStore(root, { git?: SnapshotGit, … })`; `migrateToStore(root, { git? })` (its `storePath` too); `firstCommit(root, file, follow, run)`; `NextOptions.git`; `lastEdits(root, dirs, run)`; `firstAdded(root, rels, run)`; `refineReport(backlog, ledgerFile?, run)`; `RefillOptions.git`; `launchBlock(root, backlog, id, opts, git)`; `cloudDeps(…, git?)`; `runAgent(launch, run?)`; `makeWorktree(…, start, run)`; `runnerStatus({ git? })`; `runner-ui.ts` `Deps.git`; `scripts/backlog.ts` `run`/`runArgs`/`runCommand(…, git)` and `migrationViews(path, at, env, git)`; `runProcedure(args, root, run)`; `token-report.mjs` `io.git`/`io.gitRaw`/`io.gitInput`; `RetroInput.git`.
- **Phase-3 moves:** heavy-lock's one real-repo test (*heavy lock path in a real repository*) is `scripts/lib/heavy-lock-repo.test.ts`; its npm ci tests set `HEAVY_LOCK_PATH` to a lock file in their folder, which is no repo. engine-diff's two `runEngines` tests are `scripts/engine-diff-run.test.ts`, with an allow row (its child processes). `lean-tests-mock-clock.md` names `engine-diff.test.ts` for its lock waits, which stay there.
- **Size ceilings:** `scripts/backlog.ts` and `scripts/runner-ui.test.ts` are at exactly 1500 lines.
- **Leaf brief:** `tmp/scratch/leaf-brief.md` in the run worktree. Never tell a leaf to run `scripts/npm-ci.mjs`. A leaf does not commit `test-doc-reads.json`; the owner runs `npm run test-doc-reads -- --write FILE…` after the merges.
- **Full runs** set `TEST_BUDGETS=1` (phase 2: `TEST_BUDGETS=1 npm run verify`).

## Decisions settled

- **Scope of *source* in D1** (autonomous, following the story): every non-test file under `scripts/` and `src/`, test fixtures included. A test file builds its one real repo through `git-run.ts` too.
- **How a module takes its `GitRun`** (autonomous, code shape): an optional last parameter or deps field that defaults to the real `git` (or `gitRaw`).
- **Binary output** (autonomous, code shape): `git archive` writes its tar with `-o FILE` through `gitRaw`.
- **Existing hand-written fakes** (autonomous, code shape): a fixture's fake git (`run-queue-world.ts`, `run-story-watch-fakes.ts`) is wrapped in `mock.fn`; its answers stay.
- **`cleanGit` default in `wave-active.ts` and `unit-baseline.ts`** (review later, code shape): their `worktree list` and `rev-parse HEAD` drop the location vars too; it differs only inside a git hook.
- **`textMerge`** (autonomous): `git merge-file` writes into `%A` and is read back.
- **Store upgrade tests keep files** (autonomous, D3): `upgradeStore` upgrades a file in place, so the file is their subject.
- **A test that builds no repo moves out of a file that builds one** (review later, test layout): engine-diff's engine runs (5.8 s) and heavy-lock's lock tests counted toward D5 only because their file built a repo for another test; the module's one real-repo test, or the tests that need no repo, go to a file of their own, so D5 measures git's cost.
- **Live ledger check** (autonomous, D2): `optimization-ledger.test.ts` checks the live ledger's shape with `commitExists: () => true`; this checkout's history is live state (`testing.md#lean-tests`).
- **`snapshotGit` in `scripts/backlog.ts`** (autonomous, code shape): the real trimmed `git` maps to `gitRaw` for the snapshot, since `cat-file --batch` parsing needs the untrimmed output.

## Decisions for the user

1. **D5's reading.** The measure here (every test file that runs `git init` or `git clone`, fixtures included: 37 files, 92.9 s before) is 18.4 s after phase 4. The story's *15 s (50 s at the epic's measure)* is 30 % of 50 s, and 30 % of 92.9 s is 27.9 s.
   - (a) 15 s at this measure: another phase cuts about 3.5 s more, from backlog-migrate (two real fixture repos, 4.0 s), unit-worktree (one repo and one spawn, 2.8 s) and the files near 1 s, each down to its module's one cheap real-repo test.
   - (b) 30 % of the before figure at this measure, 27.9 s: D5 holds at 18.4 s.
   **Recommendation:** (b), medium confidence: the story's 15 s was 30 % of a 12-file measure, and full-run seconds move with the machine's load (about 9 here).
2. **D6's reading.** Of the story's tests, `backlog.test.ts`'s backup/restore (1.1 s) and three modules' one real-repo tests (0.5 to 0.6 s, under 0.4 s alone) are in the per-test warnings of a full run at load 9.
   - (a) a module's one real-repo test may show when it is under 0.5 s alone; backlog's backup/restore goes onto a mocked git (C24), since its real clone is `backlog-store-backup.test.ts`'s.
   - (b) all of them may show.
   - (c) every one must leave the warnings: (a), plus allow rows or further cuts for the three.
   **Recommendation:** (a), medium confidence: D2 keeps one real-repo test a module, and their cost alone is under budget.
