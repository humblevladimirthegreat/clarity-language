# backlog-store-types

**Status:** IN PROGRESS, 2026-12-10, phase 1 (preflight). *Decided by agent:* none yet.

Story: `backlog-store-types.md`, Part 5 of `backlog-store.md#part-5-types`. Its Open decision 1 is settled by the user as (a).

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | `StoryId`, `EpicFile`, `RunBranch` brands and constructors; `epicFile` replaces the `md()` copies, `runBranch` the `run/${…}` templates; `EpicFile` type in `backlog-files.ts` renamed | C1 (brands, md, runBranch, rename); C3 (store keys) | open |
| D2 | `PhaseName` brand, constructor and formatter in `phase`, `phases`, `finished` | C1 (constructor, formatter); C2 (records) | open |
| D3 | `spent[].step` closed union; `nextEndStep`, `landable`, runner UI refusal take it; upgrade step widens older entries | C2 | open |
| D4 | the store refuses a `spent` entry with an unknown step | C2 | open |
| D5 | writers of tracked files take `MainCheckout`, handoff and report readers `RunCheckout`; `plan-paths.ts` takes a branded root; `mainCheckout()` / `runCheckout()` check the git folder | C1 (checks, `Checkout`); C1b (roots and callers) | open |
| D6 | `scripts/lib/runner-api.ts`, Node-free, zod schemas for GET bodies and action bodies, action union with `assertNever`; `page.ts` imports its types | C4 | open |
| D7 | `tsc -p scripts/runner-ui` fails when a server field is renamed | C4 | open |
| D8 | posting `{ "priority": "2" }` to the runner UI gets a 400 naming `priority` | C4 | open |
| D9 | zod schema for the settings file, today's keys | C4 | open |
| D10 | `full-runs.jsonl` line schema in `full-runs-line.ts`; `readRunLines` and every reader take it, no casts | C5 | open |
| D11 | `lint:unused-results` flags dropped promises of `QueueRun` methods, `runPhases`, `merge`; every `stop`, `halt`, `yieldSlot`, `blocked` call returned | C6 | open |
| D12 | the lint's test has a dropped `await` on a stop case | C6 | open |
| D13 | `// @ts-expect-error` test file: `StoryId` for `EpicFile`, run worktree to a tracked-file writer, bare string to `plan-paths.ts`, misspelt `spent` step | C9 | open |
| D14 | `plan-paths.ts` drops `epics/ready/`, `epics/refining/` and `plans/ready/` from live lookups; `newPlanFile` goes; doctor reports an epic in an old folder on a run branch | C1 (plan-paths, fixtures); C7 (doctor) | open |
| D15 | `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch`, `noImplicitOverride` on, `tsc` passes | C10 | open |
| D16 | `loadBacklog` takes today's date from its caller | C8 | open |
| D17 | `npm run verify` passes | every phase's end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Sizes from `outline --cluster` where measured, else from `grep`. Files several clusters touch are named under each; a later cluster opening such a file makes only its own item's edits there.

