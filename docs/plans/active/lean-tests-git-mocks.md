# Handoff: `lean-tests-git-mocks`

**Status:** IN PROGRESS, 2026-12-12, phase 2 done. *Decided by agent:* the `cleanGit` default in `wave-active.ts` and `unit-baseline.ts`; the store's upgrade tests keep files (see below).

Story: `lean-tests-git-mocks.md`; design `lean-tests.md#git-mocks`. Phases 1 and 2 moved every module that runs git onto a `GitRun` and its tests onto `mockGit`; what is left is test time (D5, D6) and the landing.

## Work map

- **D1** no source spawns `git` but `scripts/lib/git-run.ts`; each module that runs git takes a `GitRun`: holds (C1 to C17).
- **D2** each test of such a module passes a `node:test` mocked `GitRun`, one real-repo test per module, no test of git's own behaviour: holds (C2 to C17), except the files C18 cuts.
- **D3** the backlog store's tests open SQLite in `:memory:` unless a file is their subject: holds (C12a).
- **D4** any mocking package added is named here with why: none added; C20 records it.
- **D5** test files that build a real git repo take at most 15 s together: open, C18 and C19 (62.2 s now).
- **D6** full runs set `TEST_BUDGETS=1`; no test the story added or changed is in their per-test warnings: open, C18.
- **D7** `npm run verify -- --since main` passes: C20.

## Done items that hold

- **D1**: phase 2, `grep -rlE '(spawnSync|execFileSync|spawn|execFile|execSync|exec)\(\s*"git"'` over `scripts` and `src` finds only `git-run.ts` (and `run-queue-status.test.ts`, which runs a PATH shim it writes, no repo).
- **D2**, **D3**: phase 2 full `verify`, 0 new.

## Closed files

`scripts/lib/git-run.ts`, `scripts/lib/git-mock.ts`, `scripts/lib/git-mock.test.ts`, `docs/meta/testing.md`, and every source and test file changed on the branch (`git diff --name-only main...HEAD`), except those C18 and C19 reopen below.

## Clusters left

In order.

