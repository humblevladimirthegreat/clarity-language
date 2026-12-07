---
{
  "status": "merging",
  "epic": "optimization.md",
  "priority": 1.5,
  "after": [
    "runner-skips-finished-phases"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Have the queue runner reload itself after a story merges, when the story asks for it or when the merge changed the runner's own code. Labeled `review`: kind `other`, and the change is in the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/backlog.ts`), on the always-review list. The user set this story's priority by hand.

**Today.** A reload happens only when the settings file's `reload` is `true` (`docs/meta/procedures/queues.md#the-settings-file`): the runner exits `RELOAD_EXIT` at its next phase or story boundary, and the launcher starts a new child on the code as it now stands. Only the user sets that key, by hand or with `npm run run-queue -- --reload`, and a session may not write the settings file at all (`scripts/hooks/deny-run-queue.mjs`). So a story that changes the runner's code lands, and the runner goes on running the old code until the user notices and asks for a reload.

**The change.** Two triggers, checked once per story, after its merge has finished: the retro, the optimize, the merge into `main`, the fold and `done` all behind it. Either one makes the runner end where a settings-file reload would end it between stories.

1. **A story flag.** A new optional frontmatter key, `"reload": true`, on any story. `false` or a missing key means no reload. Add it to `FRONT_KEYS` and the `Story` type in `scripts/lib/backlog.ts`; `npm test`'s story check refuses a value that is not a boolean. `npm run backlog -- new` takes `--reload` to write it.
2. **Detection.** At launch, the runner lists its own code: the closure of relative imports from `scripts/run-queue.ts` (`importsOf` in `scripts/lib/deps.ts` reads one file's imports; follow the `./` and `../` specifiers only, not packages). After a merge, it lists the files the merge commit changed against its first parent (`git diff --name-only <merge>^1 <merge>`). When the two lists meet, it reloads. This catches a story that changed runner code without the flag, and an optimize that did.

**Where it ends.** After the merge, the loop's next pass already checks the plans limit and a stop before a settings-file reload (`run()` in `scripts/run-queue.ts`, the `end` and `reload` checks before `pick`'s story runs). Feed the post-merge reload into that same check, so a run that the plans limit or a stop ends anyway just ends, and a run with no ready story left exits as it does now. Nothing needs clearing in the new child: the story is `done`, so its flag is never read again, and detection starts over from the new code.

**The log** names the trigger, for example `run-queue: reload after <id>: story flag` or `run-queue: reload after <id>: the merge changed scripts/lib/runner-lock.ts, scripts/run-queue.ts` (list up to five files, then a count). `--status` and the runner UI need no change: a reload records no stop.

**Out of scope.** A change to the launcher (the launch block at the end of `main()`) still takes effect only at a launch by hand, as today. Runner code the user commits to `main` mid-run is not in any merge commit's diff; the user asks for that reload with `--reload` as now.

**Docs.** In `docs/meta/procedures/queues.md`: the **Reload** bullet near the top and the settings file's `reload` bullet name the two new triggers. In `docs/meta/procedures/backlog.md#stories`: a `reload` bullet beside `size` and `defer_until`, and `--reload` in the `new` row of the commands table. The header comment of `scripts/run-queue.ts` (its *Reload:* paragraph) says the same in a line.

**Files:** `scripts/run-queue.ts` (or the file `split-run-queue` moves `run()` and `merge()` into), `scripts/lib/backlog.ts`, `scripts/backlog.ts`, `scripts/run-queue.test.ts`, `scripts/lib/backlog.test.ts`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`. This story waits on `runner-skips-finished-phases`, which waits on `split-run-queue`; all three edit the runner, so plan this one on the code they leave.

**Tests** in `scripts/run-queue.test.ts`, with the existing fake deps: a merged story with `"reload": true` ends the run with `RELOAD_EXIT` before the next story; a merge whose diff names a file in the runner's import closure does the same; a merge that touches neither goes on to the next story; and with the plans limit at 0 after the merge, the run ends with exit 0, not a reload. In `scripts/lib/backlog.test.ts`: a story with `"reload": "yes"` fails the check.

**Definition of Done:** `npm test -- scripts/run-queue.test.ts` and `npm test -- scripts/lib/backlog.test.ts` pass; `npm run verify -- --changed` passes with no new errors.
