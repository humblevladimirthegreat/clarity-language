PARKED
- Incidents: none
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open, 16 not checked (job skipped) (every job passed; 0 pages, 70 test files; 88s)
- Inefficient: the start baseline could not reuse its keys (1211 paths changed) and ran in full, about 3 minutes; the first baseline launch failed because `tmp/scratch/` did not exist in the new worktree.

## Open decisions

1. **Open decisions in a story of an epic do not block it.** D6 asks that `next --explain` show each out-of-date story as not ready. `readiness` (`scripts/lib/backlog.ts`) reads a story's own **Open decisions** only for a lone story, so seven of the eight stories that got entries are still ready, and `backlog-store-folders` comes up as next. The story allows no code change.
   - (a) Make an open **Open decisions** section block any story: move the `hasOpenDecision` check out of the lone-story branch of `readiness`, add a test, and state the rule in `backlog.md#stories` and `#ready-and-next`, all in this story.
   - (b) Move the entries into the epics, which then go to `docs/backlog/epics/refining/` and block every story of each epic.
   - (c) Keep the entries in the stories and drop *`next --explain` shows it not ready* from D6.

   **Recommendation:** (a) (medium). It moves one line so the entries do what the story and `backlog.md#stories` mean them to do, and it blocks only the stories that have a decision. (b) would block whole epics, all six `simplify-joins` stories for example, over one-word rewrites.
