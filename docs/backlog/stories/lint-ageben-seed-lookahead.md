---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "script-speed",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `review`), from the 2026-12-24 refill (scout S1): the build job `lint ageben` starts from the saved lookahead cache in place of a cold parser, as `build-jobs-seed-lookahead` did for `grammar rows` and `lint agent summaries`. Its output is unchanged.

**Why review:** the change is not under `scripts/` alone, which the kind's rule asks for `auto`: it edits a sentence of `docs/meta/parser-pipeline.md` that says which build jobs start cold.

## The change

1. In `scripts/lint-ageben-docs.ts`, call `useLookaheadCache(undefined, { save: false })` in `main`, after the arguments are parsed and before `lintOverlayHosts()`, as `scripts/lint-agent-summaries.ts` does. A missing file, or one of another grammar, leaves the parser cold, as today.
2. In the `new PageCache(...)` call (line 654), pass `[...code, relative(REPO_ROOT, LOOKAHEAD_CACHE_FILE)]` as the last argument, `covered`, and leave the `treeKey(...)` argument as it is. Without this the page cache records `tmp/cache/lookahead.json` as a dependency of every page, and each test run that saves that file would empty it.
3. In `scripts/lib/build-jobs.ts` (line 155), add `tmp/cache/lookahead.json` to the job's `caches`, beside the one it has. Then record the job's reads with `npm run build-job-reads -- --write "lint ageben"`.
4. The lint may not read the parser's ALL(*) ambiguity reports, which a seeded parser skips. Its own check (`src/parse/ambiguity.ts`) works on words. `grep -rln ambiguityReports src scripts` finds `src/parse/sentence-grammar.ts`, `src/parse/sentence-shapes.ts` and `scripts/grammar-check.ts` today; check again.
5. In `docs/meta/parser-pipeline.md` (line 65), add `lint ageben` to the build jobs that seed only.

**Files:** `scripts/lint-ageben-docs.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json` (written by its command), `docs/meta/parser-pipeline.md`. The story `page-lint-one-parse` speeds up the same job in other files, and the open story `tooling-notes-follow-ups-2026-12-24` records this job's reads too.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23-2/S1.md`, `## lint-ageben-seed-lookahead`. User CPU of `node --import tsx scripts/lint-ageben-docs.ts` with the page cache deleted, original and patched in turn, output identical by `cmp` in every pair:

| Run | Today | Seeded |
|---|---|---|
| 1 | 23.3 s | 19.6 s |
| 2 | 23.2 s | 19.3 s |
| 3 | 24.0 s | 19.8 s |

- About 17% of the CPU, but only about 0.4 s of wall time (16.2 to 16.8 s against 15.8 to 16.3 s), so the gain is mostly for a machine that runs other work beside it.
- With all pages kept the job needs 2.2 to 3 s and gains nothing. The gain comes after a change to code the lint imports or to the lexicon, and only while the saved file fits the current grammar.

## Definition of Done

- The stdout and stderr of `npx --no-install tsx scripts/lint-ageben-docs.ts`, with `tmp/cache/lint-ageben-pages.json` deleted before each run, are byte-identical before the change, after it with `tmp/cache/lookahead.json` present, and after it with that file moved aside.
- With the page cache filled, a changed `tmp/cache/lookahead.json` does not empty it: the next run prints the same output in about the time of a run with every page kept.
- With the job passed and kept in the job cache, a changed `tmp/cache/lookahead.json` alone does not make `npm run build` run it again: it prints its `(cached)` line.
- The user CPU of the first command, cold and seeded, three runs each, is named in the cluster's commit message.
- `npm test -- src/parse/lookahead-cache.test.ts scripts/lib/page-cache.test.ts scripts/lib/build-jobs.test.ts scripts/lib/build-job-cache.test.ts` passes.
- `npm run verify` passes.
