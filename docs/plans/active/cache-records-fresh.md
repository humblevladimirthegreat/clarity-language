# Cache records that stay fresh

**Status:** IN PROGRESS, 2026-12-26, phase 1 done.
**Landable cut:** C1: no Done item holds whole through it; the job halves of D1, D2 and D3 do.

## Work map

- D1 (a file added to a listed folder runs it again): the job half holds (C1); the test-file half is open (C2).
- D2 (a module a started script imports since): the job half holds (C1); the test-file half is open (C2).
- D3 (`docs/meta/test-caches.md` says what a record now covers): `#build-job-cache` is done (C1); `#result-cache` is open (C2), and its last sentence is the limit the story quotes.
- D4 (`read-records` passes): its job half is gone, with the reason on `full-check.md`; its test half still fails, with 532 gaps in 15 tests (C2).
- D5 (times of a full `npm test` and `npm run build`, before and after, in the last commit): open (C3).
- D6 (`npm test` passes): open (C3).
- D7 (`verify --since origin/main` passes): open (C3).

Clusters:

- C1 (D1, D2, D3, D4): landable, committed. Each build job that runs records what it reads, and its pass is saved with that record.
- C2 (D1, D2, D3, D4): landable. A test file's key covers what its record in git cannot know.
- C3 (D5, D6, D7): landable. The times, the full checks and the landing.

## Done items that hold

None whole yet; the job halves are in the work map, shown by `scripts/lib/build-job-cache.test.ts` ("holds each run's record to that run").

## Closed files

- `scripts/lib/build-job-cache.ts`
- `scripts/lib/build-job-cache.test.ts`
- `scripts/lib/build-jobs.ts`
- `scripts/build.mjs`
- `scripts/verify.ts`
- `scripts/full-check.ts`
- `scripts/lib/claims-run.test.ts`
- `scripts/hooks/procedure-at-edit.mjs`
- `docs/meta/full-check.md`

## Clusters left

1. C2 (D1, D2, D3, D4): `scripts/lib/test-cache.ts` (`fileKeys`, `unitKeys`) and `scripts/lib/test-cache.test.ts`, `scripts/lib/doc-reads.ts` (`normalizeReads`), `scripts/test-doc-reads.ts` (`recordOne`, `main`), `scripts/lib/doc-reads-preload.cjs`, `scripts/lib/full-check-records.ts` (`testGaps` must count what the wider key covers) and its test, `docs/meta/test-caches.md#result-cache`, the readers that state what they read, then every test recorded again (`scripts/lib/test-doc-reads.json`, committed alone).
2. C3 (D5, D6, D7): no file but the story's. The time before needs the tree of `499a73cae`; the nudge `timed-pairs` says how to run old and new in turn.

## Open files

- `scripts/lib/test-cache.ts`: C1 changed only `unitKeys` (a read of a folder by its name hashes as `folder`) and `CACHE_VERSION`; C2 edits `fileKeys` and `KeyUnit`.
- `scripts/lib/doc-reads-preload.cjs`: C1 changed only its comments; C2 may log each process's main script.
- `scripts/lib/full-check-records.ts` and `scripts/lib/full-check-records.test.ts`: only tests are compared now; `testGaps` still compares record with record.
- `docs/meta/test-caches.md`: `#result-cache` is still as `main` has it.

## Facts

- Deleted: `scripts/build-job-reads.ts`, `scripts/lib/build-job-reads.json`, the npm script `build-job-reads`.
- `OPT-203` of `optimization-ledger.md` (dormant) watches `build-job-reads -- --write`, which is gone. Only the applier and the user edit the ledger, so the phase report names it.
- The parts of the key code C2 uses, in `scripts/lib/test-cache.ts`:
  - `export type KeyUnit = { name: string; entries: readonly string[]; reason?: string; reads: readonly string[]; trees?: readonly string[]; extra?: readonly string[] }`; every module of the closure of `entries` is in the key, and a blind one leaves the unit with no key.
  - `export function unitKeys(units: readonly KeyUnit[], inputs: UnitKeyInputs, graph = new Map<string, GraphNode>()): Map<string, FileKey>`
  - `export function fileKeys(tests: readonly string[], inputs: KeyInputs, graph = new Map<string, GraphNode>()): Map<string, FileKey>` makes one unit a test, `entries: [test]`, `reads: record.reads`.