1. **C1 ids and folders** (D1 except store keys, D2 constructor, D5 checks, D14 lookups): `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/checkouts.ts`, `scripts/lib/backlog-files.ts` (type rename and its users); the eight `md()` copies (`scripts/lib/backlog.ts:138`, `runner-status.ts:172`, `backlog-store-seed.ts:24`, `backlog-files.ts:105`, `backlog-refine.ts:20`, `run-queue-status.ts:31`, `backlog-standing.ts:49`, `backlog-refill.ts:25`); the `run/${…}` sites outside tests (`scripts/backlog.ts`, `scripts/run-story.ts`, `scripts/lib/backlog-doctor.ts`, `machine-load-checkouts.ts`, `run-queue-modes.ts`, `run-queue-phases.ts`, `run-queue-planning.ts`, `run-queue-procs.ts`, `run-queue-prompts.ts`, `run-story-branch.ts`, `run-story-deps.ts`, `run-story-land.ts`, `run-story-launch.ts`, `run-story-watch.ts`; some hits are messages, not branch names); the 23 callers of today's `epicFile(root, name)`; the tests whose fixtures write epics in `epics/ready/` or `epics/refining/` (`grep -rln "epics/ready\|epics/refining\|EPICS_READY_DIR\|EPICS_REFINING_DIR" scripts src`, about 25 test files) and `scripts/lib/test-doc-reads.json`; `docs/meta/procedures/ideas.md` (an old folder named). Core files ~37k with the shared modules; the ripple is many small edits.
2. **C1b branded roots** (D5): `plan-paths.ts` signatures take `Checkout`; about 170 call sites in 42 files (`planFile` 12, `epicPaths` 4, `epicFile` 23, `newEpicFile` 6, `epicFiles` 4, `storyFile` 64, `storyStateFile` 5, `runStateDir` 18, `runRecordFile` 20, `runLogFile` 10); writers of tracked files to `MainCheckout`, handoff and report readers to `RunCheckout`. Test fixtures need a `.git` folder (Decision 3).
3. **C2 phases and steps** (D2 records, D3, D4): `scripts/lib/backlog-schemas.ts` (`stepCostSchema.step` at line 31, `phaseCostSchema.phase`), `scripts/lib/backlog-store.ts` (an upgrade step widening older steps; refusal), `scripts/lib/backlog-record.ts` and its test, `scripts/lib/run-queue-phases.ts` (`tr.begin(id, cwd, step)` at 75, 133, 415, 594, 732, 786, 868 and `tr.deps.step`), `scripts/lib/run-queue-life.ts` / `run-queue-state.ts` (`begin`, `addSpent`), `scripts/lib/story-stage.ts` (`nextEndStep`), `scripts/lib/run-story-watch.ts` (`landable`), `scripts/runner-ui.ts` (refusal), `scripts/lib/backlog-store-contract.ts`, and the store tests.
4. **C3 store keys** (D1 rest): `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-commands.ts` and the store's callers; size it from `tsc` after the key types change.
5. **C4 runner API and settings** (D6–D9): `scripts/lib/runner-api.ts` (new), `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts` (its type copies near the top), `scripts/runner-ui/settings-form.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/runner-ui.test.ts`, `scripts/runner-ui-park.test.ts`.
6. **C5 run lines** (D10): `scripts/lib/full-runs-line.ts`, `scripts/lib/run-queue-lines.ts`, `scripts/lib/token-report-story.ts` (its `HeavyRun` cast), `scripts/conduct.ts`, and the other importers of `full-runs-line` that parse lines themselves (`run-stats.ts`, `token-report-session-cost.ts`, `run-stats-backfill.ts`, `run-line.ts`, `token-report-closure.ts`, `machine-load-history.ts`, `token-report-retro.ts`, `run-queue-procs.ts`, `session-agents.ts`, `ledger-probe.ts`, `lib/run-stats.ts`).
7. **C6 dropped promises** (D11, D12): `scripts/lint-unused-results.ts`, `scripts/lint-unused-results.test.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-park.ts` and the other `stop` / `halt` / `yieldSlot` / `blocked` call sites (`grep -rnE "(await|void) (tr|run)\.(stop|halt|yieldSlot)\(|await blocked\(" scripts`, 18 today).
8. **C7 doctor** (D14 rest): `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-doctor.test.ts`.
9. **C8 clock** (D16): `scripts/lib/backlog.ts` (`loadBacklog` at 309) and its 25 callers outside tests.
10. **C9 type tests** (D13): a new `// @ts-expect-error` test file under `scripts/lib/`.
11. **C10 compiler flags** (D15): `tsconfig.json`; with the three flags, `tsc` reports 1377 errors, all TS4111 (index-signature access), in 203 files (83 under `scripts/`); the other two flags are clean. Last, so it covers the code the other clusters add.

## Open files

None.

## Facts

- `scripts/lib/checkouts.ts` today: `MainCheckout`, `RunCheckout` (string brands), `mainCheckout`, `runCheckout` (casts), `cloneCheckouts(path)` returning `{ main, run }`.
- `scripts/lib/plan-paths.ts` today: `PLAN_DIRS = [PLANS_ACTIVE_DIR, PLANS_READY_DIR]`, `OLD_EPIC_DIRS`, `EPIC_DIRS = [EPICS_DIR, ...OLD_EPIC_DIRS]`; `planFile`, `newPlanFile` (one caller), `epicPaths`, `epicFile`, `newEpicFile`, `epicFiles`, `storyFile`, `storyStateFile`, `runStateDir`, `runRecordFile`, `runLogFile`, all taking `root: string`.
- `PLAN_DIRS` is read by `planAt` (`scripts/lib/old-plans.ts`) at past commits; `OLD_EPIC_DIRS` by `scripts/lib/backlog-epic-move.ts` (the store's upgrade to version 5). Both keep their constants.
- `spent[].step` is `z.string()` in `stepCostSchema` (`scripts/lib/backlog-schemas.ts:31`).
- The runner UI is `scripts/runner-ui.ts` (server) and `scripts/runner-ui/*.ts` (page, its own `tsconfig.json` extending the root one).

## Decisions settled

1. **Brand constructors** (autonomous, code shape). `storyId(s)`, `epicFile(name)` (adds `.md` when missing), `runBranch(id)` returning `run/<id>`, and `phaseName(s)` (takes `"2"` or `"P2"`, holds `"2"`) with `phaseLabel(p)` (`"P2"`) as the one formatter, all in `plan-paths.ts`. Today's path lookup `epicFile(root, name)` becomes `findEpic(root, file)`, so the brand has the name.
2. **`EpicFile` type in `backlog-files.ts`** (autonomous, code shape) becomes `EpicDoc`.
3. **Branded roots** (autonomous, code shape). `checkouts.ts` exports `type Checkout = MainCheckout | RunCheckout` and `checkoutAt(path)`, which reads `<path>/.git`: a folder gives `MainCheckout`, a file `RunCheckout`, none throws. `mainCheckout` throws unless `.git` is a folder, `runCheckout` unless it is a file; `cloneCheckouts` brands the cloud clone as both inside `checkouts.ts`. `plan-paths.ts` takes `Checkout`. Test fixtures that brand a temp folder make a `.git` folder or file in it.
4. **Index-signature access** (autonomous, code shape). The 1377 TS4111 sites are rewritten to bracket access by one script, in a commit of their own.
5. **Old folder constants** (autonomous, code shape). `OLD_EPIC_DIRS` stays for the upgrade and the doctor, `PLAN_DIRS` for `planAt`; no live lookup reads them. `planFile` looks in `PLANS_ACTIVE_DIR` only.
