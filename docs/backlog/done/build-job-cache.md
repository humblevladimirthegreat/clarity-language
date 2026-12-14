---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "learner"
  ]
}
---
Give the build's jobs a result cache like the one `npm test` has: `scripts/build.mjs` skips a job whose inputs are unchanged since it last passed. Run the two type-checker lints in one process over one program, and narrow `lint ageben`'s page-cache code key to what its code imports.

**Design authority:** this story.

### Why

A full verify measured on 2026-12-14 (12 cores, 31 GB, every test file run): the build took 95 s and peaked at 9.8 GB. Its critical path is `docs:publish` (91 s, 3.3 GB, of which `vitepress build` is 86 s and 3 GB), with `test` (88 s) beside it. Alone, `docs:publish` takes 35 s and a parser shard's startup about 5 s. In the build they take about 90 s and about 37 s, because about 30 jobs start at once and saturate the CPU for the first 25 s. So a job the build skips saves its own time and memory, and also speeds up the jobs left.

Today only `npm test` (`scripts/lib/test-cache.ts`), `tsc` (incremental), `eslint` (`--cache`) and `lint ageben` (per page, `scripts/lib/page-cache.ts`) reuse anything. `lint ageben`'s code key hashes all of `src/` and `data/` (`CACHE_CODE` in `scripts/lint-ageben-docs.ts`), so any change under either empties its cache.

The last 60 merges into `main` show how often a job's inputs stay untouched:
- `docs:publish` and the docs-bound jobs: about 29 of 60, counting all of `docs/grammar/`, `src/` and `data/` as inputs. A key built from the real import closure skips more often.
- `lint unused results`: 22 of 60, counting `scripts/*.ts`.
- `lint fallbacks`: 7 of 60, counting any `.ts`.

`lint fallbacks` (1.7 GB) and `lint unused results` (1.3 GB) each build their own TypeScript program with a type checker, over overlapping files (`JS_DIRS` in `scripts/lint-fallbacks.ts`, and `scripts/` for `scripts/lint-unused-results.ts`). Type information crosses files, so a per-file cache is unsafe for them, and `lint fallbacks` would rarely skip as a whole job. One shared program saves one build of it on every run instead.

### What changes

- **The job key.** Each parallel job of `build.mjs` other than `test`, `tsc`, `tsc vitepress` and `eslint` (which have caches of their own) gets a key. The key hashes:
  - the import closure of the job's entry script (`scanGraph`, `scripts/lib/test-imports.ts`);
  - the files the job was recorded reading;
  - the inputs every job shares: `package-lock.json`, `package.json`, `tsconfig.json`, `build.mjs`, the cache module itself, and Node's version.

  A file's hash is its git blob hash, read as `readTree` in `test-cache.ts` reads it. Reuse that module's tree, hashing and key code; do not write a parallel copy.
- **The record of reads.** Each job's reads are recorded as `npm run test-doc-reads` records a test's: the job runs under `scripts/lib/doc-reads-preload.cjs`, which also follows the scripts it spawns, and its reads go to a record file in `scripts/lib/`, next to `test-doc-reads.json`. Recording is a command a person runs, never a build. In the record or its tool, each job also states the outputs it writes, such as `dist/grammar/` for `docs:publish`.
- **When a job always runs.** A job always runs, and is never skipped, in any of these cases:
  - its record is missing, or older than its entry script;
  - the import scan is blind to part of its closure;
  - it starts a process the preload cannot follow, unless that process's inputs are listed in the record by hand;
  - it reads git, `tmp/`, the network or the output of another command;
  - an output it states is missing.

  `docs:publish` is the one known case of a process the preload cannot follow. It packages the flashcard decks with `.venv/bin/python scripts/flashcards-package.py <json> <apkg>`. That process reads only:
  - the pack JSON Node has just written, built from files the preload already sees;
  - `scripts/flashcards-package.py`;
  - the genanki pin in `requirements-publish.txt`.

  List those two files by hand in `docs:publish`'s record, and the job can be cached.

  Write down, in the job table or beside it, each job that always runs and why. Expect `lint test git` (it reads git) and probably `lint meta docs` (it reads other commands' `--help`); the recording settles the rest.
- **Skipping.** A job whose key matches its last passing key does not run. It prints `↷ <label> (cached)` where its `✓` line would be, and the build log gets the same line. `verify` reads that log, so check that a cached job counts as passed with no keys for `verify`, `--baseline`'s `ran` list and `scripts/lib/verify-reuse.ts`. A job that passes saves its key; a failed or crashed job saves nothing. The cache lives in `tmp/cache/`, and deleting it costs only the next build's time.
- **Turning it off.** `BUILD_NO_CACHE=1` runs every job and still saves the passes, as `TEST_NO_CACHE` does. `verify --baseline` sets it next to `TEST_NO_CACHE=1`. `build.mjs --help` names the variable.
- **The type-checker lints.** `lint fallbacks` and `lint unused results` run as one build job over one TypeScript program. Each keeps its own findings, rules, exit status and `npm run lint:*` script. The combined job reports each lint's findings under that lint's own label, so `verify`'s keys from either lint stay as they are.
- **`lint ageben`'s code key.** Its page cache's code key hashes the import closure of `scripts/lint-ageben-docs.ts` plus the data files it reads, not the whole `src/` and `data/` trees.
- **Docs.** Add a section to `docs/meta/testing.md`, after its **Result cache** section, that covers:
  - what the build job cache keys on;
  - how to record a job's reads, and when to record again;
  - which jobs always run, and why;
  - `BUILD_NO_CACHE`.

  Update the header comment of `build.mjs` to match.

Leave alone: `npm test`'s own cache, `verify --changed`'s choice of jobs, and the order in which the build starts its jobs.

## Definition of Done

- A second `npm run verify` with no change since the first skips every cached job, and each skipped job prints `↷ <label> (cached)` in stdout and in `tmp/logs/build-last.log`. Record both runs' wall time and peak memory, from the memory guard's line in `tmp/logs/mem-guard.log`, in the handoff.
- A change to one file a cached job reads, whether it imports the file or the record lists it, runs that job again and leaves the other cached jobs skipped. A test covers both kinds of input.
- A job with no record, a stale record, a blind import scan or a missing output always runs. A test covers each case.
- `BUILD_NO_CACHE=1`, and `verify --baseline`, run every job and still save the passes.
- A failed job saves no key: after a failure, the next build runs it again.
- `verify`, `--baseline` and `--reuse` handle a cached job as passed with no keys; a test of `scripts/lib/verify.ts` or `verify-reuse.ts` shows it.
- The command that records a job's reads has been run for every cached job, and the record is committed. Each job that always runs is listed with its reason.
- `docs:publish` is cached. A change to `scripts/flashcards-package.py` or `requirements-publish.txt` runs it again; a test covers this.
- `lint fallbacks` and `lint unused results` run in one process over one program, each with its findings and exit status unchanged. A seeded finding for each lint still fails the build under its own label.
- `lint ageben`'s page cache survives a change under `src/` that its import closure does not reach, and empties on one that it reaches. A test covers both.
- `docs/meta/testing.md` and the header and `--help` of `build.mjs` describe the cache, its key, recording, the jobs that always run, and `BUILD_NO_CACHE`.
- `npm test` and `npm run verify -- --since origin/main` pass.
