**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (the same lines with one process and with four, on `main`'s examples and on a tree with a harmless entry taken out and an idle one put in): C1, open.
- D2 (a test: an unnoticed word of any fork is reported; a fork that throws fails the run and stops the others): C1, open.
- D3 (the build's job runs with the split, and a change to the fork's code runs it): C1, open.
- D4 (the job's time alone and the build's peak with nothing cached, before and after; the job table's comment): C1, open.
- D5 (`npm test` passes): C1, open.
- D6 (`npm run verify -- --since origin/main` passes): C1, open.

- C1 (D1, D2, D3, D4, D5, D6): landable. Size about 30k.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): `src/interpret/word-test.ts` (one sentence's changes apart from the whole run), `src/interpret/word-test.test.ts`, `scripts/word-test.ts` (`--jobs N`), new `scripts/lib/word-test-shard.ts` (the fork's entry and the split) with its test, new `scripts/lib/fork-job.ts` (one fork's job, stopped with the others; `childExecArgv` moves there) with its test, `scripts/lib/truth-check-shard.ts`, `scripts/truth-check.ts` and `scripts/solver-laws.ts` (its callers), `scripts/lib/engine-diff-shard.ts`, `scripts/lib/engine-diff-shard.test.ts`, `scripts/lib/forms-drill-shard.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.test.ts`, `scripts/lib/build-job-reads.json` (`npm run build-job-reads -- --write "word test"`), `scripts/lib/test-doc-reads.json`, `docs/meta/solver.md`, `docs/backlog/follow-ups.md` (the item on a truth-check share that throws).

## Open files

None.

## Facts

- Before, alone, on a machine with another story under way: 52.6 s, peak 1,990 MB, one process. 2,679 sentences, 75,636 changes tried, 1,545 unnoticed, 0 failures.
- `corpusParse` (`src/parse/corpus-parse.ts`) keeps every parse for the life of the process, and `runWordTest` parses each changed sentence through it.

## Decisions settled

1. **Where the fork code lives.** Autonomous: a module of its own that imports no solver, realizer or engine-diff code, since the build job cache keys the word test on its import closure, and `engine-diff-shard.ts` would put the realizer in it.
