# Handoff: `lean-tests-git-mocks`

**Status:** IN PROGRESS, 2026-12-12, phase 1 done. *Decided by agent:* the `cleanGit` default in `wave-active.ts` and `unit-baseline.ts` (see below).

Story: `lean-tests-git-mocks.md`; design `lean-tests.md#git-mocks`. The story's size (2) is far below its work: about 40 sources and 50 test files move onto a mocked `GitRun`, so the module clusters run as leaves.

## Work map

- **D1** no source spawns `git` but `scripts/lib/git-run.ts`; each module that runs git takes a `GitRun`: C1, then C2 to C14. Open.
- **D2** each test of such a module passes a `node:test` mocked `GitRun`, one real-repo test per module, no test of git's own behaviour: C2 to C14. Open.
- **D3** the backlog store's tests open SQLite in `:memory:` unless a file is their subject: C10. Open.
- **D4** any mocking package added is named here with why: C15 (records *none* unless a leaf adds one). Open.
- **D5** test files that build a real git repo take at most 15 s together; before and after `test-times -- --areas` lines here: C15. Open.
- **D6** full runs set `TEST_BUDGETS=1`; no test the story added or changed is in their per-test warnings: C15. Open.
- **D7** `npm run verify -- --since main` passes: C15. Open.

## Done items that hold

None fully: C1 to C11 hold D1 and D2 for their modules (phase 1, `verify` 0 new).

## Closed files

`scripts/lib/git-run.ts`, `scripts/lib/git-mock.ts`, `scripts/lib/git-mock.test.ts`, and every file C2 to C11 listed in the preflight map (`git log 6d50f91c6^..HEAD --name-only`), except those reopened below.

## Clusters left

In order; C12 first, since C13 and C14 call its modules.

- **C12 backlog store and library** (D1, D2, D3): `scripts/lib/backlog-store.ts` (`storePath` runs git with no GitRun parameter), `scripts/lib/backlog-store-backup.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-store-startup.ts`, `scripts/lib/backlog-snapshot.ts`, `scripts/lib/backlog.ts` (`firstCommit` spawns git itself, ~517), `scripts/lib/backlog-refine.ts` (~28 spawns git), `scripts/lib/backlog-areas.ts`, `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-epic-move.ts`, `scripts/lib/backlog-refill.ts`; their tests as in the preflight map (`backlog-store*.test.ts`, `backlog-snapshot.test.ts`, `backlog.test.ts`, `backlog-refine.test.ts`, `-areas`, `-decide`, `-epic-move`, `-refill`). Too big for one leaf: split store (D3) from library.
- **C13 run-story and run-queue** (D1, D2): files as in the preflight map: `main-commit`, `push-main`, `run-story-branch`, `-deps`, `-land`, `-launch`, `-session`, `-watch-fakes`, `run-queue-procs`, `-branch-files`, `-dirty`, `-world` and their tests, `scripts/run-story.test.ts`, `scripts/lib/run-queue-version.test.ts`.
- **C14 the CLIs over them** (D1, D2): `scripts/backlog.ts`, `scripts/runner-ui.ts`, `scripts/lib/runner-status.ts`; tests `scripts/backlog.test.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.test.ts`.
- **C16 leftovers in closed files** (D2, D5): `scripts/procedure.ts` passes `loadMetaPages`'s new GitRun so `scripts/procedure.test.ts` mocks git; a mocked `git show` test of `gitTextAt` in `scripts/lib/token-report-clusters.test.ts`; a mocked test of `token-report-story.ts`'s `run`; `scripts/lib/token-report.test.ts` and `scripts/lib/token-report-retro.test.ts` still build real repos through the CLI, cut to one each; mocked tests for the C2 CLIs' git paths where a test file exists (`grammar-rows`, `verify`).
- **C15 docs, measure and landing** (owner; D4, D5, D6, D7): `docs/meta/testing.md` (`#lean-tests`: name `git-mock.ts`), the records here, `npm run test-times -- --write` and `scripts/lib/test-times.tsv`.

