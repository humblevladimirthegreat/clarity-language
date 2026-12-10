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
Part 5, types (backlog-store.md#part-5-types): branded `StoryId`, `EpicFile`, `RunBranch` and `PhaseName` with one constructor each; a closed step name for `spent[].step`; `MainCheckout` and `RunCheckout` on every writer and reader of tracked files, checked at startup; one Node-free API module with schemas shared by the runner UI's server and page; zod schemas for the settings file and the `full-runs.jsonl` lines; the unused-results lint extended to dropped promises, with every stop returned; `plan-paths.ts` no longer looking in the old epic and plan folders; three compiler flags on; `loadBacklog` on its caller's clock. Its proofs are its Definition of Done.

## Definition of Done

- Branded `StoryId`, `EpicFile` and `RunBranch`, each with one constructor in `scripts/lib/plan-paths.ts`; `epicFile` replaces the copies of `md()` and `runBranch(id)` the template strings, and the store's keys take `StoryId` or `EpicFile`.
- `spent[].step` is a closed union, which `stepDone`, `nextEndStep`, `landable` and the runner UI's refusal take; older entries are widened on read by an upgrade step, not in the write schema.
- The store refuses a `spent` entry with an unknown step.
- The writers of tracked files take `MainCheckout`, `plan-paths.ts` takes a branded root, never a string, and `mainCheckout()` and `runCheckout()` check the folder's git folder at startup instead of casting.
- `scripts/lib/runner-api.ts` has no Node imports and holds zod schemas for the GET bodies and each control action's body, with an action union the server switches on with `assertNever`; `scripts/runner-ui/page.ts` imports its types and drops its own copy.
- `tsc -p scripts/runner-ui` fails when a server field is renamed.
- Posting `{ "priority": "2" }` to the runner UI gets a 400 naming `priority`.
- A zod schema parses the settings file.
- `lint:unused-results` flags an expression statement whose value is a promise from a `QueueRun` method or from `runPhases` or `merge`, and `stop`, `blocked`, `halt` and `yieldSlot` are always `return tr.stop(...)`.
- The lint's test file has a case for a dropped `await` on a stop.
- A `// @ts-expect-error` test file: a `StoryId` passed where an `EpicFile` is wanted, a run worktree passed to a writer of tracked files, a bare string passed to `plan-paths.ts`, `stepDone` with a misspelt step.
- `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch` and `noImplicitOverride` are on, and `tsc` passes with them.
- `loadBacklog` takes today's date from its caller, so readiness against `defer_until` uses the runner's injected clock.
- `npm run verify` passes.

## Open decisions

1. **Passages the phase-owner runner made out of date.** Each is left out of the Definition of Done until settled:
   - `backlog-store.md#part-5-types` *`PhaseName` is what `planPhases` returns and what `phase`, `phases` and `finished` hold*: `planPhases` (`scripts/lib/old-plans.ts`) now reads old plans only. Rewrite: `PhaseName` is what a phase owner's run records in `phase`, `phases` and `finished`, with one formatter.
   - *A closed step name*: the fixed steps and the `phase <PhaseName>` and rebase forms leave out `phase N fix`. Rewrite: the union includes each step the runner writes today, `phase N fix` among them.
   - *Checkout roots*: *plan and report readers take `RunCheckout`*. Rewrite: handoff and report readers take `RunCheckout`.
   - *Schemas for what is still cast*: the `full-runs.jsonl` schema used by `run-queue-lines.ts`, `token-report-story.ts` and `conduct.ts`; those readers are now led by `scripts/lib/full-runs-line.ts`. Rewrite: the schema sits in `full-runs-line.ts`, and every reader of the lines takes it from there. The settings file's keys also changed since the part was written: the schema follows the keys of today's settings file.
   - *Dropped promises*: `plan` is no longer a runner method. Rewrite: drop `plan` from the list.
   - *The old folders*: `plan-paths.ts` stops looking in `plans/ready/` and `plans/active/`, and the doctor reports a run branch whose plan is still in one; this follows `backlog-store-folders`'s decision on one folder per run. Rewrite: as that decision settles it, about handoffs, or about epic folders only.
   - (a) Take every rewrite above. (b) Rewrite the part afresh against today's runner before this story runs.

   **Recommendation:** (a) (medium). Each passage has a direct counterpart in today's runner, and the part's goals stand unchanged.
