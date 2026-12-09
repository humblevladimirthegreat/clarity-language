---
{
  "status": "todo",
  "epic": "backlog-store.md",
  "priority": 4,
  "after": [
    "backlog-store-folders"
  ],
  "related": [],
  "size": 4,
  "defer_until": null,
  "reload": true
}
---
Part 5, types (backlog-store.md#part-5-types): branded `StoryId`, `EpicFile`, `RunBranch` and `PhaseName` with one constructor each; a closed step name for `spent[].step`; `MainCheckout` and `RunCheckout` on every writer and reader of tracked files, checked at startup; one Node-free API module with schemas shared by the runner UI's server and page; zod schemas for the settings file and the `full-runs.jsonl` lines; the unused-results lint extended to dropped promises, with every stop returned; `plan-paths.ts` no longer looking in the old epic and plan folders; three compiler flags on; `loadBacklog` on its caller's clock. Its proofs are the part's **Proof** list.