## Open files

None: every cluster begun is finished.

## Facts

- **Measure for D5.** *Test files that build a real git repo* are the test files that run `git init` or `git clone`, themselves or through `scripts/lib/backlog-legacy-fixture.ts` or `scripts/merge-drivers/test-repo.ts`. Their seconds come from the full run's `tmp/logs/test-times-*.json` (`files`).
- **Before (D5)**, the full run of 2026-12-11 (main's `tmp/logs`): repo-building test files 37, 92.9 s. `test-times -- --areas`: `language 79 2052 50.8 38.6`, `engine 160 2334 144.5 92.5`, `learner 36 521 12.1 4.8`, `workflow 154 1982 166.3 67.0`, `tooling 110 1401 83.5 63.0`, `total 539 8290 457.2 266.0`.
- **After phase 1** (its full verify, a machine at load about 16): repo-building 38 files, 104.7 s; `workflow 156 2017 170.2 81.5`, `tooling 113 1350 48.8 34.9`, `total 547 8306 337.5 185.9`. The real-repo time left is mostly the C12 to C14 files and the waits `lean-tests-mock-clock` takes.
- **The measure script** (`tmp/scratch/repo-tests.mjs` in the run worktree): sums `files` over `tmp/logs/test-times-*.json` for test files matching `grep -rlE '(git|gitIn|run)\(.{0,30}"(init|clone)"|\["(init|clone)"|backlog-legacy-fixture|merge-drivers/test-repo|\./test-repo' scripts src --include='*.test.ts' --include='*.test.mjs'`.
- **D4:** no package added so far.
- **New exports:** `git-run.ts`: `GitInputRun`, `GIT_LOCATION_VARS`, `GitEnv`, `gitWithEnv(env) → { git, gitRaw, gitInput }`, `cleanGit`. `git-mock.ts`: `mockGit(answers, fallback?)` (longest whole-word key; string = stdout; no answer throws), `gitFail(out, reason?)`, `gitCalls(mock)`, `GitMock`. `shared-store.ts`: `STORE_GIT` (= `cleanGit.gitRaw`). A mocked string answer is not trimmed, as `git` would trim it.
- **Leaf brief:** `tmp/scratch/leaf-brief.md` in the run worktree. Never tell a leaf to run `scripts/npm-ci.mjs` (no `--help`: it runs `npm ci` and empties the shared node_modules). A leaf does not run `test-doc-reads --write`; the owner does after the merge.
- **Full runs** set `TEST_BUDGETS=1`: the phase-1 baseline ran as `TEST_BUDGETS=1 npm run verify -- --baseline --reuse --snapshot`.

## Decisions settled

- **Scope of *source* in D1** (autonomous, following the story): every non-test file under `scripts/` and `src/`, test fixtures (`backlog-legacy-fixture.ts`, `test-repo.ts`) included. A test file builds its one real repo through `git-run.ts` too.
- **How a module takes its `GitRun`** (autonomous, code shape): an optional last parameter or deps field that defaults to the real `git` (or `gitRaw`), so callers outside the cluster need no change.
- **Binary output** (autonomous, code shape): `git archive` writes its tar with `-o FILE` through `gitRaw`, so `git-run.ts` gains no Buffer form.
- **Existing hand-written fakes** (autonomous, code shape): a fixture's fake git (`run-queue-world.ts`, `run-story-watch-fakes.ts`) is wrapped in `mock.fn` where it is handed over as a `GitRun`; its answers stay.
- **`cleanGit` default in `wave-active.ts` and `unit-baseline.ts`** (review later, code shape): their `worktree list` and `rev-parse HEAD` now drop the location vars too, as their `heavyLockPath` calls did; it differs only inside a git hook.
- **`textMerge`** (autonomous): `git merge-file` writes into `%A` and is read back, since a failed `GitResult` trims the conflicted stdout.
