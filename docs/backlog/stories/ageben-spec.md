---
{
  "status": "running",
  "epic": "ageben-spec.md",
  "priority": 1,
  "after": [
    "shared-interpretation"
  ],
  "related": [],
  "size": 4,
  "defer_until": null
}
---
All of it. A plan written before the runner sits where the plan of this story goes, `docs/plans/ready/ageben-spec.md`, as `shared-interpretation` left it: read it as a draft, recheck it against the code as it stands, and write over it. The **Depends on:** line of the epic still calls `reading-realizer.md` in progress: that plan finished (commit `c2e1f022`) and what is left of it is an idea, so it blocks nothing.

**Used later by:** `generic-ui.md`, `agent-tool-permissions.md` and `structural-search.md`, all ideas for now (the epic order in `TODO.md`). Build what this story adds so they can reuse it rather than redo it.