- A folder a test listed already stands for every file under it (`listing: "tree"`), so the first half of D1 for a test needs a test that shows it, and no new code.
- **Recording a build job costs nothing that shows.** Each job ran plain and under the preload in turn, twice each. The CPU of the later pairs: `lint anchors` 1.3 and 1.3 s, `lint game` 6.7 and 6.0, `grammar rows` 19.6 and 20.7, `docs:publish` 218 and 209. The first plain run of each was cold, so it is left out.
- **Recording a test does cost.** A shard's files share one process, where a module or a memo loaded for one file answers the next, so a read cannot be told apart by file. Recording each alone took from 47 s to 7 minutes for each 150 files at 8 jobs, about 27 minutes for all 882 while other work ran.
- **Builds after C1,** without the test job, while a recording ran beside them: 180 s with nothing to skip, then 16 s with only `lint meta docs` run (it reads git). A job that reads a file git ignores and each build rewrites (`docs/grammar/public/cmudict.dict`, `dist/find/docs-grammar-entries.json`) is skipped from the third build on.
- **The tests' gaps on `499a73cae`,** from every test recorded again (the old and new records are `tmp/scratch/crf/tests-old.json` and `tests-new.json`, the simulation `tmp/scratch/crf/sim.mts`, which a sweep may delete): 532 gaps in 15 tests.
  - Adding the import closure of each module a record names leaves 23. Three tests then have no key and always run, since `scripts/hooks/launch.mjs` and `scripts/lib/run-bundled.mjs`, which they start, import a computed path: `scripts/hooks/launch.test.ts`, `scripts/lib/meta-docs-commands.test.ts`, `src/interpret/cli.test.ts`.
  - `normalizeReads` drops a file under a folder the test also listed, a started script too, so that script's closure would be missed. Taking the closure of every module under a listed folder leaves 52 tests with no key and closes no more gaps. Logging each process's main script (`process.argv[1]`) in the preload, and keeping it in the record as a field of its own, should name the scripts alone; it is not tried.
  - The 23 left: `scripts/lib/build-jobs.test.ts` 14 modules under `src/` and `scripts/flashcards.ts`; `scripts/hooks/bash.test.ts` two pages of `docs/meta/`; `src/forms/retie-source.test.ts` both lexicon files; `scripts/lib/backlog-decision-check.test.ts` `scripts/lib/backlog-store-version.json` (and `package.json`, which every key holds); one each for `scripts/agent-rules.test.ts` (`.claude/agents/run-merger.md`), `scripts/cheat-sheet-blocks.test.ts` (`docs/grammar/intermediate/word-reach.md`) and `scripts/lib/run-queue-reload.test.ts` (`scripts/lib/full-check-run.ts`).
- **The gap closures do not reach:** a module a test already loads starts to read a data file. The test runs then, since the module changed, but its record lacks the file. The story has the readers state such files. Two things C2 may weigh beside that, neither tried: the 15 test files marked `// test-process: own` each have a process of their own, so a full run could record them as a build records a job; and a shard could log its reads and save no pass when it read a file that no key of its files covers, which finds a new file at the first run but not one that another file of the shard has in its record.
- The full verify after C1 passed in 207 s, with every test run and every job but `lint meta docs` that the cache may skip skipped. Its result cache line says 73 of 882 test files have no key and always run; `tmp/logs/test-cache.txt` gives each reason.
- Not this story's: `src/grammar/traits.test.ts` and `src/parse/scope-profiles.test.ts` have no current record on `main`.

## Decisions settled

- **Which of the story's two designs** (autonomous, code shape; the story gives the rule): each where its measure points. Build jobs record themselves, since recording costs them nothing. Test files keep their record in git, with a wider key.
- **A job that must always run** (autonomous, code shape): the job table still states it. A job whose run shows a reason the table does not state passes, saves no key, and the build prints a `warning: build cache:` line. That took the place of the test that compared the table with the record in git.
- **The claims jobs read no page** (autonomous, code shape): their rows say `pages: "none"`, and a run that reads a page saves no key and says so. That took the place of the test that read the record in git.
