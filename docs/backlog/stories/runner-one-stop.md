---
{
  "status": "todo",
  "epic": null,
  "priority": 0.25,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Replace the queue runner's two early stops, **now** and **after phase**, with one stop. It ends the run at the next step boundary, records no stop, and exits 0. **After plan** stays. The `stopAfter` settings key goes away.

**Design authority:** none. This is runner tooling only. `docs/meta/procedures/queues.md` changes in the same commit as the code (see **Docs**). The change is in the runner's machinery, which is on the always-review list (`docs/meta/procedures/backlog.md#kinds`), so the user set this story's priority by hand.

## Today

`npm run run-queue -- --stop [now|after-phase|after-plan|clear]`, the runner UI's three stop buttons, and the settings file (`tmp/state/queues/runner.settings.json`) ask for one of three stops (`docs/meta/procedures/queues.md#starting-stopping-resuming`, `#the-settings-file`):

- **now** sets `stop: true`. `QueueRun.checkStop` (`scripts/run-queue.ts`) checks it at every step boundary: before planning, the plan check, each phase, the rebase, the verify after the rebase, the audit and the retro (the calls in `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-phases.ts`). It lets the running step finish, then **records** a stop in the story's state file, commits it, and exits 3. The next launch needs `--resume`. Between two stories it exits 0 and records nothing. The first SIGINT or SIGTERM does the same as `stop: true`.
- **after phase** sets `plans` to 0. `checkStop` acts on that only at phase boundaries (its `phase = true` calls) and at the top of the loop. A story that is planning runs on to its first phase, and a story in its merge steps runs through to the merge. Nothing is recorded, and the runner exits 0.
- **after plan** lowers `plans` to the number of stories under way, never raising it.
- `stopAfter` records which of the two lowered `plans`, and the value it had before. It exists only so that `--stop clear`, another stop, or a launch can put that value back, and so the UI knows which button to show as pressed (`scripts/runner-ui/page.ts`, `stopOf`). The runner never reads it to decide whether to stop. Each merge counts it down along with `plans` (`scripts/lib/run-queue-settings.ts`: `applyStop`, the merge countdown, `parseSettings`, `runKeys`, the summary line).

The recorded stop mixes two meanings: *the user asked for a stop* and *something needs the user* (a BLOCKED phase, a failed commit, a failed usage reading, the planner's blocking decision). So a stop the user asked for looks like a failure, and it needs `--resume`.

The runner can already set a story down at any step boundary without a record. `QueueRun.halt` does it to the other slots once one slot stops, and a reload does it too. The next launch carries the story on from its status and from the first end step its `spent` does not record. The runner UI's **no slot** card shows such a story ("goes on at retro").

## The change

1. **One stop.** `stop: true` (from `--stop now`, the UI's **Stop now**, a hand edit of the file, or the first signal) ends each slot at its next step boundary, at every place `checkStop` runs today. It records **no** stop: the story keeps its status and state as `halt` leaves them, and the runner exits 0. The next launch carries the story on without `--resume`. A second signal still ends every child process group at once.
2. **Planning is one step.** `pick` carries on a `todo` story only if it has a recorded stop (`carried()` in `scripts/run-queue.ts`), and the planner always starts over on a resumed `todo` story (`plan()` in `scripts/lib/run-queue-planning.ts`). So a stop between the planner and its plan check would throw away the plan that was just written. The stop is therefore not checked inside planning. That covers the plan check, its revision and the carryover. It is checked before planning starts (where nothing has been done yet, so the story stays plain `todo`) and next at `the run` boundary, once the story is `planned`. The hold-wait check in `holdOnFootprint`'s loop stays, if the plan is already accepted there. Otherwise it moves after the acceptance. Settle which by reading the code.
3. **Drop after phase and `stopAfter`.** The CLI's `--stop` takes `now`, `after-plan` or `clear`, and `STOP_WHENS` loses `after-phase`. **After plan** still lowers `plans` to the number of stories under way. Nothing remembers the earlier value: `clear`, and every launch that clears a stop today, sets `stop` to `false` and `plans` to `null`. (The user accepted losing the earlier `plans` value, 2026-12-08.) Remove `stopAfter` from the settings type, the parser, `formatSettings`, `runKeys`, `NO_RUN_KEYS`, the merge countdown, the runner UI's `plans` write path (which drops it today) and the summary line. The parser goes on ignoring unknown keys, so a file that still holds `stopAfter` reads fine.
4. **The runner UI.** It shows two stop buttons, **Stop now** and **Stop after plan**. **Stop now** is a toggle, as today: it is pressed while the file has `stop: true`, and pressing it again sends `clear`. **Stop after plan** is a single action, never shown as pressed. Its effect shows in the `plans` input. Remove `after-phase` from `scripts/runner-ui/index.html`, `page.ts` and the write route's accepted values in `scripts/runner-ui.ts`.
5. **A recorded stop means the user is needed.** Every other `tr.stop(...)` (failures, BLOCKED, the planner's blocking decision, a park) keeps recording as today and still needs `--resume`. Only the requested stop changes.
6. **The world harness.** `scripts/lib/run-queue-world.ts` has `stopAfterPhase`. Keep or rename it for whatever the tests need, but no test may depend on the removed setting.

**Out of scope.** The cloud path (`npm run run-story`, `scripts/lib/run-story-*.ts`): its records' `stop` is a failure record and is unchanged. `reload`, `skipRetro`, `parallel` and the window checks.

## Tests

In `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `scripts/lib/run-queue-settings.test.ts`, alongside the existing stop tests, which change to match:

- At each step boundary `checkStop` guards (before planning, before the run's budget check, before each phase, before the rebase, before the verify after the rebase, before the audit, before the retro), `stop: true` ends the run with exit 0 and no `stop` in the state file. A plain launch, with no `--resume`, then carries the story on from that step, and the step before it does not run again. The boundary between the rebase and its verify needs a test of its own.
- No stop is checked between the planner and the acceptance of its plan.
- With two slots, a stop in one sets the other down at its next boundary, and neither has a record.
- A signal behaves like `stop: true`, and a second signal still ends at once.
- A failure stop (for example a failed usage reading) still records, exits 3, and needs `--resume`.
- Settings: `--stop after-phase` is refused with the usage message. `after-plan` lowers `plans` and writes no `stopAfter`. `clear` sets `stop` false and `plans` null. A file with a leftover `stopAfter` parses, and it is gone after the next write.
- `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/hooks/deny-run-queue.test.ts` and `scripts/run-queue-cloud.test.ts`: update every use of `after-phase` and `stopAfter`.

## Docs

- `docs/meta/procedures/queues.md`: the **Graceful stop** bullet in *Starting, stopping, resuming*; **Resume** (needed only after a recorded stop, which now means a failure or a block); the settings file's `stop` bullet (any step boundary, no record, exit 0); remove the `stopAfter` bullet and the key from the example block; `plans` (after plan, and `clear` setting it to `null`); the runner UI paragraph (two stop buttons, only **Stop now** a toggle); and the launch-clears sentence.
- The header comment of `scripts/run-queue.ts` (usage line and *Graceful stop*), and the doc comments of `checkStop`, `applyStop` and `RunLimits`.

## Definition of Done

`npm run verify` passes, with the tests above. `grep -rn "stopAfter\|after-phase" scripts docs/meta` finds nothing.
