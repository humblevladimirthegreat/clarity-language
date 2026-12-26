---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "cache-records-fresh"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Gives a build job that parses its warm start by one field in the job table, in place of three or four edits by hand that nothing checks.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `build-jobs-seeded-by-table.md`, *Build jobs that parse seed from the lookahead cache by the job table*:

  > **Problem.**
  >
  > A build job that parses starts with a cold sentence parser unless its script opts in, and each job was given the same fix by hand: `grammar rows` and `lint agent summaries` (`build-jobs-seed-lookahead` C1), then `lint ageben` (`lint-ageben-seed-lookahead` C1). Each time the fix is the same pieces:
  >
  > - `useLookaheadCache(undefined, { save: false })` in the script, after its arguments are parsed;
  > - `tmp/cache/lookahead.json` in the job's `caches` in `BUILD_JOBS`, without which each save of the file runs the job again;
  > - the job's name in the *Opt-in* bullet of `parser-pipeline.md`, and its reads recorded again.
  >
  > A script with a page cache of its own needs one more: the file among the paths `PageCache` counts as covered, without which each save empties the cache. Nothing fails when a piece is forgotten: the job only runs more often than it needs to.
  >
  > **The general change.**
  >
  > - **One field in the job table** (`seeds: true`) from which the build starts the job with a preload that seeds only, as `scripts/lib/lookahead-preload.ts` does for the test shards, and from which the job's key leaves the lookahead file out. No script then calls `useLookaheadCache` for the build's sake.
  > - **`PageCache` leaves the lookahead file out itself**, since the file changes no result.
  > - **A job that reads ALL(\*) ambiguity reports never takes the field,** since a seeded parser skips them. No build job reads them today, only `grammar-check`.
  >
  > Not known yet: which other jobs parse enough to gain. The gain also depends on the saved file: `lint ageben` took about 25% less user CPU with a file that held every state it needs, and about 7% less with one that held few.

**Cases so far:** three, in two stories: `grammar rows` and `lint agent summaries` (`build-jobs-seed-lookahead`), and `lint ageben` (`lint-ageben-seed-lookahead`).

**Cases still open:** none named. Any other build job that parses would be the next one, and the idea has not measured which do.

**Open stories it would trim:** none. `cache-records-fresh` changes when a build job's record is made again, so the two touch the same cache. That story has no priority, so this one does not wait on it.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **One field, or by hand for each job.**
   - (a) The general change: `seeds: true` in the job table, from which the build starts the job with the preload and leaves the lookahead file out of its key. About one phase.
   - (b) By hand: each new job repeats three edits, and a fourth for a page cache. A few minutes each, and a forgotten piece fails no check: the job only runs more often than it needs to.

   **Class:** autonomous, General fix or case by case. **Confidence:** medium.
   **Pick:** (a). The three jobs already have the same pieces, so the field takes code away, and it leaves nothing to forget. With no fourth case in sight the gain is small, so the story stays within one phase: past that, its owner keeps (b) and drops the idea with that reason.
2. **Which jobs take the field.**
   - (a) The three that seed today, and each other job that a measurement shows gains.
   - (b) Every job that parses.
   - (c) The three alone.

   **Class:** autonomous, Code shape. **Confidence:** high.
   **Pick:** (a). Loading the saved file costs time too, so a job that parses little may lose by it. The owner times each job that parses with the file and without it, on user CPU, and gives the field to those that gain at least 10%.
3. **How a job that must not be seeded is kept from it.**
   - (a) A test: no job with the field reads the parser's ambiguity reports.
   - (b) A sentence beside the field.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a), when the reports have one reader that a test can look for in a job's imports, and (b) when they don't. A seeded parser skips the reports with no error, so a job that lost them would look clean.

**The change.** The job table gets the field, and the build starts such a job with a preload that seeds and never saves, as `scripts/lib/lookahead-preload.ts` does for the test shards. The three scripts drop their own `useLookaheadCache` call for the build, and keep warm when run by hand only if they were before. `PageCache` leaves the lookahead file out of what it covers. The *Opt-in* bullet of `parser-pipeline.md#lookahead-cache` names the field in place of the jobs.

**Files:** `scripts/lib/build-jobs.ts`, `scripts/lib/lookahead-preload.ts`, `scripts/lib/page-cache.ts`, `scripts/grammar-rows.ts`, `scripts/lint-agent-summaries.ts`, `scripts/lint-ageben-docs.ts`, `docs/meta/parser-pipeline.md`, and the tests beside them

## Definition of Done

- The idea is built, or listed under `## Dropped` with its reason
- No script a build job runs calls `useLookaheadCache` for the build's sake
- A test shows that a new `tmp/cache/lookahead.json` alone runs no job again that has the field, and empties no page cache
- The commit message of decision 2 gives each measured job's user CPU with the file and without it
- `npm run build` passes, and prints the same findings as before the change
- `npm test`
- `npm run verify -- --changed`
