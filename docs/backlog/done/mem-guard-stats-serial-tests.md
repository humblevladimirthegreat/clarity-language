---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
**Design authority:** none; a tooling-only story the user asked for in session.

## Problem

The memory guard (`scripts/lib/mem-guard.mjs`) stopped at least 12 jobs on Dec 17 to 19, and no statistic counts them.

- It writes its report to each checkout's own `tmp/logs/mem-guard.log`, which goes away with its worktree. Main's log holds none of the 12 stops; they were found only in session transcripts.
- A stopped `verify.ts` dies holding its heavy lock, so `heavy-runs.jsonl` gets no line for it, and `machine-load.jsonl` counts only the kernel's OOM kills.
- It logs a job's peak only when the job came over half a limit, so the start rule cannot be checked against ordinary runs.

The cause of most of those stops is the build's job pool: `scripts/build.mjs` starts every job of its table at once, the test job among them. A cold full verify measured on Dec 19 peaked at 17.6 GB (the test shards 9 to 10 GB, with `lint-typed`, vitepress, `round-trip` and `lint-ageben-docs` about 7 GB more beside them), 94% of the guard's 18.7 GB per-job limit and 5 GB over the 12.5 GB a heavy run is admitted with. Ten of the stops were the machine floor, hit while such a verify ran beside other work.

## Goals

- A build's tests no longer run beside its other jobs, so a full build's peak is the larger of the two rather than their sum.
- Every guard stop, and every full build's and full verify's peak, is recorded in one place that outlives worktrees, and the machine-load summary, the runner's status and the runner UI show the stops.

## Definition of Done

- `scripts/build.mjs` runs the test job only after every other job of the build has ended; the other jobs still run side by side, and `BUILD_SKIP_TEST` still drops the test job. A test shows the order.
- The guard appends one JSON line per stop and per peak to `mem-guard.jsonl` in the same folder as `heavy-runs.jsonl` (the main checkout's `tmp/state/`, or the slots directory under `HEAVY_LOCK_PATH`), naming the checkout, the command, the time, what ended it (a stop, with its reason: processes, memory or the floor; or the job's end), the most processes and memory it had, and the memory the machine had left. The per-checkout `tmp/logs/mem-guard.log` is no longer written, and the report on stderr is unchanged.
- A full build (`npm run build`, and the build a full verify runs) logs its peak line at every end, not only past half a limit.
- `token-report --around` reads the guard's stops and peaks from the new file.
- `npm run machine-load` prints the guard's stops in its window beside the OOM kills, with a count per reason.
- The runner's status (`run-queue --status`) and the runner UI's status panel name the guard's stops of the last 24 hours when there are any.
- The baseline the guard states (its header comment and its stop report: "a full verify has about 90 processes and holds about 12.5 GB") and the test fixtures that quote it give a full verify's peak measured after the change.
- Every help text and comment that names `tmp/logs/mem-guard.log` (`scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts`, `scripts/engine-diff.ts`, `scripts/token-report.mjs`, `scripts/lib/heavy-lock.mjs`, `scripts/lib/token-report-around.ts`) names the new file; the optimization ledger and `docs/plans/` keep their history.
