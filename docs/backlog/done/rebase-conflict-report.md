---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
**Design authority:** `docs/meta/procedures/queues.md#the-run-merger` for what the `conflicts` field holds; `docs/meta/code-layout.md#script-output` for the report's output.

## Problem

Since the `area-conflict-count` merge, the runner writes `conflicts` on each run merger's line in `tmp/state/full-runs.jsonl` (`readConflicts`, `scripts/lib/rebase-conflicts.ts`). That field holds the paths the rebase left unmerged, and each path both sides changed since their merge base, with the stories on `main` that changed it. Each line also has the merger's `cost_usd`. Nothing reads them together yet. Finding which files and which story pairs make rebases costly still means grouping the lines by hand.

## Goals

One command answers "where do costly rebases come from": which paths, which pairs of stories that collide, and which pairs of areas, ranked by the run merger dollars behind them. From that ranking a reader can decide whether a file belongs in `MERGE_SAFE_PATHS` or needs a merge driver (`queues.md#merge-safe-paths`), or whether the area preference (`queues.md#slots`) needs tuning.

## Scope

- **A report over the merger lines.** A flag on `npm run run-stats` or `npm run token-report`, whichever already reads `full-runs.jsonl` lines by role. Pick the one whose output this view fits. It reads each `run-merger` line that has `conflicts`. It ranks:
  - **paths**, by the merger dollars of the lines that name them under `paths`, with the count of lines and the count under `overlap` only;
  - **story pairs** (the merger's story, and each story under a conflicted path's `stories`), by the same dollars;
  - **area pairs**, from each story's declared areas (`declaredAreas`, `scripts/lib/backlog-areas.ts`), by the same dollars.

  A line's dollars count once in each ranking, not once per path it names.
- **Lines with no `conflicts`.** Merger lines written before the field, and verify-fix merger lines (`tag` `verify`), are counted in one closing line with their dollars and are never attributed.
- **Output.** A summary on stdout, the top rows of each ranking, and the full listing under `tmp/logs/`, as script output says.

## Definition of Done

- The command prints the three rankings from the `run-merger` lines of `full-runs.jsonl` that have `conflicts`, each row with its dollars and line count. It ends with the count and dollars of the merger lines it could not attribute.
- A test runs the ranking function over a few hand-written lines: a line naming two paths, one with only overlap paths, one with no `conflicts`, and a verify-fix line. It pins the whole result.
- `queues.md#the-run-merger` names the command next to the `conflicts` paragraph, and `--help` describes the flag.
