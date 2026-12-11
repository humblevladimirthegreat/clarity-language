---
{
  "epic": "backlog-store.md",
  "after": [
    "backlog-store-folders"
  ],
  "related": [],
  "size": 4,
  "defer_until": null,
  "reload": true
}
---
Part 5, types (backlog-store.md#part-5-types): branded `StoryId`, `EpicFile`, `RunBranch` and `PhaseName` with one constructor each; a closed step name for `spent[].step`; `MainCheckout` and `RunCheckout` on every writer and reader of tracked files, checked at startup; one Node-free API module with schemas shared by the runner UI's server and page; zod schemas for the settings file and the `full-runs.jsonl` lines; the unused-results lint extended to dropped promises, with every stop returned; `plan-paths.ts` no longer looking in the old epic folders or in `plans/ready/`; three compiler flags on; `loadBacklog` on its caller's clock. Its proofs are its Definition of Done.

## Definition of Done

- Branded `StoryId`, `EpicFile` and `RunBranch`, each with one constructor in `scripts/lib/plan-paths.ts`; `epicFile` replaces the eight copies of `md()` and `runBranch(id)` the `` `run/${…}` `` template strings (25 outside the tests), and the store's keys take `StoryId` or `EpicFile`. The type now named `EpicFile` in `scripts/lib/backlog-files.ts` (an `EpicInfo` without its priority and created date) takes another name, so that the brand has the name alone.
- A branded `PhaseName`, with one constructor in `scripts/lib/plan-paths.ts` and one formatter, is what a phase owner's run records in `phase`, `phases` and `finished`; the formatter ends `"2"` against `"P2"`.
- `spent[].step` is a closed union of every step the runner writes today, `phase <PhaseName>`, `phase <PhaseName> fix` and the rebase forms among them, which `nextEndStep` (`scripts/lib/story-stage.ts`), `landable` (`scripts/lib/run-story-watch.ts`) and the runner UI's refusal take; older entries are widened on read by an upgrade step, not in the write schema. `stepDone` (`scripts/lib/run-story-land.ts`) is not one of them: it takes a `LandingStep`, the cloud landing journal's closed set, and stays as it is.
- The store refuses a `spent` entry with an unknown step.
- The writers of tracked files take `MainCheckout`, handoff and report readers take `RunCheckout`, `plan-paths.ts` takes a branded root, never a string, and `mainCheckout()` and `runCheckout()` check the folder's git folder at startup instead of casting.
- `scripts/lib/runner-api.ts` has no Node imports and holds zod schemas for the GET bodies and each control action's body, with an action union the server switches on with `assertNever`; `scripts/runner-ui/page.ts` imports its types and drops its own copy.
- `tsc -p scripts/runner-ui` fails when a server field is renamed.
- Posting `{ "priority": "2" }` to the runner UI gets a 400 naming `priority`.
- A zod schema parses the settings file, with the keys today's settings file has.
- A zod schema for a `full-runs.jsonl` line sits in `scripts/lib/full-runs-line.ts`; `readRunLines` parses with it, and every reader of the lines (`run-queue-lines.ts`, `token-report-story.ts` and `conduct.ts` among them) takes it from there, with no cast of its own.
- `lint:unused-results` flags an expression statement whose value is a promise from a `QueueRun` method or from the functions `runPhases` or `merge` (`scripts/lib/run-queue-phases.ts`). Every call of the `QueueRun` methods `stop`, `halt` and `yieldSlot`, and of the function `blocked` (`scripts/lib/run-queue-park.ts`), is returned, as in `return tr.stop(...)` and `return blocked(...)`. Today `run-queue-planning.ts` has an `await tr.stop(...)` and `run-queue-phases.ts` an `await blocked(...)` with no `return`.
- The lint's test file has a case for a dropped `await` on a stop.
- A `// @ts-expect-error` test file: a `StoryId` passed where an `EpicFile` is wanted, a run worktree passed to a writer of tracked files, a bare string passed to `plan-paths.ts`, a `spent` entry with a misspelt step.
- `plan-paths.ts` no longer looks in `docs/backlog/epics/ready/` or `docs/backlog/epics/refining/`, and its live plan lookup (`planFile`) no longer looks in `docs/plans/ready/`, which nothing writes; the unused `newPlanFile` goes. `planAt` (`scripts/lib/old-plans.ts`) and `token-report-closure.ts`, which read past commits, keep the old plan paths. The doctor reports a run branch that still has an epic in an old folder, with the `git mv` that settles it.
- `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch` and `noImplicitOverride` are on, and `tsc` passes with them.
- `loadBacklog` takes today's date from its caller, so readiness against `defer_until` uses the runner's injected clock.
- `npm run verify` passes.

## Open decisions

1. **Passages the phase-owner runner made out of date.** Each is left out of the Definition of Done until settled:
   - `backlog-store.md#part-5-types` *`PhaseName` is what `planPhases` returns and what `phase`, `phases` and `finished` hold*: `planPhases` (`scripts/lib/old-plans.ts`) now reads old plans only. Rewrite: `PhaseName` is what a phase owner's run records in `phase`, `phases` and `finished`, with one formatter.
   - *A closed step name*: the fixed steps and the `phase <PhaseName>` and rebase forms leave out `phase N fix`. Rewrite: the union includes each step the runner writes today, `phase N fix` among them. The part also names `stepDone` among the functions that take the union; `stepDone` (`scripts/lib/run-story-land.ts`) takes a `LandingStep`, the cloud landing journal's closed set, not a `spent` step. Rewrite: drop `stepDone` from the list.
   - *Checkout roots*: *plan and report readers take `RunCheckout`*. Rewrite: handoff and report readers take `RunCheckout`.
   - *Schemas for what is still cast*: the `full-runs.jsonl` schema used by `run-queue-lines.ts`, `token-report-story.ts` and `conduct.ts`. `scripts/lib/full-runs-line.ts` now holds the `RunLine` type and `readRunLines`, and about fourteen files import it, but it has no schema: `readRunLines` casts, `run-queue-lines.ts` casts its own `JSON.parse` to `RunLine`, and `token-report-story.ts` casts its own to a `HeavyRun` type. Rewrite: the schema sits in `full-runs-line.ts`, and every reader of the lines takes it from there. The settings file's keys also changed since the part was written: the schema follows the keys of today's settings file.
   - *Dropped promises*: `plan` is no longer a runner method. `runPhases` and `merge` are functions in `scripts/lib/run-queue-phases.ts`, and `blocked` is a function in `scripts/lib/run-queue-park.ts` that takes the run, so *`stop`, `blocked`, `halt` and `yieldSlot` are always `return tr.stop(...)`* does not fit `blocked`. Rewrite: drop `plan` from the list, and every call of `stop`, `halt`, `yieldSlot` and `blocked` is returned (`return tr.stop(...)`, `return blocked(...)`).
   - *The old folders*: `plan-paths.ts` stops looking in `plans/ready/` and `plans/active/`, and the doctor reports a run branch whose plan is still in one; this follows `backlog-store-folders`'s decision on one folder per run. Rewrite: as that decision settles it, about handoffs, or about epic folders only. Either way the readers of past commits keep the old plan paths: `planAt` (`scripts/lib/old-plans.ts`, for `run-stats`) tries `PLAN_DIRS` at a commit, and `token-report-closure.ts` reads `docs/plans/active/<id>.md` at one.
   - (a) Take every rewrite above. (b) Rewrite the part afresh against today's runner before this story runs.

   **Recommendation:** (a) (medium). Each passage has a direct counterpart in today's runner, and the part's goals stand unchanged.

   **User decision (2026-12-10):** (a). Every rewrite above is taken into the Definition of Done and into `backlog-store.md` Part 5. With `backlog-store-folders`'s decision 1 settled as (b), *the old folders* are the epic folders, plus `plans/ready/` in the live lookup only.
