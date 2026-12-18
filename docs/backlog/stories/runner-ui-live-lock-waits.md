---
{
  "epic": null,
  "after": [
    "runner-ui-done-panel"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "reload": true,
  "areas": [
    "workflow"
  ]
}
---
Each slot of a story under way in the runner UI shows its lock waits as they happen: a marker while one of its checkouts waits on the heavy lock, a test slot or the merge lock, and its current phase's waits so far. Everything is read from files, never from git or another process.

**Design authority:** this body, settled with the user on 2026-12-18. Runner tooling only: no grammar page, `data/` file or site output changes. `docs/meta/procedures/queues.md#the-runner-ui` changes in the same commit as the code it describes. It comes after `runner-ui-done-panel`, which logs test-slot runs to the run log beside heavy runs, each marked by kind; the phase's waits so far read both.

## What a slot shows

- **Waiting now.** While the story's run worktree, or one of its unit worktrees, waits on the heavy lock or a test slot, the slot shows a marker naming the lock and how long it has waited so far. A waiting run's ticket file in the slots folder tells it (`scripts/lib/heavy-lock.mjs`: its pid, when it asked, its checkout). A ticket whose pid is not alive is ignored. The holder files name what it waits behind, shown in the marker's title with each holder's checkout, command and time held.
- **The merge lock.** While the runner waits for the merge lock (`withMergeLock`, `scripts/lib/runner-lock.ts`), it records in its runner lock, beside the step it records there, that the story waits for the merge lock and since when, and clears it once it has the lock. The slot shows that as a marker too, with the pid of the holder in its title.
- **The phase so far.** The slot shows the heavy-lock and test-slot waits of its current phase so far, each lock's apart: the run log's entries for its checkouts asked since the phase began (the time the runner lock records for the phase's start). It shows nothing when both are zero.
- The page refreshes them on its status poll.

## Definition of Done

- A slot shows a marker while its run worktree or one of its unit worktrees waits on the heavy lock or a test slot, with the lock, the time so far and the holders in its title; a ticket whose pid is dead shows none; a test covers each, from fixture ticket and holder files.
- The runner records in its lock that a story waits for the merge lock and since when, and clears it once it has the lock; the slot shows it; a test covers the record, the clear and the marker.
- A slot shows its current phase's heavy-lock and test-slot waits so far, from the run log's entries for its checkouts since the phase began, and nothing when both are zero; a test covers it from a fixture log.
- The status route runs no git or other process for these.
- `docs/meta/procedures/queues.md#the-runner-ui` names the live waits and what they read, in the same commit as the code.
- `npm run typecheck` passes, and `npm run verify -- --changed` passes.
