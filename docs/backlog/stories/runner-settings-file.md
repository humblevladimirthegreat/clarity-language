---
{
  "status": "todo",
  "epic": null,
  "priority": 2,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
**Design authority:** *none*. Code and tooling only. No grammar, data or published output changes. User's word, 2026-12-06: write it as a lone story, last in the queue. The choices below are the agent's recommendation, which the user asked to have written up.

## Problem

The runner reads two settings files:

- `docs/backlog/queue.json`, in git: `planner`, `checker` and `phasePrice`. The runner never writes it.
- `tmp/state/queues/runner.limits.json`, not in git: `ceiling`, `plans`, `stop`, `reload` and `skipRetro`. The runner rewrites it (the `plans` count), and `scripts/hooks/deny-run-queue.mjs` stops sessions from writing it.

`queue.json` holds only `{"phasePrice": 1}`, and `planner` and `checker` already have code defaults (`DEFAULT_PLANNER` and `DEFAULT_CHECKER` in `scripts/lib/run-queue-state.ts`). Even so, the runner refuses to run without the file: when `loadBacklog` finds no usable `queue.json`, `run()` in `scripts/run-queue.ts` logs that the file is not usable and exits 2. A fresh repo therefore needed a commit that only created the file. Two files for one runner's settings is redundant.

## Change

Fold `queue.json` into the limits file and rename that file to `tmp/state/queues/runner.settings.json`, the **settings file**. One file holds every runner setting:

```json
{
  "planner": null,
  "checker": null,
  "phasePrice": 1,
  "ceiling": 90,
  "plans": 3,
  "stop": false,
  "reload": false,
  "skipRetro": false
}
```

1. **Standing keys** (`planner`, `checker`, `phasePrice`) carry over from one launch to the next. A missing key or `null` uses the code default, which stays as it is today: the planner `{ "model": "opus", "effort": "high" }`, the checker `{ "model": "fable", "effort": "high" }`, `phasePrice` 1. New launch flags set them: `--phase-price N`, `--planner MODEL/EFFORT`, `--checker MODEL/EFFORT`. Each flag changes only its own key. To change one while a runner is running, edit the file by hand, as with the run keys today.
2. **Run keys** (`ceiling`, `plans`, `stop`, `reload`, `skipRetro`) behave as they do now, with one change. Today `--ceiling` or `--plans` replaces the whole file. Now it replaces only the run keys and leaves the standing keys as they are. The rule that a file must set `ceiling` or `plans` still applies to the run keys.
3. **Reads:** the runner reads the standing keys wherever it reads the limits now, so an edit takes effect at the next read. The separate step that reads `queue.json` before each story is removed. A bad value keeps the last good settings and logs why, as the limits do now.
4. **Moving the old file:** when the settings file is missing and `runner.limits.json` exists, the runner (launcher, reload or `--status`) renames the old file to the new path and logs that, so the first launch on this code keeps the limits already set. This story merges through the runner, which is still on the old code. Before the next story, the old code looks for the now-deleted `queue.json`, logs that it is not usable, and exits 2. That stop is expected. The next launch by hand runs the new code.
5. **The backlog:** `queue.json` stops gating the runner. `run()` no longer exits 2 for a missing settings file. With no file, every setting uses its default, but a launch still needs `ceiling` or `plans` as it does now. Remove `queue.json`, `BACKLOG_QUEUE_FILE` (`scripts/lib/plan-paths.ts`), the queue parsing, `Backlog.settings` and the `queue.json` entry in `problems` in `scripts/lib/backlog.ts`, and the `npm test` check that `queue.json` parses. `QueueSettings` moves to the settings file's module (`scripts/lib/run-queue-limits.ts`, renamed if its name no longer fits; move declarations with `npm run move-decl`).
6. **The hook:** `deny-run-queue.mjs` and its test name the new path. The hook covers the whole file, standing keys included, as it covers `ceiling` today: a session gives the user the command or the edit instead of making it.
7. **`--status`** prints the standing settings beside the limits in force. The line in `scripts/lib/run-queue-status.ts` that says `planner: no queue.json` goes.
8. **Prompts and agents:** drop the planner prompt's line that names `queue.json` (`scripts/lib/run-queue-prompts.ts`), since the budget line already gives `phasePrice`. Drop the "never edit `queue.json`" wording in `.claude/agents/planner.md` and `.claude/agents/auditor.md`. Leave their other prohibitions as they are.
9. **Docs:**
   - `docs/meta/procedures/queues.md`: merge *Queue settings* into *The limits file*, retitled *The settings file*. Keep the `the-queue-file` and `the-limits-file` anchors as `<a id>` aliases on it, and retarget inbound links with `npm run page-refs`. Update the launch command line and *Keeping in step*.
   - `docs/meta/procedures/backlog.md`: *The queue* shrinks to "the product backlog is the one queue, and the runner's settings are in its settings file". Update the page intro, *Story state files* (the line that leaves `queue.json` yours to edit), the `npm test` checks line, and refinement ("a settings change into `queue.json`" becomes a command for the user to run).
   - Remove the remaining `queue.json` mentions in `AGENTS.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/ideas.md`, `docs/backlog/epics/ready/follow-ups.md`, `docs/backlog/epics/ready/optimization.md`, `scripts/run-queue.ts` header comments, and the tests that name `queue.json`, `phasePrice` or `QueueSettings` (among them `scripts/backlog-data.test.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/run-queue.test.ts`). For any test whose doc reads changed, run `npm run test-doc-reads -- --write FILE`.
   - The ceiling stays a run key, outside git, as before: no ceiling ever goes into a tracked file.

## Not in scope

- No change to what any limit means, to the window, or to `next`.
- The settings are not put back into git. On a fresh clone the defaults apply, and they are the same values `queue.json` holds today.

## Proof

- `git grep -n 'queue\.json'` outside `docs/backlog/stories/` and `docs/plans/` finds nothing.
- `npm test` passes, including `scripts/run-queue.test.ts` and `scripts/hooks/deny-run-queue.test.ts`. New tests cover: a launch with `--plans` keeps `phasePrice`; `--phase-price 2` changes only that key; a missing settings file with an old `runner.limits.json` gets renamed and read; a runner with no `queue.json` and no standing keys uses the defaults and does not exit 2.
- `npm run run-queue -- --status` prints the standing settings.

This change touches the runner's machinery, so it is on the [always-review list](../../meta/procedures/backlog.md#kinds). The user's priority here is that review.
