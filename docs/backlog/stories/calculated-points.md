---
{
  "status": "todo",
  "epic": null,
  "priority": 1.5,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "reload": true
}
---
The runner measures and forecasts its spend in **calculated points** (its sessions' USD cost times a fixed conversion rate), not in 7-day window deltas. It retires the `phasePrice` setting for learned prices, and after every story it reports how much of the window's movement its own spend does not explain (**Unaccounted Points**).

**Design authority:** none. This is runner tooling only: no grammar page, `data/` file or site output changes. The settled design is this story's body, agreed with the user on 2026-12-09. `docs/meta/procedures/queues.md` (and `runs.md` where it states the phase budget check) changes in the same commit as the code that changes what it describes.

## Terms

- **Point reading:** the raw 0–100 `used_percentage` of the 7-day window, as the API gives it.
- **Calculated points:** a USD cost × the conversion rate.
- **Unaccounted Points:** (point reading now − point reading at the start of tracking) − the calculated points of the run's USD since the start of tracking.

## Rules that hold throughout

- **Calculated points are never stored.** Every record stores USD, and every reader converts on the fly, so a later change to the rate reprices old records too. Logs and the UI print calculated points; files keep dollars.
- **Readings, not deltas.** Where a step or phase records the window, it stores its point readings (before and after, with `resets_at`), not a delta. Readers derive a delta when they need one. Older records that hold only `points`, `delta` or `points_7d` stay readable; nothing is backfilled.
- **Insufficient data is skipped, not backfilled.** A story, step or phase with no USD is left out of a total or average. Where a total leaves some out, it says how many (as the UI's `unpriced` count does now).

## 1. The conversion rate

A browser-safe module (no Node APIs, so `scripts/runner-ui/` can import it; `docs/meta/code-layout.md#browser-entries`) holds `POINTS_PER_USD = 0.081`, with a comment on how it was measured. On 2026-12-09, 11 stories run back to back by the runner moved the window from 39 to 60 (21 points) for $259.17 of runner sessions, from `meta-docs-engine-solver-realizer` to `meta-docs-briefs-by-task`. The module also holds the conversion function and the no-history defaults of part 3. Whole-point readings make the rate good to about ±5%; `npm run run-stats` already reports dollars per point, and it is how the rate is retuned.

## 2. Costs in calculated points

- **Runner UI:** every user-facing cost shows calculated points instead of dollars (`scripts/runner-ui/stage-view.ts` `spend()` and its callers, and anything else on the page that prints USD).
- **Epic spend counts done stories.** An epic's spend sums every story of the epic, those in `docs/backlog/done/` included, from their state files' `spent` USD. A done story whose state file has no USD is skipped and counted in the unpriced figure.
- **Runner log:** where the runner logs what a phase (or any step) cost, it logs calculated points from the step's USD, not the reading delta. The readings may still be printed beside it as readings.
- **Phase data:** `PhaseCost` keeps the phase's USD in place of `delta`; `StepCost` keeps the step's before and after readings in place of `points`. The `full-runs.jsonl` lines the runner annotates carry the step's start reading beside the `usage` they already have, and drop `points_7d`. `budget_points` becomes the forecast in calculated points (renamed to say so). `run-stats` reads both the old and the new fields.

## 3. Forecasts in calculated points; `phasePrice` retired

The ceiling stays a point reading. Every check compares the current point reading plus forecasts in calculated points with it.

- **Phase budget check:** the forecast is the phase's units × the pooled calculated points per unit (pooled USD ÷ pooled units, converted), plus a quarter, as now. It still pools only phases on the same conductor model, since a unit costs different USD on different models.
- **Learned phase price:** replaces `phasePrice` in the planner's budget, the plan budget check and the other slots' remaining phases. It is the mean calculated points per phase over the most recent finished phases with USD (the planner picks the window, about 20 phases, across all stories' state files including done ones).
- **Learned planning cost:** the mean calculated points per `planning` step, over the same kind of window. The plan budget check adds it once to each story's forecast, and the planner's budget leaves room for it.
- **Prices follow the model in use.** A phase costs different USD on Fable and on Opus, so every learned price pools only records on the model the forecast step will run on, as the phase budget check already does. A phase's model is the conductor's resolved model (`fable` while `fableOverride` is on, else `opus`), read from the settings at the time of the forecast, so turning the override on or off mid-run changes the next forecast. The `costs` and `spent` entries of a phase already record that model. A `planning` step does not yet, so the runner now records the planner's resolved model on it. A record with no model counts as `opus` for a phase, as now. For a planning step, a record with no model is used only when there is no planning history on the model. When the model has no history at all, the forecast uses the other model's price, so it still has a figure, and then the no-history default. The runner's log line for a forecast names the model it priced for.
- **No-history defaults:** constants in the module of part 1, used only when there is no history to learn from. The phase budget check's fallback uses the phase default too.
- **Retire `phasePrice`:** remove the standing key from the settings schema, the `--phase-price` flag, its field in the runner UI's settings form, and its mention in the settings summary line and the planner prompt (which states the learned price instead). A settings file that still holds `phasePrice` loads without error, and the key is ignored.

## 4. Run totals and Unaccounted Points

- **Run tracking:** the runner keeps, for the run, the USD total of every session it starts (planner, plan checker, phases, retro, optimize, run merger, auditor, any slot) since tracking started, and the point reading when tracking started. Tracking starts at launch. It survives a reload and `--resume`, which continue the same run.
- **After every story** (done, parked or stopped), the runner takes a reading and logs the run's calculated points since tracking started, the point readings then and now, and Unaccounted Points.
- **Reset:** when Unaccounted Points falls below **−2**, the window has been reset (manual resets need not move `resets_at`, so the reading alone decides; the −2 margin absorbs whole-point rounding). The runner logs the reset, then restarts tracking from the current reading with a USD total of 0.
- **The log:** each report and each reset appends a line to `tmp/state/runner-usage.jsonl` (built with `tmpPath()`): the time, the kind (`story` or `reset`), the story and `run_id`, the USD total since tracking started, the start and current readings with their `resets_at`, and how many slots were busy. No calculated points. With more than one slot busy, the current reading includes work another slot has not yet been charged for, so the busy-slot count lets a later analysis keep or drop those lines.
- **What the log is for:** later analysis of how many points were spent outside the runner over a period: the reading movement minus the converted USD between two lines of the same tracking span, summed across spans. This story writes the log, not the analysis tool.

## Definition of Done

- `npm test` passes, with tests for: the conversion and the never-stored rule (a changed rate reprices an old record); epic spend including done stories and counting the unpriced ones; the learned phase and planning prices and their defaults, each pooled per model, with `fableOverride` on and off picking different prices; a settings file with `phasePrice` loading; the Unaccounted Points report, the reset below −2 and the restart of tracking; tracking across a reload.
- The runner UI shows calculated points wherever it showed dollars (checked in `npm run runner-ui`).
- `queues.md` (the window, the settings file's standing keys, sessions and costs) and `runs.md`'s phase budget check describe calculated points, the learned prices, the run report and the log, and no longer mention the phase price.
