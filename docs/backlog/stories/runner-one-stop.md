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
Make the settings file's `plans` the queue runner's only stop. `plans` `0` ends each slot at its next step boundary, records no stop, and exits 0. **Stop now** sets `plans` to `0`, and **stop after plan** lowers it to the number of stories under way. The `stop` and `stopAfter` settings keys and the **after phase** stop go away.

**Design authority:** none. This is runner tooling only. `docs/meta/procedures/queues.md` changes in the same commit as the code (see **Docs**). The change is in the runner's machinery, which is on the always-review list (`docs/meta/procedures/backlog.md#kinds`), so the user set this story's priority by hand.

## Today

`npm run run-queue -- --stop [now|after-phase|after-plan|clear]`, the runner UI's three stop buttons, and the settings file (`tmp/state/queues/runner.settings.json`) ask for one of three stops (`docs/meta/procedures/queues.md#starting-stopping-resuming`, `#the-settings-file`):

- **now** sets `stop: true`. `QueueRun.checkStop` (`scripts/run-queue.ts`) checks it at every step boundary: before planning, the plan check, each phase, the rebase, the verify after the rebase, the audit and the retro (the calls in `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-phases.ts`). It lets the running step finish, then **records** a stop in the story's state file, commits it, and exits 3. The next launch needs `--resume`. Between two stories it exits 0 and records nothing (`fill()` in `scripts/run-queue.ts`). The first SIGINT or SIGTERM does the same as `stop: true` (`deps.stopRequested`).
- **after phase** sets `plans` to 0. `checkStop` acts on `plans` `0` only at phase boundaries (its `phase = true` calls) and at the top of the loop (`fill()`). A story that is planning runs on to its first phase, and a story in its merge steps runs through to the merge. Nothing is recorded, and the runner exits 0.
- **after plan** lowers `plans` to the number of stories under way, never raising it.
- `stopAfter` records which of the two lowered `plans`, and the value it had before. It exists only so that `--stop clear`, another stop, or a launch can put that value back, and so the UI knows which button to show as pressed (`scripts/runner-ui/page.ts`, `stopOf`). The runner never reads it to decide whether to stop. Each merge counts it down along with `plans` (`scripts/lib/run-queue-settings.ts`: `applyStop`, the merge countdown, `parseSettings`, `runKeys`, the summary line).

`plans` is how many more plans the run may merge. A merge counts it down (`countMerge` in `scripts/lib/run-queue-phases.ts`) only once the story's slot has ended, after its retro and optimize, so a story that brings it to `0` has already finished.

