---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-opaque-codes",
    "forms-composed-members"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow"
  ]
}
---
Written on 2026-12-22, split from `forms-opaque-codes`, whose boundary and boundary test it relies on. It builds toward `forms-from-rows.md#drill` and `forms-from-rows.md#goals`.

## Problem

**The merge runs the full drill for most engine changes.** The runner's merge (`queues.md#the-merge`, `verifyAfterRebase` in `scripts/lib/run-queue-phases.ts`) runs `npm run forms -- --drill --compare`, about 8 minutes, whenever a run branch changes a path under `src/parse/`, `src/realize/` or `src/forms/` (`DRILL_PATHS`): once per rebase round, and once more after a fix.

**After `forms-opaque-codes` that run is needed only at the boundary.** Its codes are opaque and only its boundary reads a spelling, so a trade of spellings can change no engine result but the boundary's final spelling, and its boundary test checks every set's trade in `npm test`. A branch that changes only the interior has nothing for the full drill to find.

## The change

The merge runs the drill's compare only when a run branch changes the boundary: its module or folder, the word grammar with its generated blocks, the respeller, the code table or the form tables. The paths come from the one list the boundary's build check reads, so a file added to the boundary is drilled at the merge with no second edit.

**Design authority:** none.

**Why `xhigh`:** this is runner machinery, and a path the list misses drops the drill for a change that needs it, which no other check would show.

## Definition of Done

- The merge's drill compare (`DRILL_PATHS` in `scripts/lib/run-queue-phases.ts`) runs only when a run branch changes a path of the boundary, the word grammar or its generated blocks, the respeller, the code table or the form tables.
- The boundary's paths are read from the list the boundary's build check reads (`forms-opaque-codes`), not stated a second time.
- The runner's merge test holds both cases: a branch that changes only an interior engine file skips the compare, and one that changes a boundary file runs it.
- `queues.md#the-merge` says when the merge runs the drill's compare.
- `grammar-tables.md#forms-drill` (*The baseline*) says when the full drill runs and that the boundary test stands in for it otherwise.
