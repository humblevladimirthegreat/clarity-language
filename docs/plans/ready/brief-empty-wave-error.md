# Brief fails on an empty wave line

**Status:** READY, 2026-12-07, planned by the run queue.
**Epic:** `optimization.md`, the story `brief-empty-wave-error.md` (all of it)
**Related:** [conducting.md § Running with subagents](../../meta/procedures/conducting.md#running-with-subagents), [planning.md § The plan section](../../meta/procedures/planning.md#the-plan-section), [queues.md § The plan check](../../meta/procedures/queues.md#the-plan-check)

## Plan

At the end of the phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story's body is the spec; its two user decisions (2026-12-07) are settled: the new error is inside the charter, since no input that works today changes, and the story builds both the error and the parser fallback. The code as it stands (checked by the planner):

- `scripts/lib/brief-plan.ts`: `PlanPhase` is lines 10-15 (`id`, `wave`, `tail`). `listAfter` is lines 115-121: the first pattern that matches wins, even when `idList` finds no id after it. `parsePhases` is lines 133-147: line 137 computes `noWave` (`/\bno (?:wave|units)\b/i`), line 138 tries `/\bWave:\s*/`, then `/\bunits:\s*/i`, then `/\bwave:?\s+/i`, and line 146 drops `noWave` when it builds the `PlanPhase`. In `parsePlan` (lines 204-215), a plan with no wave line (`hasWaveLine` false, line 209) gets one phase of every unit not marked *conductor*, so that phase's wave can be empty with no wave line at all.
- `scripts/brief.ts`: `jobsFor` is lines 274-295; for `--phase` (lines 282-287) it maps `phase.wave` and `phase.tail` and returns `[]` when both are empty. `BriefError` is line 297; `main` prints its message and exits 2 (lines 376-379).
- `scripts/lib/plan-check.ts`: `planIssues` (lines 54-77) calls `jobsFor` for each phase and pushes each `BriefError` as `phase ${phase.id}: ${error.message}` (lines 59-64), so a message that starts `phase <id>:` would print the id twice.
- `parsePlan` is also read by `scripts/lib/run-queue-state.ts` (`planPhases`, line 198, which counts `wave.length + tail.length`; `nextPhase` skips a phase with 0 units), `scripts/lib/unit-cap.ts` (line 49) and `scripts/lib/run-queue-slots.ts` (line 75, units only). None of them reads a new optional field, and the fallback changes a phase's wave only where it was empty, so none changes for a plan that works today.
- Tests: `scripts/brief.test.ts`, the `parsePlan` block (lines 130-233): line 134 deep-equals the `PHASED` fixture's phases, whose phase 3 is `No wave: O2 (*orchestrator*) does it.` (line 48); line 211 deep-equals phases whose phase 3 is `No units: C1 (*conductor*) does it.` (line 197); line 222 is the no-wave-line plan. `scripts/lib/backlog-standing.test.ts` line 132 deep-equals `[{ id: "1", wave: ["R1", "R2"], tail: [] }]`, so a `noWave` field present on every phase would break it: keep the field optional and set only when true. `scripts/lib/plan-check.test.ts`: `planOf(units, wave)` (lines 13-15) writes `- **P1, the work (wave: ${wave}).** Text.`, so `planOf(units, "")` gives a wave line with no ids.
- `npm run -s plan-check -- docs/plans/active/units.md` prints today one note (a missing grammar-map page under `docs/meta/`) and `ok, with notes`. Of the plans in `docs/plans/ready/`, `who-knows-what.md` phase 3 (`Wave: one fix unit per owning area (…), up to four; …`) names no unit id, so after the change `plan-check` reports it and `brief --phase 3` fails on it: that is the story's point, since today it briefs nothing.

### Phases

One phase, which the conductor carries out in its own checkout with no workers: the change is one rule in three short code slices and two test blocks whose lines are above, the parser field the error reads is in the same change, and a worker's cold start would cost more than the slices.

- **P1, the error and the fallback.** Units: C1 (*conductor*), which the conductor carries out itself, with no worker. Checks: as under [Checks](#checks). Commits: as under [Commits](#commits).

### Units

**C1 Fail on an empty wave line** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. No procedure; the rule is [conducting.md § Running with subagents](../../meta/procedures/conducting.md#running-with-subagents) step 2 (what `brief` writes and refuses) and the story, `optimization.md#charter` for *output never changes*. It reads the slices named under [Plan](#plan), not the whole files. Before any edit, it saves today's output: `npm run -s plan-check -- PLAN` for `docs/plans/active/units.md` and each plan in `docs/plans/ready/` other than this one, into `tmp/scratch/brief-empty-wave-error-before/`.
(1) **The error.** In `scripts/lib/brief-plan.ts`, add `noWave?: true` to `PlanPhase` with a doc comment (the bullet says *no wave* or *no units*: a phase with no worker units on purpose), and set it in `parsePhases` line 146 only when the bullet's `noWave` is true, so every other phase's object is as today. In `jobsFor` (`scripts/brief.ts`), after `findPhase`, throw a `BriefError` whose message is `phase <id>: no units in its wave line; name them as Units: A1, A2., or write no units for a phase with none` (the phase's id in place of `<id>`) when `plan.hasWaveLine`, the phase's wave and tail are both empty, and `phase.noWave` is not set. A plan with no wave line (`parsePlan`'s one phase of every unit not marked *conductor*) never throws, since it has no wave line to be empty. In `planIssues` (`scripts/lib/plan-check.ts` lines 59-64), push a `BriefError`'s message as is when it already starts with `phase ${phase.id}: `, else with that prefix as today, so every other issue prints as today. Tests: in `scripts/brief.test.ts`, `jobsFor` throws `/^phase 2: no units in its wave line/` on a plan whose phase 2 bullet is `Wave: one fix unit per area.`, and returns `[]` for `PHASED`'s phase 3 (`No wave:`) and for a `No units:` phase; update the deep-equals at lines 134 and 211 for `noWave: true` on their phase 3. In `scripts/lib/plan-check.test.ts`, `planOf([unit("A1", …), unit("A2", …)], "")` gives exactly the issue `phase 1: no units in its wave line; …` (one `phase 1:`), and `planOf(…, "no units")` gives no issue.
(2) **The fallback.** In `parsePhases` (`scripts/lib/brief-plan.ts` line 138), take a `units:` match only when it yields at least one unit id: try each `units:` match in the bullet in order and keep the first that does, and when none does, fall through to `/\bwave:?\s+/i` (the `Wave:` pattern is still tried first, as today). Keep `listAfter` for the other patterns; a small helper for the units pattern, with a doc comment naming the case it fixes (a prose *The units:* line nested under the bullet shadowing its `(wave: A1, A2)`), is enough. Test in the `parsePlan` block of `scripts/brief.test.ts`: a bullet `- **Phase 1, two units (wave: A1, A2).** Text.` with a nested line `  The units: each edits one file.` gives the wave `["A1", "A2"]`; a bullet `Units: B1. The units: below.` still gives `["B1"]`.
**Same output**, after item 2: `npm test -- scripts/brief.test.ts`, `npm test -- scripts/lib/plan-check.test.ts` and `npm test -- scripts/lib/backlog-standing.test.ts` pass. Then run `plan-check` again on each plan saved before item 1 and `diff` against the saved output: `docs/plans/active/units.md` prints the same (the story's Definition of Done), and the only other difference is the new issue on `who-knows-what.md` phase 3, which the conductor notes in its phase report.
**May edit:** `scripts/lib/brief-plan.ts`, `scripts/brief.ts`, `scripts/lib/plan-check.ts` (the `catch` in `planIssues` only), `scripts/brief.test.ts`, `scripts/lib/plan-check.test.ts`, `tmp/scratch/brief-empty-wave-error-before/`

### Rule digest

> The change is the story's and no more: `brief --phase` and `plan-check` fail on a phase whose wave line names no units, unless the bullet says *no wave* or *no units*, and a `units:` match that names no unit id no longer hides the bullet's `wave:` list. No input that works today changes: a plan with no wave line, a `No units:` / `No wave:` phase, a phase with only a tail, and every wave that names at least one id parse and brief as now, and `plan-check` prints every issue it printed before word for word. `PlanPhase` gains one optional field, set only when true; no other export of `brief-plan.ts` changes shape. No plan under `docs/plans/` and no file under `docs/backlog/` is edited, except this plan's consolidation. Code style matches the file around it by hand (no prettier).
>
> **Reserved:** `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/lib/unit-cap.ts`.

### Checks

- At the phase's start: `npm run verify -- --baseline --reuse`, in the background.
- After C1: `npm test -- scripts/brief.test.ts` and `npm test -- scripts/lib/plan-check.test.ts` pass, and `npm run -s plan-check -- docs/plans/active/units.md` prints the same as before (C1's *Same output* line); then `npm run verify -- --changed`: no new errors. These are the story's Definition of Done.
- The final check: one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.

### Commits

One commit, with the run's trailer:

1. `brief, plan-check: fail on a phase whose wave line names no units; a units: line with no ids no longer hides the wave` (items 1 and 2)

Then the plan's consolidation and landing commit, as for any plan.

## Open decisions

1. **The error's wording and the plan check's prefix.** *Autonomous.* The story writes the message as `phase <id>: no units in its wave line; …`, and `planIssues` already prefixes `phase <id>: `, which would print the id twice. **Recommendation:** keep the story's message, so `brief --phase` names the phase on its own, and have `planIssues` add its prefix only when the message lacks it (item 1); every message `plan-check` prints today keeps its words.
