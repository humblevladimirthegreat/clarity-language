---
{
  "status": "finishing",
  "epic": null,
  "priority": 0,
  "after": [
    "retro-pack"
  ],
  "related": [
    "retro-skip-small-stories"
  ],
  "size": 1,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Make the retro gate skip the retro and the optimize only for a [small story](../../meta/procedures/queues.md#small-stories), the planner's one-phase story, that ran without incident; drop the dollar minimum `retroMinUsd`.

**Design authority:** none (runner tooling only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## The problem

`retro-skip-small-stories` meant to skip the retro for stories whose planning went straight to implementation: the stories [small stories](../../meta/procedures/queues.md#small-stories) defines, which the planner reports as `"small": true` and the runner records as `small` in the state file. What landed gates on cost instead: `retroGate` (`scripts/lib/retro-gate.ts`) skips the retro when the story's `spent` total is under the settings file's `retroMinUsd` (default `$10`) and nothing unusual happened, and never reads `small`. So "small" now means two things: the skip reason reads `small: $3.10, no incident`, and a cheap story of several phases skips its retro while a costly one-phase story does not.

## The design

1. **The gate reads `small`.** `retroGate` skips the retro and the optimize when **both** hold:
   - the story is small: its state file's life record has `small: true` (what `isSmall` in `scripts/lib/run-queue-planning.ts` reads);
   - nothing unusual happened: the same signals as now (a recorded stop, a step name twice in `spent`, a phase with no report, a report whose **Outcome:** is not `DONE` or whose **Incidents:** is missing or anything but `none`, a carryover).

   Otherwise the retro runs. The cost total no longer counts, so a step with no `usd` no longer makes the retro run either. A refill story has no planner and is never small, so its retro always runs. `skipRetro` (the settings file's, and the story field `retro-pack` adds) still skips the retro whatever the gate says, as now.
2. **`retroMinUsd` goes.** Remove the standing key from the settings parser and its defaults (`scripts/lib/run-queue-settings.ts`, `DEFAULT_RETRO_MIN_USD`), the runner UI's field and its POST handling (`scripts/runner-ui.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/page.ts`), the test world's defaults (`scripts/lib/run-queue-world.ts`), and `GateSettings`. A settings file that still holds `retroMinUsd` reads as before with the key ignored, as any unknown key is; the next write of the file drops it.
3. **The words.** The skip reason becomes `small story, no incident`, and the log line `run-queue: retro and optimize for <id> skipped (small story, no incident)`. A run's log line names the first thing that made it run, now `not a small story` when the flag is missing or false. Update the comments that quote the old reason (`scripts/lib/run-queue-state.ts`, `scripts/lib/backlog.ts`, `scripts/lib/run-queue-phases.ts`) and `retro-gate.ts`'s header and doc comments.
4. **Docs.** In [queues.md](../../meta/procedures/queues.md): the retro gate in the loop's step 7 (its first paragraph, the skip entry's example and the log line; drop the sentences on a missing cost and `retroMinUsd` `0`); the settings file's JSON example, its standing-key list and the paragraph on missing keys; and the last sentence of [small stories](../../meta/procedures/queues.md#small-stories), which should say a small story that ran without incident skips its retro. Check [optimizations.md](../../meta/procedures/optimizations.md) and [runs.md](../../meta/procedures/runs.md#phase-report) still read right; they name the gate without its rule.

## Definition of Done

- `retro-gate.test.ts` covers: a small story with no incident skips; a story that is not small runs, however little it cost; a small story with each unusual signal on its own runs; `skipRetro` skips a story that is not small; a resume after a skip runs no second retro and no optimize.
- The settings and runner UI tests no longer name `retroMinUsd`, and a settings file holding it parses with the key ignored.
- `grep -rn retroMinUsd scripts docs/meta` finds nothing.
- `npm run verify` passes.