The recorded stop mixes two meanings: *the user asked for a stop* and *something needs the user* (a BLOCKED phase, a failed commit, a failed usage reading, the planner's blocking decision). So a stop the user asked for looks like a failure, and it needs `--resume`.

The runner can already set a story down at any step boundary without a record. `QueueRun.halt` does it to the other slots once one slot stops, and a reload does it too. The next launch carries the story on from its status and from the first end step its `spent` does not record. The runner UI's **no slot** card shows such a story ("goes on at retro").

## The change

1. **`plans` `0` stops at any step boundary.** Wherever `checkStop` runs today (except inside planning, item 2), `plans` `0` ends the slot as the *no plans left* end does today at a phase: the running step finishes (a `PARTIAL` phase also finishes its rest), the story keeps its status and state as `halt` leaves them, nothing is recorded, and once every slot has ended the runner exits 0. The next launch carries the story on without `--resume`. The `phase` argument of `checkStop` no longer gates `plans`; it stays only for the reload (item 6). `fill()` goes on holding new stories while `plans` is at or below the number busy, and ending the run between stories when it is `0`.
2. **Planning is one step.** `pick` carries on a `todo` story only if it has a recorded stop (`carried()` in `scripts/run-queue.ts`), and the planner always starts over on a resumed `todo` story (`plan()` in `scripts/lib/run-queue-planning.ts`). So a stop between the planner and its plan check would throw away the plan that was just written. The stop is therefore not checked inside planning. That covers the plan check, its revision and the carryover. It is checked before planning starts (where nothing has been done yet, so the story stays plain `todo`) and next at `the run` boundary, once the story is `planned`. The hold-wait check in `holdOnFootprint`'s loop stays, if the plan is already accepted there. Otherwise it moves after the acceptance. Settle which by reading the code.
3. **The settings and the CLI.** Remove the `stop` and `stopAfter` keys from the settings type, the parser, `formatSettings`, `runKeys`, `NO_RUN_KEYS`, the merge countdown, the runner UI's `plans` write path and the summary line. The parser goes on ignoring unknown keys, so a file that still holds either reads fine. `--stop` takes `now` (the default), `after-plan` or `clear`, and `STOP_WHENS` loses `after-phase`:
   - `now` sets `plans` to `0`.
   - `after-plan` lowers `plans` to the number of stories under way, never raising it. With none under way that is `0`.
   - `clear` sets `plans` to `null`. Nothing remembers an earlier value. (The user accepted losing the earlier `plans` value, 2026-12-08, and accepted that a stop now overwrites the count too.)

   A launch no longer clears any stop: it clears `reload` only, and `plans` stands as the file holds it unless `--plans` or `--ceiling` replaces the run keys. A launch whose file holds `plans` `0` exits 0 at once, as it does today, and its log line names the way on: `--plans N`, or `--stop clear` for no cap.
4. **Signals.** The first SIGINT or SIGTERM makes this process read `plans` as `0` from then on, without writing the file, so a plain relaunch carries on with the file's limits. It records no stop. A second signal still ends every child process group at once.
5. **The log says why `plans` is `0`.** When the runner's own countdown brought it to `0`, the end line says so as today (`N plan(s) merged, no plan left in the plans limit`). When the file held `0` without that (a `--stop`, the UI, a hand edit) or a signal came, the line says the run was stopped on request. Each names the story and the step it goes on at.
6. **The reload keeps its own boundaries.** `reload` and a merge's `reloadAfter` still end a slot only at a phase boundary (before the next phase or the run's budget check, after a `PARTIAL` phase's rest) or between stories, as today. Only the docs that define them by "where `plans` `0` would" need their own wording.
7. **The runner UI.** It shows two stop buttons, **Stop now** and **Stop after plan**. **Stop now** is a toggle: it shows as pressed while the file's `plans` is `0`, whatever set it, and pressing it again sends `clear`. **Stop after plan** is a single action, never shown as pressed. Its effect shows in the `plans` input. Remove `after-phase` from `scripts/runner-ui/index.html`, `page.ts` and the write route's accepted values in `scripts/runner-ui.ts`, and everything that reads `stop` or `stopAfter` from the settings.
8. **A recorded stop means the user is needed.** Every other `tr.stop(...)` (failures, BLOCKED, the planner's blocking decision, a park) keeps recording as today and still needs `--resume`. Only the requested stop changes.
9. **The world harness.** `scripts/lib/run-queue-world.ts` has `stopAfterPhase`. Keep or rename it for whatever the tests need, but no test may depend on a removed setting.

**Out of scope.** The cloud path (`npm run run-story`, `scripts/lib/run-story-*.ts`): its records' `stop` is a failure record and is unchanged. `skipRetro`, `parallel` and the window checks. The state file's `stop` record, which item 8 keeps.

## Tests

In `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `scripts/lib/run-queue-settings.test.ts`, alongside the existing stop and plans tests, which change to match:

- At each step boundary `checkStop` guards (before planning, before the run's budget check, before each phase, before the rebase, before the verify after the rebase, before the audit, before the retro), `plans` `0` in the file ends the run with exit 0 and no `stop` in the state file. A launch with `--plans 1`, with no `--resume`, then carries the story on from that step, and the step before it does not run again. The boundary between the rebase and its verify needs a test of its own.
- No stop is checked between the planner and the acceptance of its plan.
- `plans` `1`: the running story runs through its retro, merges, and the runner exits 0 before planning the next story, as today.
- With two slots, `plans` `0` sets both down at their next boundaries, and neither has a record. With `plans` `1` and two under way, the first merge brings it to `0` and the other slot is set down at its next boundary.
- A signal behaves like `plans` `0`, leaves the file's `plans` as it was, and a second signal still ends at once.
- A failure stop (for example a failed usage reading) still records, exits 3, and needs `--resume`.
- A reload asked mid-planning still waits for the next phase boundary.
- Settings: `--stop after-phase` is refused with the usage message. `now` sets `plans` to `0`; `after-plan` lowers `plans` and never raises it; `clear` sets `plans` to `null`. None writes `stop` or `stopAfter`. A file with a leftover `stop` or `stopAfter` parses, and both are gone after the next write. A plain launch keeps `plans` `0`.
- `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/hooks/deny-run-queue.test.ts` and `scripts/run-queue-cloud.test.ts`: update every use of `after-phase`, `stopAfter` and the settings `stop` key.

## Docs

- `docs/meta/procedures/queues.md`:
  - *Starting, stopping, resuming*: the **Graceful stop** bullet (the three `--stop` values as item 3 gives them, the signal as item 4) and **Resume** (needed only after a recorded stop, which now means a failure or a block).
  - The settings file: remove `stop` and `stopAfter` from the example block and their bullets. Rewrite the `plans` bullet, whose `0` sub-bullet becomes *stops at the next step boundary* with the planning exception, and say that a stop now and stop after plan are writes of `plans`. The `reload` bullet names its own wait points instead of "where `plans` `0` would", and its standing keys lose `stop`. In the closing paragraph, the missing-key defaults and the sentence on what a launch clears.
  - The runner UI paragraph: two stop buttons, only **Stop now** a toggle, pressed while `plans` is `0`.
- The header comment of `scripts/run-queue.ts` (usage line, `--plans`, the settings sentence, *Graceful stop*, *Reload*), and the doc comments of `checkStop`, `fill`, `applyStop` and `RunLimits`.

## Definition of Done

`npm run verify` passes, with the tests above. `grep -rn 'stopAfter\|after-phase\|stop: true\|stop: false\|"stop": true\|"stop": false' scripts docs/meta` finds nothing.
