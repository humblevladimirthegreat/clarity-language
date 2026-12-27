# Cache records that stay fresh

**Status:** IN PROGRESS, 2026-12-26, phase 1.
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (a file added to a listed folder runs it again: a job in C1, a test file in C2): open.
- D2 (a module a started script imports since: a job in C1, a test file in C2): open.
- D3 (`docs/meta/test-caches.md` says what a record now covers): open, C1 for jobs, C2 for tests.
- D4 (`read-records`): open. C1 takes its job half out, since no job record is left in git; C2 makes its test half pass.
- D5 (times of a full `npm test` and `npm run build` before and after, in the last commit): open, C3.
- D6 (`npm test` passes): open, C3.
- D7 (`verify --since origin/main` passes): open, C3.

Clusters:

- C1 (D1, D2, D3, D4): landable. Each build job that runs records what it reads, and its key is saved with that record.
- C2 (D1, D2, D3, D4): landable. A test file's key also covers the import closure of each module its record names, and what a reader states.
- C3 (D5, D6, D7): landable. The times, the full checks and the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/lib/doc-reads-preload.cjs`, `scripts/lib/build-job-cache.ts` and its test, `scripts/lib/build-jobs.ts`, `scripts/build.mjs`, `scripts/verify.ts` (`sinceBuildJobs`), `scripts/lib/claims-run.test.ts`, `scripts/lib/full-check-records.ts` and its test, `scripts/full-check.ts`, `scripts/hooks/procedure-at-edit.mjs`, `package.json`; `scripts/build-job-reads.ts` and `scripts/lib/build-job-reads.json` go. Pages: `docs/meta/test-caches.md#build-job-cache`, `docs/meta/full-check.md`.
2. C2: `scripts/lib/test-cache.ts` and its test, `scripts/lib/doc-reads.ts`, `scripts/test-doc-reads.ts`, `scripts/lib/test-doc-reads.json`. Page: `docs/meta/test-caches.md#result-cache`.
3. C3: no file of its own but the story's.

## Open files

None.

## Facts

- Recording a build job costs nothing that shows: each job was run plain and under the preload in turn, twice each, and the CPU of the pairs differs by less than the noise (`lint anchors` 1.3 and 1.3 s, `grammar rows` 19.6 and 18.9, `lint game` 6.7 and 6.7).
- A test cannot record itself in a full run: the files of a shard share one process, where a module or a memo loaded for one file answers the next, so a read cannot be told apart by file. Recording a file alone starts a process for each of 882 files, which takes many times a full run.
- A listed folder in a test's record already stands for every file under it (`unitKeys`, `listing: "tree"`); in a job's it stood for its names alone.
- The preload logs the modules Node loads natively as well as those `tsx` loads.
- The page cache of `lint ageben` and the passes of the claims jobs are keyed on hashes of files, which the job reads on every run, so a run they answer still logs those files.

## Decisions settled

- **Which of the story's two designs** (autonomous, code shape; the story gives the rule): both, each where its measure points. Build jobs record themselves, since recording costs them nothing. Test files keep their record in git with a wider key, since recording each would cost many times a full run.
