---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null
}
---
A failure that belongs to one story stops that story only: it records its stop and gives up its slot, and the runner goes on with the other slots and the next ready story, as it does after a park. Only a failure that every slot would meet next stops the whole runner. The merge's verify gets one fix before it stops, as the gate does, and the audit log keeps the links of the entries it takes in working.

**Design authority:** none (runner tooling and its procedure page; no grammar or output change). The user asked for it on 2026-12-11, after `backlog-store-types` stopped the whole runner twice at its merge's verify (a type error `main` brought in, then a dead in-page link in the audit log) while `registry-leaf-entries` (p0) sat idle.

**State at the story (2026-12-11):**
- `QueueRun.stop` (`scripts/run-queue.ts`) records the stop, sets `stopping` and throws `SlotEnd("stop")`; the loop then sets exit 3, and every other slot ends at its next boundary (`queues.md#stops`, the paragraph on more than one slot). `park` frees its slot and the loop goes on.
- `fill` returns 3 and sets `stopping` when `pick` names a stopped story and `--resume` was not given; `pickNext` carries a stopped story (`carried`) like any story under way.
- `mergeCommit` (`scripts/lib/run-queue-phases.ts`) stops at once when the full verify after the rebase fails; the gate after a phase gets one fix first.
- `logAgentDecisions` (`scripts/lib/backlog.ts`) copies an epic's or a plan's *Decided by agent* text into `docs/backlog/agent-decisions.md` as it stands, so an in-page link (`](#id)`) or a relative link from `docs/backlog/epics/` or `docs/plans/active/` breaks there and fails `lint anchors` at the merge's verify.

## The work

1. **Two scopes of stop.** `stop(id, reason)` takes a scope. A **story** stop records the stop, ends only its own slot (a new `SlotEnd` kind the loop treats as it treats a park) and leaves the runner running. A **runner** stop does what every stop does today. Runner stops are: the window (the ceiling check, and a usage reading that failed), a refused `git merge` in the main checkout and any step after the merge commit (the fold and the cleanup), a stop of the `stopAfter` story, and every stop in a cloud session's run (it runs one story). Every other stop is a story stop.
2. **A breaker.** A second story stop with no merge between it and the one before stops the whole runner instead, so a fault every story shares (a broken lockfile, a failing CLI) stops the run after two stories, not after the whole backlog.
3. **Passing a stopped story over.** `pickNext` passes over a story whose stop was recorded after the run's launch, and, without `--resume`, any stopped story, logging each once with the command that resumes it; `fill` no longer ends the run on one. `--resume` clears only the stops recorded before the launch, so a story that stops again in the same run is not taken straight back up. With no ready story, `noneReady` lists each stopped story with its reason and exits 3.
4. **Resuming one story.** `npm run backlog -- resume <id>` clears one story's stop in the store (`stop-cleared`); a running runner takes the story up at its next pick, and a stopped runner at its next launch, with no `--resume`.
5. **One fix at the merge's verify.** When the full verify after the rebase fails, the `run-merger` agent gets one fix: it fixes what the rebase brought in on the run branch (a new error from code that met `main`'s change), commits, and reports `fixed`, or `stopped` with a note on a choice. The runner runs the verify once more, and stops the story when it still fails.
6. **Links in the audit log.** `logAgentDecisions` takes the path of the file the entries came from and rewrites each link as it moves: an in-page link `[text](#id)` becomes `text (` `file.md#id` `)`, as AGENTS.md cites a backlog section, and a relative link is rebased from the source's folder to the log's.
7. **Docs.** `queues.md` (*Stops*, its table and the paragraph on more than one slot; *The merge*; *Starting, stopping, resuming* on `--resume`), `backlog.md` (*Commands and checks*: `resume`) and the run merger's definition say what is built.

## Definition of Done

- A story stop in one slot leaves the other slots running and the next ready story starting; a runner stop still ends every slot at its next boundary, as a test with two slots shows for each.
- The runner stops listed in step 1 are runner stops, and every other `stop` call is a story stop, each scope named at its call.
- The second story stop with no merge between stops the whole runner, as a test shows.
- A stopped story is passed over without `--resume`; `--resume` takes up stops recorded before the launch and not one recorded in the same run; `noneReady` lists stopped stories and exits 3; each shown by a test.
- `npm run backlog -- resume <id>` clears one story's stop, refuses a story with none, and a running runner takes the story up at its next pick, as tests show.
- A failed verify at the merge gets one run-merger fix and one more verify before the story stops, as a test shows for a fix that passes and one that does not.
- `logAgentDecisions` rewrites in-page and relative links, as a test shows, and both callers pass the source path.
- `queues.md`, `backlog.md` and `.claude/agents/run-merger.md` say what is built, and `npm run verify` passes.
