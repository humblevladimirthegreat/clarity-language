---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 12,
  "defer_until": null,
  "reload": true
}
---
The runner measures and forecasts its spend in **calculated points** (its sessions' USD cost times a fixed conversion rate), not in 7-day window deltas. It forecasts by units, not phases, and retires the `phasePrice` setting for learned prices per unit and per conductor, and after every story it reports how much of the window's movement its own spend does not explain (**Unaccounted Points**).

**Design authority:** none. This is runner tooling only: no grammar page, `data/` file or site output changes. The settled design is this story's body, agreed with the user on 2026-12-09; part 3's unit and conductor prices on 2026-12-10. `docs/meta/procedures/queues.md` (and `runs.md` where it states the phase budget check) changes in the same commit as the code that changes what it describes.

## Terms

- **Point reading:** the raw 0–100 `used_percentage` of the 7-day window, as the API gives it.
- **Calculated points:** a USD cost × the conversion rate.
- **Unaccounted Points:** (point reading now − point reading at the start of tracking) − the calculated points of the run's USD since the start of tracking.
- **Unit price:** the calculated points one unit's workers cost, on the unit's model.
- **Conductor price:** the calculated points a phase's conductor costs on its own, apart from its workers, on the conductor's model.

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
- **Phase data:** `PhaseCost` keeps the phase's USD in place of `delta`; `StepCost` keeps the step's before and after readings in place of `points`. The `full-runs.jsonl` lines the runner annotates carry the step's start reading beside the `usage` they already have, and drop `points_7d`. `budget_points` becomes the forecast in calculated points (renamed to say so). `run-stats` reads both the old and the new fields, and its forecast lines set each phase's forecast against its USD converted, not against its reading delta, so the quarter margin can be tuned from them.

## 3. Forecasts in calculated points; `phasePrice` retired

The ceiling stays a point reading. Every check compares the current point reading plus forecasts in calculated points with it.

Why units: over the 61 phases with a unit count (2026-12-10), a forecast of units × cost per unit missed a phase's dollars by a median ×1.28 on Opus and ×1.20 on Fable, against ×1.41 and ×1.60 for a flat cost per phase; over whole plans on Opus, ×1.32 against ×1.49. A phase's conductor costs about $0.80 + $0.15 per unit on Opus and about $3 on Fable, so the phase count still matters, but much less than the units do.

- **Where the prices are learned from:** the phase lines of the main checkout's `tmp/state/full-runs.jsonl` (the run folds keep every run's), which carry `units` (each planned unit's workers, USD and model) and `conductor_usd` since `ccffe68ba`, and on older lines once `npm run run-stats -- --backfill --write` has run. A unit no worker ran, or one with no USD, is skipped.
- **Learned unit price:** the pooled calculated points per unit (pooled USD ÷ units) over the most recent priced units on one model, about 60 units (the planner picks the window). A unit is priced on its own model: the `model` its plan's agent line gives, turned from `opus` into `fable` while `fableOverride` is on, as the hook does at launch. A plan's units may be on `fable`, `opus`, `sonnet` or `haiku`, so the conductor's model is not a stand-in for theirs.
- **Learned conductor price:** the mean calculated points of `conductor_usd` over the most recent phases on the conductor's model, about 20 phases.
- **Phase forecast:** the conductor price plus the unit price of each of the phase's units, plus a quarter, as now. The phase budget check uses it.
- **Plan forecast:** the phase forecasts of every phase the plan has left, plus the planning cost once for a story not yet planned. It replaces `phasePrice` in the plan budget check and in the other slots' remaining work.
- **The planner's budget:** the room under the ceiling in calculated points, less the planning cost, with the learned unit price of each model and the conductor price, in place of a phase count. The planner plans at most what its plan forecast fits in that room and hands the rest back as a carryover, as now; a wider phase then costs only its units, and a cut only one more conductor price.
- **Learned planning cost:** the mean calculated points per `planning` step, over the same kind of window. The plan budget check adds it once to each story's forecast, and the planner's budget leaves room for it.
- **Prices follow the model in use.** A unit or a phase costs different USD on Fable and on Opus, so every learned price pools only records on the model the forecast step will run on. A unit's model is its own, as above; a phase's model is the conductor's resolved model (`fable` while `fableOverride` is on, else `opus`), read from the settings at the time of the forecast, so turning the override on or off mid-run changes the next forecast. The `costs` and `spent` entries of a phase already record that model. A `planning` step does not yet, so the runner now records the planner's resolved model on it. A record with no model counts as `opus` for a phase, as now. For a planning step, a record with no model is used only when there is no planning history on the model. When a model has no history at all, the forecast uses the price of the nearest model that has some, the dearer one first (in price order: `fable`, `opus`, `sonnet`, `haiku`), so a cheap model's unit is forecast high rather than low, and then the no-history default. The runner's log line for a forecast names the model it priced for.
- **No-history defaults:** a unit price, a conductor price and a planning cost, constants in the module of part 1, used only when there is no history to learn from.
- **Retire `phasePrice`:** remove the standing key from the settings schema, the `--phase-price` flag, its field in the runner UI's settings form, and its mention in the settings summary line and the planner prompt (which states the learned unit and conductor prices instead). A settings file that still holds `phasePrice` loads without error, and the key is ignored.

## 4. Run totals and Unaccounted Points

- **Run tracking:** the runner keeps, for the run, the USD total of every session it starts (planner, plan checker, phases, retro, optimize, run merger, auditor, any slot) since tracking started, and the point reading when tracking started. Tracking starts at launch. It survives a reload and `--resume`, which continue the same run.
- **After every story** (done, parked or stopped), the runner takes a reading and logs the run's calculated points since tracking started, the point readings then and now, and Unaccounted Points.
- **Reset:** when Unaccounted Points falls below **−2**, the window has been reset (manual resets need not move `resets_at`, so the reading alone decides; the −2 margin absorbs whole-point rounding). The runner logs the reset, then restarts tracking from the current reading with a USD total of 0.
- **The log:** each report and each reset appends a line to `tmp/state/runner-usage.jsonl` (built with `tmpPath()`): the time, the kind (`story` or `reset`), the story and `run_id`, the USD total since tracking started, the start and current readings with their `resets_at`, and how many slots were busy. No calculated points. With more than one slot busy, the current reading includes work another slot has not yet been charged for, so the busy-slot count lets a later analysis keep or drop those lines.
- **What the log is for:** later analysis of how many points were spent outside the runner over a period: the reading movement minus the converted USD between two lines of the same tracking span, summed across spans. This story writes the log, not the analysis tool.

## Definition of Done

- `npm test` passes, with tests for: the conversion and the never-stored rule (a changed rate reprices an old record); epic spend including done stories and counting the unpriced ones; the learned unit, conductor and planning prices and their defaults, each pooled per model, with `fableOverride` on and off picking different prices; a unit priced on its own model, not its conductor's (a `sonnet` unit under an `opus` conductor), and one on a model with no history priced from the nearest dearer model; a skipped unit no worker ran; the phase forecast summing its units' prices and one conductor price, and the plan forecast summing its phases and the planning cost; a settings file with `phasePrice` loading; the Unaccounted Points report, the reset below −2 and the restart of tracking; tracking across a reload.
- The runner UI shows calculated points wherever it showed dollars (checked in `npm run runner-ui`).
- `queues.md` (the window, the settings file's standing keys, sessions and costs) and `runs.md`'s phase budget check describe calculated points, the learned unit and conductor prices, the forecasts by units, the run report and the log, and no longer mention the phase price.
- `planning.md`'s *Where the tokens go* states a phase cut's cost from `npm run run-stats` (the conductor's own cost per phase and the cost per unit, by model) in place of its 230k-tokens-plus-70k-per-unit estimate, and *Phases* gives the reason to prefer fewer, wider phases in those terms.