- **C18 over-budget tests the story changed** (D6, D5): each test below was in the phase-2 full run's per-test warnings (`tmp/logs/test-cost.txt`, budget 0.5 s; the machine at load about 8). Bring each under 0.5 s, or cut it: one real repo per module, built once per file in a `before` where several tests share it, the rest on `mockGit`.
  - `scripts/lib/backlog-migrate.test.ts` (8.3 s file; C11): six real-repo tests at 0.5 to 0.9 s (*when a step fails after the commit*, *when a view reads differently…*, *when git refuses the commit…* twice, *deletes it on disk…*): one real repo, the rest mocked (`migrateToStore(root, { git })` now finds the store through its git too).
  - `scripts/engine-diff.test.ts` (6.0 s; C9): *records a round-trip text's realized spelling and gloss* 5.8 s (engine work, not git: mock what it builds or narrow its input), and three lock-wait tests 0.8 to 1.9 s (lock waits: real processes are `lean-tests-mock-clock`'s subject; keep one).
  - `scripts/optimization-ledger.test.ts`: *passes --check on the live ledger against real git* 1.6 s reads this checkout's history, against `testing.md#lean-tests` (*no live state*): mock it.
  - `scripts/backlog.test.ts`: *moves the files into a store with `--write`…* 1.4 s (now mockable: `migrateWrite` takes the CLI's git).
  - `scripts/lint-meta-docs.test.ts` *stamps each registered rule's findings…* 1.2 s; `scripts/lib/unit-baseline.test.ts` *a scoped read in the unit waits…* 1.1 s; `scripts/run-story.test.ts` *with a fake routine, pushes run/<id>…* 1.1 s; `scripts/lib/run-story-land.test.ts` 0.8 s, `scripts/lib/push-main.test.ts` 0.7 s, `scripts/lib/run-story-branch.test.ts` 0.7 s, `scripts/lib/run-story-deps.test.ts` 0.6 s, `scripts/lib/backlog-store-cli.test.ts` *prints next --explain…* 0.7 s: each is its module's one real-repo test; make its repo cheaper (fewer commits, no clone where a bare `init` serves) or measure it alone first, as the load may account for it.
- **C19 heavy-lock without a repo** (D5): `scripts/lib/heavy-lock.test.ts` is 17.1 s of the 62.2 s, from real processes waiting on the lock (`lean-tests-mock-clock`'s subject), but it counts toward D5 only because it builds a repo (~418) for `heavyLockPath`'s `git rev-parse`. `heavyLockPath(root, env, run = cleanGit.git)` takes a GitRun; `holdHeavyLock(root, { shared })` and `holdRecallLock` (`scripts/lib/heavy-lock.mjs:317`, `:330`, types in `heavy-lock.d.mts`) do not. Give them an optional `run` (or a lock-path override), have the test's child script pass a GitRun answering the git folder, and keep the module's one real-repo test in a file of its own or as the one test that builds it. Then `verify-snapshot.test.ts` 4.8 s and `unit-worktree.test.ts` 3.8 s are the next largest (C8, C10): cut each to one real repo if over 1 s.
- **C20 measure and landing** (owner; D4, D5, D7): the full run with `TEST_BUDGETS=1`, the D5 measure, `npm run test-times -- --write` and `scripts/lib/test-times.tsv`, the records here, then the landing.

## Open files

None: every cluster begun is finished.

## Facts

- **Measure for D5.** *Test files that build a real git repo* are the test files that run `git init` or `git clone`, themselves or through `scripts/lib/backlog-legacy-fixture.ts` or `scripts/merge-drivers/test-repo.ts`. Their seconds come from the full run's `tmp/logs/test-times-*.json` (`files`). The script is `tmp/scratch/repo-tests.mjs` in the run worktree (`node tmp/scratch/repo-tests.mjs 1` lists each file); it sums `files` for the test files matching `grep -rlE '(git|gitIn|run)\(.{0,30}"(init|clone)"|\["(init|clone)"|backlog-legacy-fixture|merge-drivers/test-repo|\./test-repo' scripts src --include='*.test.ts' --include='*.test.mjs'`.
- **Before (D5)**, the full run of 2026-12-11 (main's `tmp/logs`): repo-building test files 37, 92.9 s. `test-times -- --areas`: `language 79 2052 50.8 38.6`, `engine 160 2334 144.5 92.5`, `learner 36 521 12.1 4.8`, `workflow 154 1982 166.3 67.0`, `tooling 110 1401 83.5 63.0`, `total 539 8290 457.2 266.0`.
- **After phase 2** (its full verify, load about 8): repo-building 36 files, 62.2 s; the largest heavy-lock 17.1, backlog-migrate 8.3, engine-diff 6.0, verify-snapshot 4.8, unit-worktree 3.8, backlog 2.9, runner-ui 2.4. `test-times -- --areas`: `language 80 2066 30.3 23.6`, `engine 160 2341 104.2 58.0`, `learner 38 532 10.4 3.5`, `workflow 157 1989 76.9 22.6`, `tooling 113 1350 48.5 33.6`, `total 548 8278 270.3 141.3`.
- **D4:** no package added.
- **Exports:** `git-run.ts`: `GitResult`, `GitRun`, `GitInputRun`, `git`, `gitRaw`, `gitInput`, `classifyGit`, `GIT_LOCATION_VARS`, `GitEnv`, `gitWithEnv(env) → { git, gitRaw, gitInput }`, `cleanGit`. `git-mock.ts`: `mockGit(answers, fallback?)` (longest whole-word key; string = stdout; no answer throws), `gitFail(out, reason?)`, `gitCalls(mock)`, `GitMock`. A mocked string answer is not trimmed, as `git` would trim it. `backlog-snapshot.ts`: `SnapshotGit = { run, input }`.
- **Phase-2 signatures** (all optional, default the real git): `storePath(cwd, run)` (trims itself); `storeFor(root, { readOnly?, git? })`; `upgradeDryRun(root, { git? })`; `prepareStore(root, { git?: SnapshotGit, … })`; `migrateToStore(root, { git? })` (its `storePath` too); `firstCommit(root, file, follow, run)`; `NextOptions.git`; `lastEdits(root, dirs, run)`; `firstAdded(root, rels, run)`; `refineReport(backlog, ledgerFile?, run)`; `RefillOptions.git`; `launchBlock(root, backlog, id, opts, git)`; `cloudDeps(…, git?)`; `runAgent(launch, run?)`; `makeWorktree(…, start, run)`; `runnerStatus({ git? })`; `runner-ui.ts` `Deps.git`; `scripts/backlog.ts` `run`/`runArgs`/`runCommand(…, git)` and `migrationViews(path, at, env, git)`; `runProcedure(args, root, run)`; `token-report.mjs` `io.git`/`io.gitRaw`/`io.gitInput`; `RetroInput.git`.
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
- **`snapshotGit` in `scripts/backlog.ts`** (autonomous, code shape): the real trimmed `git` maps to `gitRaw` for the snapshot, since `cat-file --batch` parsing needs the untrimmed output.
