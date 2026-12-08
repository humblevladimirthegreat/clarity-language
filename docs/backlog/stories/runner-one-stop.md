---
{
  "status": "merging",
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
Rename the settings file's `plans` to `stories`, and make it the queue runner's only stop. `stories` `0` ends each slot at its next step boundary, records no stop, and exits 0. **Stop now** sets `stories` to `0`, and **stop after story** lowers it to the number of stories under way. The `stop` and `stopAfter` settings keys and the **after phase** stop go away.

**Design authority:** none. This is runner tooling only. `docs/meta/procedures/queues.md` changes in the same commit as the code (see **Docs**). The change is in the runner's machinery, which is on the always-review list (`docs/meta/procedures/backlog.md#kinds`), so the user set this story's priority by hand.

## Today

`npm run run-queue -- --stop [now|after-phase|after-plan|clear]`, the runner UI's three stop buttons, and the settings file (`tmp/state/queues/runner.settings.json`) ask for one of three stops (`docs/meta/procedures/queues.md#starting-stopping-resuming`, `#the-settings-file`):

- **now** sets `stop: true`. `QueueRun.checkStop` (`scripts/run-queue.ts`) checks it at every step boundary: before planning, the plan check, each phase, the rebase, the verify after the rebase, the audit and the retro (the calls in `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-phases.ts`). It lets the running step finish, then **records** a stop in the story's state file, commits it, and exits 3. The next launch needs `--resume`. Between two stories it exits 0 and records nothing (`fill()` in `scripts/run-queue.ts`). The first SIGINT or SIGTERM does the same as `stop: true` (`deps.stopRequested`).
- **after phase** sets `plans` to 0. `checkStop` acts on `plans` `0` only at phase boundaries (its `phase = true` calls) and at the top of the loop (`fill()`). A story that is planning runs on to its first phase, and a story in its merge steps runs through to the merge. Nothing is recorded, and the runner exits 0.
- **after plan** lowers `plans` to the number of stories under way, never raising it.
- `stopAfter` records which of the two lowered `plans`, and the value it had before. It exists only so that `--stop clear`, another stop, or a launch can put that value back, and so the UI knows which button to show as pressed (`scripts/runner-ui/page.ts`, `stopOf`). The runner never reads it to decide whether to stop. Each merge counts it down along with `plans` (`scripts/lib/run-queue-settings.ts`: `applyStop`, the merge countdown, `parseSettings`, `runKeys`, the summary line).

`plans` is how many more stories the run may merge, though its name says plans. A merge counts it down (`countMerge` in `scripts/lib/run-queue-phases.ts`) only once the story's slot has ended, after its retro and optimize, so a story that brings it to `0` has already finished. A launch whose file holds `plans` `0` is refused (`scripts/lib/runner-lock.ts`), except a launch a reload made.

The recorded stop mixes two meanings: *the user asked for a stop* and *something needs the user* (a BLOCKED phase, a failed commit, a failed usage reading, the planner's blocking decision). So a stop the user asked for looks like a failure, and it needs `--resume`.

The runner can already set a story down at any step boundary without a record. `QueueRun.halt` does it to the other slots once one slot stops, and a reload does it too. The next launch carries the story on from its status and from the first end step its `spent` does not record. The runner UI's **no slot** card shows such a story ("goes on at retro").

## The change

1. **Rename `plans` to `stories`.** The settings key, the `--plans` flag (now `--stories`), the `RunLimits` field and every name built on it (`heldReason`'s argument, the lock's launch checks, the cloud path's `plans: 1` in `scripts/run-story.ts` and `scripts/lib/run-story-deps.ts`), the runner UI's input and its `SETTINGS_FIELDS` entry, the usage text in `scripts/lib/runner-lock.ts`, and the words of every log, hold and status line (`plans … left`, `no plan left in the plans limit`, `N plan(s) merged` become `stories … left`, `no story left in the stories limit`, `N stories merged`). `--plans` is refused with the usage message. A leftover `plans` key is ignored like any unknown key, and the next write drops it. So the run that reloads onto this code (`"reload": true`) loses its cap; the user accepted that, 2026-12-08.
2. **`stories` `0` stops at any step boundary.** Wherever `checkStop` runs today (except inside planning, item 3), `stories` `0` ends the slot as the *no plans left* end does today at a phase: the running step finishes (a `PARTIAL` phase also finishes its rest), the story keeps its status and state as `halt` leaves them, nothing is recorded, and once every slot has ended the runner exits 0. The next launch carries the story on without `--resume`. The `phase` argument of `checkStop` no longer gates `stories`; it stays only for the reload (item 7). `fill()` goes on holding new stories while `stories` is at or below the number busy, and ending the run between stories when it is `0`.
3. **Planning is one step.** `pick` carries on a `todo` story only if it has a recorded stop (`carried()` in `scripts/run-queue.ts`), and the planner always starts over on a resumed `todo` story (`plan()` in `scripts/lib/run-queue-planning.ts`). So a stop between the planner and its plan check would throw away the plan that was just written. The stop is therefore not checked inside planning. That covers the plan check, its revision and the carryover. It is checked before planning starts (where nothing has been done yet, so the story stays plain `todo`) and next at `the run` boundary, once the story is `planned`. The hold-wait check in `holdOnFootprint`'s loop stays, if the plan is already accepted there. Otherwise it moves after the acceptance. Settle which by reading the code.
4. **The settings and the CLI.** Remove the `stop` and `stopAfter` keys from the settings type, the parser, `formatSettings`, `runKeys`, `NO_RUN_KEYS`, the merge countdown, the runner UI's `stories` write path and the summary line. The parser goes on ignoring unknown keys, so a file that still holds either reads fine. `--stop` takes `now` (the default), `after-story` or `clear`; `STOP_WHENS` loses `after-phase`, and `after-plan` becomes `after-story`:
   - `now` sets `stories` to `0`.
   - `after-story` lowers `stories` to the number of stories under way, never raising it. With none under way that is `0`.
   - `clear` sets `stories` to `null`. Nothing remembers an earlier value. (The user accepted losing the earlier `plans` value, 2026-12-08, and accepted that a stop now overwrites the count too.)

   `--stop after-phase` and `--stop after-plan` are refused with the usage message. A launch clears `reload`, and a launch that finds `stories` `0` sets it to `null` (no cap) and logs that it did, whether it is a plain launch or `--resume`. It no longer refuses to start there (`scripts/lib/runner-lock.ts`). A `--stories` or `--ceiling` flag replaces the run keys as today, so `--stories N` sets `N` instead. A launch a reload made keeps `stories` `0`, so a stop asked before the reload still stands. Otherwise `stories` stands as the file holds it.
5. **Signals.** The first SIGINT or SIGTERM makes this process read `stories` as `0` from then on, without writing the file, so a plain relaunch carries on with the file's limits. It records no stop. A second signal still ends every child process group at once.
6. **The log says why `stories` is `0`.** When the runner's own countdown brought it to `0`, the end line says so (`N stories merged, no story left in the stories limit`). When the file held `0` without that (a `--stop`, the UI, a hand edit) or a signal came, the line says the run was stopped on request. Each names the story and the step it goes on at.
7. **The reload keeps its own boundaries.** `reload` and a merge's `reloadAfter` still end a slot only at a phase boundary (before the next phase or the run's budget check, after a `PARTIAL` phase's rest) or between stories, as today. Only the docs that define them by "where `plans` `0` would" need their own wording.
8. **The runner UI.** The `plans` input becomes `stories`. The page shows two stop buttons, **Stop now** and **Stop after story**. **Stop now** is a toggle: it shows as pressed while the file's `stories` is `0`, whatever set it, and pressing it again sends `clear`. **Stop after story** is a single action, never shown as pressed. Its effect shows in the `stories` input. Remove `after-phase` from `scripts/runner-ui/index.html`, `page.ts` and the write route's accepted values in `scripts/runner-ui.ts`, rename `after-plan` there, and remove everything that reads `stop` or `stopAfter` from the settings.
9. **A recorded stop means the user is needed.** Every other `tr.stop(...)` (failures, BLOCKED, the planner's blocking decision, a park) keeps recording as today and still needs `--resume`. Only the requested stop changes.
10. **The world harness.** `scripts/lib/run-queue-world.ts` has `stopAfterPhase`. Keep or rename it for whatever the tests need, but no test may depend on a removed setting.

**Out of scope.** The cloud path (`npm run run-story`, `scripts/lib/run-story-*.ts`) beyond the key rename in item 1: its records' `stop` is a failure record and is unchanged. `skipRetro`, `parallel` and the window checks. The state file's `stop` record, which item 9 keeps. Code names that mean a story's plan (`docs/plans/`, the planner, `planFootprint`) keep the word.

## Tests

In `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `scripts/lib/run-queue-settings.test.ts`, alongside the existing stop and plans tests, which change to match:

- At each step boundary `checkStop` guards (before planning, before the run's budget check, before each phase, before the rebase, before the verify after the rebase, before the audit, before the retro), `stories` `0` in the file ends the run with exit 0 and no `stop` in the state file. A plain launch, with no flags, then carries the story on from that step with no cap, and the step before it does not run again. The boundary between the rebase and its verify needs a test of its own.
- No stop is checked between the planner and the acceptance of its plan.
- `stories` `1`: the running story runs through its retro, merges, and the runner exits 0 before planning the next story, as today.
- With two slots, `stories` `0` sets both down at their next boundaries, and neither has a record. With `stories` `1` and two under way, the first merge brings it to `0` and the other slot is set down at its next boundary.
- A signal behaves like `stories` `0`, leaves the file's `stories` as it was, and a second signal still ends at once.
- A failure stop (for example a failed usage reading) still records, exits 3, and needs `--resume`.
- A reload asked mid-planning still waits for the next phase boundary.
- Settings: `--plans`, `--stop after-phase` and `--stop after-plan` are refused with the usage message. `now` sets `stories` to `0`; `after-story` lowers `stories` and never raises it; `clear` sets `stories` to `null`. None writes `stop` or `stopAfter`. A file with a leftover `plans` reads as having no `stories` cap. A leftover `plans`, `stop` or `stopAfter` is gone after the next write. A plain launch and a `--resume` launch that find `stories` `0` start, with `stories` `null` in the file; with `--stories 2` they start with `2`; a launch a reload made keeps `0`.
- `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/runner-launch.test.ts`, `scripts/lib/run-queue-main-writes.test.ts`, `scripts/hooks/deny-run-queue.test.ts`, `scripts/backlog.test.ts`, `scripts/run-story.test.ts`, `scripts/lib/run-story-deps.test.ts` and `scripts/run-queue-cloud.test.ts`: update every use of `plans`, `--plans`, `after-phase`, `after-plan`, `stopAfter` and the settings `stop` key.

## Docs

- `docs/meta/procedures/queues.md`:
  - The launch line and its flags (`--stories N`), and every mention of the limit and its log and status words.
  - *Starting, stopping, resuming*: the **Graceful stop** bullet (the three `--stop` values as item 4 gives them, the signal as item 5) and **Resume** (needed only after a recorded stop, which now means a failure or a block).
  - The settings file: rename `plans` to `stories` in the example block and remove `stop` and `stopAfter` there and from their bullets. Rewrite the `stories` bullet, whose `0` sub-bullet becomes *stops at the next step boundary* with the planning exception, and say that a stop now and stop after story are writes of `stories`, and that a launch other than a reload's sets a `stories` of `0` to `null`. The `reload` bullet names its own wait points instead of "where `plans` `0` would", and its standing keys lose `stop`. In the closing paragraph, the missing-key defaults and the sentence on what a launch clears.
  - The runner UI paragraph: the `stories` input, two stop buttons, only **Stop now** a toggle, pressed while `stories` is `0`.
- The header comment of `scripts/run-queue.ts` (usage line, `--plans`, the settings sentence, *Graceful stop*, *Reload*), and the doc comments of `checkStop`, `fill`, `applyStop`, `countMerge`, `heldReason` and `RunLimits`.

## Definition of Done

`npm run verify` passes, with the tests above. `grep -rnE 'stopAfter|after-phase|after-plan|--plans\b|limits\.plans|"plans"|\bplans: |stop: (true|false)|"stop": (true|false)' scripts docs/meta/procedures/queues.md` finds nothing.
