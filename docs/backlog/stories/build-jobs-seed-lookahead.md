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
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `review`), from the 2026-12-23 refill (scout S1, left out for rank on 2026-12-20): two build jobs that parse start from the saved lookahead cache in place of a cold parser. Their output is unchanged.

**Why review:** the change is not under `scripts/` alone, which the kind's rule asks for `auto`: it edits a sentence of `docs/meta/parser-pipeline.md` that says these jobs start cold.

## The change

The sentence parser learns its lookahead tables anew in each process, unless the process calls `useLookaheadCache` (`src/parse/lookahead-cache.ts:87`), which seeds them from `tmp/cache/lookahead.json`. `npm run round-trip` and the test shards do; `scripts/grammar-rows.ts` and `scripts/lint-agent-summaries.ts` do not.

1. In both scripts, call `useLookaheadCache(undefined, { save: false })` before the first parse, as `src/find/worker.ts:18` does. A missing file, a file of another grammar or a cut-off file leaves the parser cold, as today.
2. In `scripts/lib/build-jobs.ts`, give the jobs `lint agent summaries` (line 136) and `grammar rows` (line 150) `{ caches: ["tmp/cache/lookahead.json"] }`, as `round-trip variants` (line 161) has. Without it the build's job cache hashes the file's content into each job's key (`scripts/lib/build-job-cache.ts:131`), so every test run that saves the file would make both jobs run again. Then record the two jobs' reads with `npm run build-job-reads -- --write`.
3. Neither script may read ALL(*) ambiguity reports, which a seeded parser skips. `grep -n -i ambigu scripts/grammar-rows.ts src/grammar/check.ts scripts/lint-agent-summaries.ts` finds nothing today; check again.
4. In `docs/meta/parser-pipeline.md#lookahead-cache`, replace *The build jobs that parse start cold.* with which build jobs seed and never save (these two), and that the others start cold, `round-trip variants` aside.

**Files:** `scripts/grammar-rows.ts`, `scripts/lint-agent-summaries.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json` (written by its command), `docs/meta/parser-pipeline.md`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23/S1.md`, `## build-jobs-seed-lookahead`. In a CPU profile of `scripts/grammar-rows.ts --rulings --check --render --prose`, `computeLookaheadTarget` is 6.9 of 24.1 s. Cold against seeded from a filled file (`LOOKAHEAD_CACHE_FILE=<file> node --import tsx --import ./scripts/lib/lookahead-preload.ts <script>`), output identical by `cmp`:

| Script | Cold, user / wall | Seeded, user / wall |
|---|---|---|
| `scripts/grammar-rows.ts --rulings --check --render --prose` | 28.7 / 37.6 s, 24.7 / 28.0 s | 18.8 / 18.7 s, 15.9 / 16.3 s |
| `scripts/lint-agent-summaries.ts` | 12.7 / 13.4 s, 16.1 / 27.8 s | 8.6 / 12.7 s |

**When it gains.** Only with a file saved for the current grammar. After a change to the grammar both jobs run cold until a test shard or `npm run round-trip` saves one, so a story that edits the parser gains least.

## Definition of Done

- The stdout and stderr of `npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose` and of `npx --no-install tsx scripts/lint-agent-summaries.ts`, and `tmp/logs/grammar-rows-summaries.txt`, are byte-identical before the change, after it with the cache file present, and after it with the file moved aside.
- With both jobs passed and kept in the job cache, a changed `tmp/cache/lookahead.json` alone does not make `npm run build` run either again: each prints its `(cached)` line.
- The user CPU of both scripts, cold and seeded, is named in the merge commit.
- `npm test -- src/parse/lookahead-cache.test.ts scripts/grammar-rows.test.ts scripts/lib/build-jobs.test.ts scripts/lib/build-job-cache.test.ts` passes.
- `npm run verify` passes.
