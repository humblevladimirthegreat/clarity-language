---
{
  "status": "finishing",
  "epic": null,
  "priority": 0.1,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Two more graceful stops for the queue runner, each set from the runner UI: a **stop at a time**, after which the runner starts no new story, and a **stop after a story**, which lets the runner run until one chosen story is under way, then starts no new story and exits once the stories under way finish.

**Design authority:** `docs/meta/procedures/queues.md` (runner and runner UI only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## Shared rules

Both are graceful stops in the sense of [starting, stopping, resuming](../../meta/procedures/queues.md#starting-stopping-resuming): they record no stop, the runner exits 0 once every slot has ended, and the next launch carries on without `--resume`.

- **Starting a story** means the runner taking a story from `next` and beginning to plan it. A refill counts as a new story. Taking up a story already under way (a `no slot` story going on at its step, a resumed story) is not a start, so neither stop holds it back.
- **Stories under way** when a stop takes hold go on to their merge, retro and optimize included, as with **Stop after story** today. Neither stop ends a slot at a step boundary.
- Both live in [the settings file](../../meta/procedures/queues.md#the-settings-file) as run keys, written through the same parser as the other keys (a bad value is refused with a message), and the runner reads them each time it would start a story, so a change takes effect at the next start.
- `--status` and the runner UI's status show each one while it is set.

## Stop at a time

- **Setting it.** The UI's controls get a time picker: a time of day only, no date. The stop is the next moment that time of day comes round, in the browser's local time: usually later the same day, or the next day when the time has already passed today (setting tonight for tomorrow morning). So it is never more than 24 hours ahead. The page converts it to an absolute timestamp before writing it, since the container's clock may be on another time zone, and shows the resolved date and time beside the picker (for example *today 18:00* or *tomorrow 07:30*). Clearing the picker removes the stop.
- **The key.** A run key, `stopAt`: an ISO timestamp or `null`. Once that moment has passed, the runner starts no new story.
- **Launch flag.** `npm run run-queue -- --stop-at HH:MM` sets it the same way, in the machine's local time, resolved to the next time that time of day comes round.
- **Clearing.** A launch other than a reload's clears a `stopAt` that has passed, and logs that it did, as it now sets a `stories` of `0` to `null`. A reload keeps it.
- **The pressed state.** While a `stopAt` is set and has not passed, the control shows it as set; once it has passed and the runner is still finishing stories under way, the status says the runner is stopping at the time.

## Stop after a story

- **Marking it.** Every story not `done` gets a **Stop after** button, in its backlog row and on its slot card. Only one story carries the mark: marking another moves it. Pressing it on the marked story clears it. The marked story shows the button pressed, in the backlog and on its card.
- **The key.** A run key, `stopAfter`: a story id or `null`. `npm run run-queue -- --stop after-story <id>` sets it from the command line; `--stop clear` clears it along with `stories`.
- **What it does.** Until the marked story is under way, the runner runs as usual, in every slot. Once the marked story is under way, the runner starts no new story in any slot. The stories under way, the marked one and those already in other slots, go on to their merge, and once every slot has ended the runner exits 0 and clears `stopAfter`.
- **Marking a story already under way** works the same: no new story starts, and the runner exits once the slots are empty. That matches **Stop after story** today, which is expected.
- **A story that never gets under way.** When the marked story is blocked or `next` passes it over, the runner keeps going and the mark stays; the UI shows it as waiting.
- **A park** of the marked story counts as finishing: the runner starts no new story and exits once the other slots are empty. A recorded stop of it stops the runner as any stop does.
- **Carryover.** When the marked story's planner hands back a carryover story, the runner still stops after the marked story merges and does not run the carryover.
- **Clearing.** The mark clears when it fires, when the marked story is deleted, and on a launch other than a reload's when the marked story is `done`.

## Docs

Update `docs/meta/procedures/queues.md` in the same change: the settings file's run keys, *Starting, stopping, resuming* (the flags and the graceful stop), the runner UI paragraph (the time picker, the **Stop after** button and its pressed state, the status rows), and `--status`.

## Where the code is

Settings parsing and writes in `scripts/lib/run-queue-settings.ts`, launch flags in `scripts/lib/run-queue-args.ts`, the start-a-story check in `scripts/run-queue.ts` and `scripts/lib/run-queue-phases.ts`, `--status` in `scripts/lib/run-queue-status.ts`, and the page in `scripts/runner-ui.ts` and `scripts/runner-ui/` (`settings-form.ts`, `page.ts`, `story-marks.ts`). Each has a test file beside it.

## Definition of Done

- Tests cover: resolving a time of day to the next moment it comes round, today and tomorrow; no start after `stopAt` with stories under way finishing; a passed `stopAt` cleared at launch and kept at reload; `stopAfter` holding every slot once the marked story is under way; a park of the marked story ending the run; a carryover not run; the mark moving and clearing; the settings parser refusing a bad `stopAt` or `stopAfter`.
- `npm run verify -- --since origin/main` passes.
