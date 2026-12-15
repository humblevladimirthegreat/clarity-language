# Handoff: lean-tests-trim-engine

**Status:** IN PROGRESS, 2026-12-15, phase 1 preflight.

## Work map

The area's 161 test files (`areaOf` gives `engine`; 1,614 top-level `test(` calls, about 258k tokens of test code), in clusters that share no file, each a leaf: a cluster's leaf edits only its own test files.

| Item | Cluster | State |
|------|---------|-------|
| D1 every area test file read and lean | C1–C9 | open |
| D2 coverage before and after, losses listed | C1–C9 (each leaf against its own before), C10 (whole area) | before taken; after open |
| D3 `test-times -- --areas` before and after | C10 | before taken; after open |
| D4 full runs with `TEST_BUDGETS=1`, no changed test warned | C10 | open |
| D5 `npm run verify -- --since main` passes | C10 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In any order (no cluster builds on another); C10 last.

- **C1 read:** `src/interpret/read.test.ts`, `read-values`, `read-reply`, `read-carried`, `read-clauses`, `read-rows`, `read-loud`, `read-degree`, `read-measure` (`.test.ts`, all under `src/interpret/`). About 35k.
- **C2 solve:** `src/interpret/solve.test.ts`, `solve-rounds`, `solve-say`, `solve-details`, `solve-fill`, `solve-claims`, `solve-fns`, `solve-existence`, `solve-replies`. About 35k.
- **C3 translate, run, cli:** `src/interpret/translate.test.ts`, `translate-clauses`, `translate-rows`, `translate-holder`, `translate-acts`, `translate-ability`, `translate-numeric`, `translate-sake`, `translate-although`, `translate-pairs`, `run`, `cli`. About 31k.
- **C4 interpret A:** `src/interpret/` `accounting`, `actions`, `ask`, `audit`, `classes`, `coverage`, `equal`, `evaluate`, `evidence`, `in-force`, `inspect-notes`, `kinds`, `labels`. About 32k.
- **C5 interpret B:** `src/interpret/` `log`, `match`, `numeric-kind`, `predicate-fns`, `reply`, `scope-report`, `standing`, `standing-orders`, `steps`, `sweep`, `topic-stretches`, `value`, `view-audit`, `view-spell`, `view`. About 32k.
- **C6 realize A:** the `src/realize/*.test.ts` files whose names sort before `m` (`ls src/realize/[a-l]*.test.ts`). About 20k.
- **C7 realize B:** the rest of `src/realize/*.test.ts` (`ls src/realize/[m-z]*.test.ts`). About 21k.
- **C8 round-trip and scripts:** `src/round-trip/*.test.ts` (5), `scripts/engine-diff.test.ts`, `engine-diff-run`, `inventory-jobs`, `realizer-tables`, `solve-rows`, `scripts/lib/class-row.test.ts`, `engine-diff-shard`, `sweep`, `trip-triage`. About 26k.
- **C9 spec, mind map, game:** `src/spec/*.test.ts` (11), `src/mind-map/*.test.ts` (6), `src/game/*.test.ts` (7). About 27k.
- **C10 the owner's close:** `npm run test-doc-reads -- --write` over the changed test files; whole-area coverage after, diffed against `cov-base.lcov`, each loss restored or listed here with why; a full `verify` with `TEST_BUDGETS=1`; `test-times -- --areas` after; `verify --since main`.

## Open files

None.

## Facts

- **Before measures**, at `d77132caa` (the story's base): `npm run test-times -- --areas` from the phase 1 baseline verify (`TEST_BUDGETS=1`): `engine 161 files, 2380 tests, 57.9 s, 26.3 s over 0.5 s`. Engine tests in that run's per-test warnings (those shown): `src/spec/check.test.ts` *runs every check on the lending spec…* 2.2 s, `scripts/lib/sweep.test.ts` *returns at once when no run is recorded* 2.1 s.
- **Coverage tool:** `tmp/scratch/cov.ts` (untracked; a later phase that lost it writes it again from this description). `npx --no-install tsx tmp/scratch/cov.ts run NAME FILE…` runs `npm test -- FILE… -- --experimental-test-coverage --test-reporter=lcov --test-reporter-destination=tmp/scratch/cov-NAME.lcov --test-coverage-include='src/**' --test-coverage-include='scripts/**' --test-coverage-exclude='**/*.test.*'` with `TEST_SHARDS=1` (the area has no `test-process: own` file, so one shard); `… diff BEFORE AFTER` prints, for each engine non-test source, the lines with hits in BEFORE and none in AFTER, and the lines that still run in AFTER with more unreached branch blocks than in BEFORE. Whole-area before: `tmp/scratch/cov-base.lcov` at `d77132caa`.
- No area test file starts git or a process of its own; `clingo` (2 files) and `doc-example-index` (4 files) are shard groups.

## Decisions settled

- **Coverage rule** (Autonomous): a branch counts as lost only when a line that still runs has more unreached blocks after than before, since V8 omits a block whose count equals its parent's and raw branch counts shift with call counts (the rule `lean-tests-trim-workflow` used). Reversible, local to this story.
- **Leaves edit only their own test files** (Autonomous): a test helper or source change a leaf needs is reported to the owner, who makes it, so no two leaves touch one file.
