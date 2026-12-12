# Handoff: `lean-tests-git-mocks`

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none.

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

None yet.

## Closed files

None yet.

## Clusters left

In order. C2 to C12 share no file and run as leaves; C13 and C14 call modules the earlier clusters give a `GitRun`, so they follow them.

- **C1 git-run and the mock helper** (owner): `scripts/lib/git-run.ts`; new `scripts/lib/git-mock.ts`, `scripts/lib/git-mock.test.ts`. Settles the shared shape of D1, D2.
- **C2 lone CLI respells**: `scripts/flashcards.ts`, `scripts/free-english-diff-guard.ts`, `scripts/grammar-rows.ts`, `scripts/parse-snapshot.ts`, `scripts/release.ts`, `scripts/rename-language.ts`, `scripts/test-times.ts`, `scripts/run-stats.ts`, `scripts/optimization-ledger.ts`, `scripts/verify.ts`, and their own tests where they run git.
- **C3 lone library respells**: `scripts/lib/deps.ts`, `scripts/lib/grammar-git.ts`, `scripts/lib/old-plans.ts`, `scripts/lib/run-stats-backfill.ts`, `scripts/lib/run-line.ts`, `scripts/lib/git-line-stats.ts`, `src/find/rev-parser.ts`, and their tests (`scripts/lib/run-line.test.ts`, `scripts/lib/git-line-stats.test.ts`).
- **C4 token report**: `scripts/lib/token-report-closure.ts`, `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-session-cost.ts`, `scripts/lib/token-report-story.ts`; tests `scripts/lib/token-report.test.ts`, `scripts/lib/token-report-closure.test.ts`, `scripts/lib/token-report-retro.test.ts`, `scripts/lib/token-report-session-cost.test.ts`.
- **C5 hooks and procedure**: `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/procedure-at-edit.mjs`; tests `scripts/hooks/deny-run-queue.test.ts`, `scripts/hooks/procedure-at-edit.test.ts`, `scripts/procedure.test.ts`.
- **C6 meta-docs lint**: `scripts/lib/meta-docs-code-cites.ts`, `scripts/lib/meta-docs-pages.ts`, `scripts/lib/meta-docs-tasks.ts`; test `scripts/lint-meta-docs.test.ts`.
- **C7 locks and baselines** (git only; `lean-tests-mock-clock` takes the waits): `scripts/lib/heavy-lock.mjs`, `scripts/lib/wave-active.ts`, `scripts/lib/unit-baseline.ts`; tests `scripts/lib/heavy-lock.test.ts`, `scripts/lib/wave-active.test.ts`, `scripts/lib/unit-baseline.test.ts`.
- **C8 verify records**: `scripts/lib/shared-store.ts`, `scripts/lib/verify-snapshot.ts`, `scripts/lib/verify-reuse.ts`; tests `scripts/lib/verify-snapshot.test.ts`, `scripts/lib/verify-reuse.test.ts`.
- **C9 engine-diff**: `scripts/engine-diff.ts`, `scripts/lib/engine-diff-record.ts`; test `scripts/engine-diff.test.ts`.
- **C10 unit worktrees and merge drivers**: `scripts/unit-worktree.ts`, `scripts/merge-drivers/test-repo.ts`, `scripts/merge-drivers/lib.ts`, `scripts/merge-drivers/install.mjs`; tests `scripts/unit-worktree.test.ts`, `scripts/merge-drivers/install.test.ts`, `scripts/merge-drivers/sidebar.test.ts`, `scripts/merge-drivers/lexicon-csv.test.ts`.
- **C11 legacy and migrate**: `scripts/lib/backlog-legacy-fixture.ts`, `scripts/lib/backlog-legacy.ts`, `scripts/lib/backlog-migrate.ts`; tests `scripts/lib/backlog-legacy.test.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/lib/epic-folders.test.ts`, `scripts/lib/main-commit-scan.test.ts`.
- **C12 backlog store and backlog library** (D3): `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-backup.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-store-startup.ts`, `scripts/lib/backlog-snapshot.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-areas.ts`, `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-epic-move.ts`, `scripts/lib/backlog-refill.ts`; tests `scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-store-backup.test.ts`, `scripts/lib/backlog-store-clone.test.ts`, `scripts/lib/backlog-store-startup.test.ts`, `scripts/lib/backlog-store-snapshot.test.ts`, `scripts/lib/backlog-store-cli.test.ts`, `scripts/lib/backlog-store-for.test.ts`, `scripts/lib/backlog-snapshot.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/backlog-areas.test.ts`, `scripts/lib/backlog-decide.test.ts`, `scripts/lib/backlog-epic-move.test.ts`, `scripts/lib/backlog-refill.test.ts`.
- **C13 run-story and run-queue**: `scripts/lib/main-commit.ts`, `scripts/lib/push-main.ts`, `scripts/lib/run-story-branch.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-session.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-branch-files.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-world.ts`; tests `scripts/lib/main-commit.test.ts`, `scripts/lib/push-main.test.ts`, `scripts/lib/run-story-branch.test.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/lib/run-story-land.test.ts`, `scripts/lib/run-story-launch.test.ts`, `scripts/lib/run-story-session.test.ts`, `scripts/lib/run-story-watch.test.ts`, `scripts/lib/run-queue-procs.test.ts`, `scripts/lib/run-queue-branch-files.test.ts`, `scripts/lib/run-queue-dirty.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/run-story.test.ts`.
- **C14 the CLIs over them**: `scripts/backlog.ts`, `scripts/runner-ui.ts`, `scripts/lib/runner-status.ts`; tests `scripts/backlog.test.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.test.ts`.
- **C15 docs, measure and landing** (owner): `docs/meta/testing.md` (`#lean-tests`: name `git-mock.ts`), the records of D4, D5, D6 and D7 here, `npm run test-times -- --write` and its `scripts/lib/test-times.tsv`.

## Open files

None yet.

## Facts

- **Measure for D5.** *Test files that build a real git repo* are the test files that run `git init` or `git clone`, themselves or through `scripts/lib/backlog-legacy-fixture.ts` or `scripts/merge-drivers/test-repo.ts`. Their seconds come from the full run's `tmp/logs/test-times-*.json` (`files`).
- **Full runs** set `TEST_BUDGETS=1`: the phase-1 baseline ran as `TEST_BUDGETS=1 npm run verify -- --baseline --reuse --snapshot`.

## Decisions settled

- **Scope of *source* in D1** (autonomous, following the story): every non-test file under `scripts/` and `src/`, test fixtures (`backlog-legacy-fixture.ts`, `test-repo.ts`) included. A test file builds its one real repo through `git-run.ts` too.
- **How a module takes its `GitRun`** (autonomous, code shape): an optional last parameter or deps field that defaults to the real `git` (or `gitRaw`), so callers outside the cluster need no change.
- **Binary output** (autonomous, code shape): `git archive` writes its tar with `-o FILE` through `gitRaw`, so `git-run.ts` gains no Buffer form.
- **Existing hand-written fakes** (autonomous, code shape): a fixture's fake git (`run-queue-world.ts`, `run-story-watch-fakes.ts`) is wrapped in `mock.fn` where it is handed over as a `GitRun`; its answers stay.
