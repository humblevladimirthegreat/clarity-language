# Handoff: `lean-tests-git-mocks`

**Status:** IN PROGRESS, 2026-12-12, phase 3 done. *Decided by agent:* the `cleanGit` default in `wave-active.ts` and `unit-baseline.ts`; the store's upgrade tests keep files; a test that builds no repo moves out of a file that builds one (see below).

Story: `lean-tests-git-mocks.md`; design `lean-tests.md#git-mocks`. Phases 1 and 2 moved every module that runs git onto a `GitRun` and its tests onto `mockGit`; phase 3 cut the slowest real-repo tests. What is left is D5's last 14 s, the D6 warnings below, and the landing.

## Work map

- **D1** no source spawns `git` but `scripts/lib/git-run.ts`; each module that runs git takes a `GitRun`: holds (C1 to C17).
- **D2** each test of such a module passes a `node:test` mocked `GitRun`, one real-repo test per module, no test of git's own behaviour: holds (C2 to C19), except the files C21 and C22 cut.
- **D3** the backlog store's tests open SQLite in `:memory:` unless a file is their subject: holds (C12a).
- **D4** any mocking package added is named here with why: none added; C23 records it.
- **D5** test files that build a real git repo take at most 15 s together: open, C21 and C22 (28.7 s now).
- **D6** full runs set `TEST_BUDGETS=1`; no test the story added or changed is in their per-test warnings: open, C21 and C22.
- **D7** `npm run verify -- --since main` passes: C23.

## Done items that hold

- **D1**: phase 2, `grep -rlE '(spawnSync|execFileSync|spawn|execFile|execSync|exec)\(\s*"git"'` over `scripts` and `src` finds only `git-run.ts` (and `run-queue-status.test.ts`, which runs a PATH shim it writes, no repo).
- **D2**, **D3**: phase 3 full `verify` (`TEST_BUDGETS=1`), 0 new.

## Closed files

`scripts/lib/git-run.ts`, `scripts/lib/git-mock.ts`, `scripts/lib/git-mock.test.ts`, `docs/meta/testing.md`, `scripts/lib/test-cost-allow.tsv`, and every source and test file changed on the branch (`git diff --name-only main...HEAD`), except those C21 and C22 reopen below. Phase 3 closed `scripts/lib/heavy-lock.test.ts`, the new `scripts/lib/heavy-lock-repo.test.ts`, `scripts/engine-diff.test.ts`, the new `scripts/engine-diff-run.test.ts`, `scripts/optimization-ledger.test.ts`.

## Clusters left

In order. Each file's seconds are its share of the phase-3 full run (load about 7). Measure a file alone with `npm test -- --times FILE` first: alone, every per-module real-repo test of phase 2's list ran under 0.4 s.

- **C21 snapshot and worktree tests** (D5, D6): `scripts/lib/verify-snapshot.test.ts` 3.5 s (C8; it has an allow row in `test-cost-allow.tsv` for its real verify waits) and `scripts/unit-worktree.test.ts` 2.8 s (C10): cut each to one real repo, the rest on `mockGit`; a lock-wait test that needs a real process is `lean-tests-mock-clock`'s subject, keep it. When a file's one repo serves only a test of something else (a lock wait, a spawn's wiring), move the non-git tests to a file of their own, as phase 3 did (see Decisions).
- **C22 the rest over 1 s** (D5, D6): `scripts/lib/backlog-migrate.test.ts` 4.4 s (three real repos: the dry run's fixture in `before`, the write's fixture in `before`, and the template repo of *migrateWrite on a clone with nothing to move, or with a database*; that last describe can go on `mockGit` with `rev-parse --git-common-dir` answering `.git` in a `tempCheckout`, which already has a `.git` folder); `scripts/backlog.test.ts` 2.7 s (two real repos: *backs the store up, pushed once origin takes it, and restores it into a clone with no database*, 1.1 s and in the per-test warnings, and the `done` test near line 1305; keep one); `scripts/runner-ui.test.ts` 2.7 s (at the 1500-line ceiling); `scripts/lib/token-report.test.ts` 2.0 s.
- **C23 measure and landing** (owner; D4, D5, D7): the full run with `TEST_BUDGETS=1`, the D5 measure, `npm run test-times -- --write`, the records here, then the landing. If D5 is still over 15 s, see the D5 fact below.

## Open files

None: every cluster begun is finished.

## Facts

- **Measure for D5.** *Test files that build a real git repo* are the test files that run `git init` or `git clone`, themselves or through `scripts/lib/backlog-legacy-fixture.ts` or `scripts/merge-drivers/test-repo.ts`. Their seconds come from the full run's `tmp/logs/test-times-*.json` (`files`). The script is `tmp/scratch/repo-tests.mjs` in the run worktree (`node tmp/scratch/repo-tests.mjs 1` lists each file); it sums `files` for the test files matching `grep -rlE '(git|gitIn|run)\(.{0,30}"(init|clone)"|\["(init|clone)"|backlog-legacy-fixture|merge-drivers/test-repo|\./test-repo' scripts src --include='*.test.ts' --include='*.test.mjs'`.
- **Before (D5)**, the full run of 2026-12-11 (main's `tmp/logs`): repo-building test files 37, 92.9 s. `test-times -- --areas`: `language 79 2052 50.8 38.6`, `engine 160 2334 144.5 92.5`, `learner 36 521 12.1 4.8`, `workflow 154 1982 166.3 67.0`, `tooling 110 1401 83.5 63.0`, `total 539 8290 457.2 266.0`.
- **After phase 3** (its full verify, load about 7): repo-building 36 files, 28.7 s; the largest backlog-migrate 4.4, verify-snapshot 3.5, unit-worktree 2.8, runner-ui 2.7, backlog 2.7, token-report 2.0, engine-diff 1.5, then each under 1 s. `test-times -- --areas`: `language 81 2068 27.0 20.9`, `engine 161 2341 85.0 47.0`, `learner 38 532 8.2 2.5`, `workflow 157 2008 56.9 9.2`, `tooling 114 1350 36.2 25.3`, `total 551 8299 213.4 104.9`. Suite record 368 → 213 s (`test-times.tsv`).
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
