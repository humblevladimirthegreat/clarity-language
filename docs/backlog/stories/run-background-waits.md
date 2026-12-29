---
{
  "epic": "recall-check-in-runs.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 3, waiting safely in claude -p (recall-check-in-runs.md#part-3-waiting-safely-in-claude-p): the worker.md and conductor.md rules, and conduct.ts's one resume with dirty unit worktrees named on a second miss.

**Why `xhigh`:** `.runner/node_modules/story-runner/src/conduct.ts`'s one resume and its stop reason are runner machinery on the always-review list.

## Definition of Done

- `.claude/agents/worker.md` says never to end your turn while a call of yours runs in the background, and how to run a long check that may pass the Bash cap so it cannot: for the recall check, start it in the background and block on `npm run english-helper-recall -- --wait` in the foreground, rerunning `--wait` when it times out.

## Open decisions

1. **Passages the phase-owner runner made out of date.** `recall-check-in-runs.md#part-3-waiting-safely-in-claude-p` names `.claude/agents/conductor.md` (gone): *a unit whose notification says it is waiting on its own background work counts as no running worker; the conductor sends the unit a message to block on that work*; and gives `.runner/node_modules/story-runner/src/conduct.ts`'s resume a prompt that *the phase's units may have been cut off, so the conductor checks each unit worktree, relaunches or continues what is unfinished*, with the stop reason naming *each unit worktree of the run with uncommitted changes*. Today a phase owner starts leaves in unit worktrees, and `conducting.md` says a leaf has no safe way to wait on a background run.
   - (a) Rewrite for the phase owner: the conductor rule goes to `.claude/agents/phase-owner.md` (a leaf waiting on its own background work counts as not running; the owner tells it to block in the foreground and report); `conduct.ts` resumes the same session once, telling the phase owner its leaves may have been cut off, and on a second miss the stop reason names each unit worktree with uncommitted changes; the `worker.md` rule stays as written.
   - (b) As (a), and drop the `worker.md` wait pattern, keeping `conducting.md`'s rule that a leaf runs each long check in the foreground in its own call.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). The part's three failures (a wait that kills the phase, a missing report, cut-off leaves) still apply to the phase owner and its leaves, and (a) keeps each fix with the agent that now has the conductor's job.
