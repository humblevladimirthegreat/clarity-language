# Handoff: lean-tests-trim-workflow

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

The area's test files are the 162 whose path `areaOf` gives as `workflow` (`git ls-files` filtered to `*.test.{ts,mjs,js}`). Each cluster is a set of whole test files, trimmed by one leaf; clusters share no file. A leaf edits only its own test files (no source, fixture or helper; `scripts/lib/test-cost-allow.tsv` and `test-doc-reads.json` are the owner's).

| Item | Cluster | State |
|------|---------|-------|
| D1 every area test file read and lean | C1–C12 | open |
| D2 tests cut by a third, or the cut explained file by file | C1–C12, then C13 | open |
| D3 coverage before and after, no line or branch lost unlisted | C1–C12 (per cluster), C13 (whole area) | open |
| D4 `test-times -- --areas` line before and after | C13 | open |
| D5 full runs with `TEST_BUDGETS=1`, no changed test in the per-test warnings | C1–C12 (`--times`), C13 | open |
| D6 `npm run verify -- --since main` passes | C13 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Each leaf: trim its files under `docs/meta/testing.md#lean-tests`, keep per-cluster coverage (C1–C12), report its test count before and after.

- **C1** (15 files, 3354 lines): `scripts/lib/backlog-store*.test.ts`.
- **C2** (9 files, 3672 lines): `scripts/backlog.test.ts`, `scripts/backlog-data.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/backlog-{commands,decide,decisions,blockers,brands,areas}.test.ts`.
- **C3** (11 files, 3315 lines): `scripts/lib/backlog-{doctor,epic-move,files,legacy,migrate,queue,record,refill,refine,snapshot,standing}.test.ts`.
- **C4** (8 files, 3278 lines): `scripts/run-queue*.test.ts`.
- **C5** (17 files, 2526 lines): `scripts/lib/run-queue-{args,blocked,branch-files,dirty,events,fable,leftover,life,lines,merge,npm-ci,procs,prompts,rebase,reload,resume,run-state}.test.ts`.
- **C6** (10 files, 2640 lines): `scripts/lib/run-queue-{settings,slots,standing,state,status,stop-later,stop-slots,stops,store,version}.test.ts`.
- **C7** (13 files, 3562 lines): `scripts/run-story.test.ts`, `scripts/lib/run-story-*.test.ts`.
- **C8** (8 files, 2921 lines): `scripts/runner-ui*.test.ts`, `scripts/lib/runner-*.test.ts`.
- **C9** (15 files, 3038 lines): `scripts/lib/{token-report*,run-stats*,run-usage,usage-*}.test.ts`.
- **C10** (13 files, 2774 lines): `scripts/lib/machine-load*.test.ts`, `scripts/lib/ledger-probe.test.ts`, `scripts/optimization-ledger.test.ts`, `scripts/optimize.test.ts`, `scripts/procedure.test.ts`, `scripts/lib/procedure-sections.test.ts`, `scripts/agent-rules.test.ts`, `scripts/conduct.test.ts`, `scripts/fold-run-state.test.ts`, `scripts/release.test.ts`.
- **C11** (25 files, 3420 lines): `scripts/hooks/*.test.ts`, `scripts/merge-drivers/*.test.ts`, `scripts/unit-worktree.test.ts`, `scripts/lib/{unit-baseline,unit-cap,wave-active}.test.ts`.
- **C12** (18 files, 1640 lines): the rest, `scripts/lib/{agent-bundle,full-runs-line,handoff-check,handoff-progress,live-log,main-commit-scan,main-commit,node-modules-sync,old-plans,phase-gate,plan-paths,push-main,reload-command,retro-gate,session-agents,step-readings,story-areas,story-stage}.test.ts`.
- **C13** (owner): merge the leaves, `npm run test-doc-reads -- --write` for the changed files, any allow rows the leaves report in `scripts/lib/test-cost-allow.tsv`, the whole-area coverage diff, the full verify with `TEST_BUDGETS=1` and the after line of `test-times -- --areas`, this handoff's tables.

## Open files

None.

## Facts

- Base commit for the "before" measures: `bd2a6d6ba`.
- Coverage tool, one-off, in the run worktree's `tmp/scratch/cov.ts`: `npx --no-install tsx <abs>/tmp/scratch/cov.ts run NAME FILE…` (from the checkout to measure; writes `tmp/scratch/cov-NAME-{plain,own}.lcov`, running the six `// test-process: own` files apart since two shards would write one lcov file), and `… cov.ts diff BEFORE AFTER` (each line and branch of the workflow area's non-test sources that BEFORE reached and AFTER does not). If `tmp/` is gone, the before measure is rerun at `bd2a6d6ba` in a scratch worktree.

## Decisions settled

None yet.
