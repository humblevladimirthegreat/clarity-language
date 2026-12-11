# backlog-store-types

**Status:** IN PROGRESS, 2026-12-11, phase 2 done (C1b, C8). *Decided by agent:* none (every decision below is autonomous).

Story: `backlog-store-types.md`, Part 5 of `backlog-store.md#part-5-types`. Its Open decision 1 is settled by the user as (a).

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | `StoryId`, `EpicFile`, `RunBranch` brands and constructors; `epicFile` replaces the `md()` copies, `runBranch` the `run/${…}` templates; `EpicFile` type in `backlog-files.ts` renamed | C1 done; C3 (store keys; `runBranch(id: StoryId)`) | partly holds |
| D2 | `PhaseName` brand, constructor and formatter in `phase`, `phases`, `finished` | C1 done (constructor, formatter); C2 (records) | partly holds |
| D3 | `spent[].step` closed union; `nextEndStep`, `landable`, runner UI refusal take it; upgrade step widens older entries | C2 | open |
| D4 | the store refuses a `spent` entry with an unknown step | C2 | open |
| D5 | writers of tracked files take `MainCheckout`, handoff and report readers `RunCheckout`; `plan-paths.ts` takes a branded root; `mainCheckout()` / `runCheckout()` check the git folder | C1b done | holds |
| D6 | `scripts/lib/runner-api.ts`, Node-free, zod schemas for GET bodies and action bodies, action union with `assertNever`; `page.ts` imports its types | C4 | open |
| D7 | `tsc -p scripts/runner-ui` fails when a server field is renamed | C4 | open |
| D8 | posting `{ "priority": "2" }` to the runner UI gets a 400 naming `priority` | C4 | open |
| D9 | zod schema for the settings file, today's keys | C4 | open |
| D10 | `full-runs.jsonl` line schema in `full-runs-line.ts`; `readRunLines` and every reader take it, no casts | C5 | open |
| D11 | `lint:unused-results` flags dropped promises of `QueueRun` methods, `runPhases`, `merge`; every `stop`, `halt`, `yieldSlot`, `blocked` call returned | C6 | open |
| D12 | the lint's test has a dropped `await` on a stop case | C6 | open |
| D13 | `// @ts-expect-error` test file: `StoryId` for `EpicFile`, run worktree to a tracked-file writer, bare string to `plan-paths.ts`, misspelt `spent` step | C9 | open |
| D14 | `plan-paths.ts` drops `epics/ready/`, `epics/refining/` and `plans/ready/` from live lookups; `newPlanFile` goes; doctor reports an epic in an old folder on a run branch | C1 | holds |
| D15 | `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch`, `noImplicitOverride` on, `tsc` passes | C10 | open |
| D16 | `loadBacklog` takes today's date from its caller | C8 done | holds |
| D17 | `npm run verify` passes | every phase's end | open |

## Done items that hold

- D14: phase 1, `plan-paths.test.ts` (*finds a handoff in the active folder only*, *finds an epic in the one folder only*) and `backlog-doctor.test.ts` (*stops on a run branch that still has an epic in an old folder*).
- D5: phase 2; `tsc` (`plan-paths.ts` takes `Checkout`), `plan-paths.test.ts`, `backlog.test.ts` (*exits 2 on `--write` in a folder that is no git checkout*). Writers that commit to main take `MainCheckout` (`commitFiles`, `upgradeCheckout`, `closeEpic`'s `main`); handoff and report readers take `RunCheckout` (`planText`, `handoffProgress`, `withRefillDone`, `handoffCheck`, `blocked`, `commitRunFiles`, `refillOutcome`).
- D16: phase 2; `loadBacklog(root, now: Date)` and `loadFiles(root, now)`; the runner passes `deps.now()`.

## Closed files

C1 is done except its root brands (C1b) and its store keys (C3), which reopen the files below only for those edits.

- `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-doctor.test.ts`: C7 is done here (`epic-folder` check).
- `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refill.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-store-seed.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/backlog-decide.ts`, `scripts/lib/handoff-progress.ts`, `scripts/lib/backlog-legacy.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/machine-load-checkouts.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-story-branch.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-queue-modes.ts`: closed for D1, D14 (reopen only for C1b roots, C3 keys, C6 returns, C8 clock where those clusters list them).
- `docs/meta/procedures/ideas.md`, `scripts/lib/epic-folders.test.ts`, `scripts/backlog.test.ts`, and the tests the C1T leaf moved to the one epic folder: `scripts/lib/backlog-decide.test.ts`, `scripts/lib/backlog-epic-move.test.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/doc-reads.test.ts`, `scripts/lib/run-queue-events.test.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/lib/run-queue-standing.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-story-launch.test.ts`, `scripts/lib/verify-reuse.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue-standing.test.ts`, `scripts/run-queue.test.ts`.
- Phase 2 (C1b, C8), closed for D5 and D16; a later cluster reopens one only for its own item's edits, as listed under **Clusters left**: `scripts/lib/checkouts.ts`, `scripts/lib/temp-checkout.ts` (new), `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/backlog.ts`, `scripts/conduct.ts`, `scripts/run-queue.ts`, `scripts/run-story.ts`, `scripts/runner-ui.ts`, `scripts/optimization-ledger.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-legacy.ts`, `scripts/lib/backlog-legacy-fixture.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-refill.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-store-seed.ts`, `scripts/lib/backlog-store-startup.ts`, `scripts/lib/handoff-progress.ts`, `scripts/lib/run-line.ts`, `scripts/lib/run-queue-doctor.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-store.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-story-cloud.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/token-report-retro.ts`, `scripts/lib/token-report-story.ts`; and the test files whose fixtures phase 2 moved to branded roots (`git show --stat 5de417992`).

## Clusters left

Sizes from `grep`; size each with `outline --cluster` before starting. Files several clusters touch are named under each; a cluster opening such a file makes only its own item's edits there.

1. **C2 phases and steps** (D2 records, D3, D4): `scripts/lib/backlog-schemas.ts` (`stepCostSchema.step` at line 31, `phaseCostSchema.phase`), `scripts/lib/backlog-store.ts` (an upgrade step widening older steps; refusal), `scripts/lib/backlog-record.ts` and its test, `scripts/lib/run-queue-phases.ts` (`tr.begin(id, cwd, step)` with `phase ${phase}`, `phase ${phase} fix`, `rebase`, `audit`, `retro`, `optimize`, `merge`, and `tr.deps.step`), `scripts/lib/run-queue-life.ts` / `run-queue-state.ts` (`begin`, `addSpent`), `scripts/lib/story-stage.ts` (`nextEndStep`; its private `phaseWord` / `phaseNumber` give way to `formatPhase` / `phaseName`), `scripts/lib/run-story-watch.ts` (`landable`), `scripts/runner-ui.ts` (refusal), `scripts/lib/backlog-store-contract.ts`, and the store tests. `scripts/lib/full-runs-line.ts` has its own `phaseLabel(raw)` for run lines; leave it to C5. Full-file size ~131k: split it, the schema, store and upgrade first (`backlog-schemas.ts`, `backlog-store.ts`, `backlog-record.ts`, `backlog-store-contract.ts`), then the writers and readers.
2. **C3 store keys** (D1 rest): `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-commands.ts` and the store's callers; `BacklogFiles.epics` in `backlog-files.ts` becomes `Map<EpicFile, EpicDoc>`; `runBranch(id)` takes `StoryId`; size from `tsc` after the key types change.
3. **C4 runner API and settings** (D6, D7, D8, D9): `scripts/lib/runner-api.ts` (new), `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts` (its type copies near the top), `scripts/runner-ui/settings-form.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/runner-ui.test.ts`, `scripts/runner-ui-park.test.ts`.
4. **C5 run lines** (D10): `scripts/lib/full-runs-line.ts`, `scripts/lib/run-queue-lines.ts`, `scripts/lib/token-report-story.ts` (its `HeavyRun` cast), `scripts/conduct.ts`, and the other importers of `full-runs-line` that parse lines themselves (`run-stats.ts`, `token-report-session-cost.ts`, `run-stats-backfill.ts`, `run-line.ts`, `token-report-closure.ts`, `machine-load-history.ts`, `token-report-retro.ts`, `run-queue-procs.ts`, `session-agents.ts`, `ledger-probe.ts`, `lib/run-stats.ts`).
5. **C6 dropped promises** (D11, D12): `scripts/lint-unused-results.ts`, `scripts/lint-unused-results.test.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts` (for example `await tr.stop(...)` near line 495 and 669), `scripts/lib/run-queue-park.ts` and the other `stop` / `halt` / `yieldSlot` / `blocked` call sites (`grep -rnE "(await|void) (tr|run)\.(stop|halt|yieldSlot)\(|await blocked\(" scripts`, 18 today).
6. **C9 type tests** (D13): a new `// @ts-expect-error` test file under `scripts/lib/`. For *a run worktree passed to a writer of tracked files*, `commitFiles(git, root: MainCheckout, …)` (`main-commit.ts`) takes a `RunCheckout` in error; for *a bare string to `plan-paths.ts`*, `storyFile("x", "s")`.
7. **C10 compiler flags** (D15, and D17 with the last full `verify`): `tsconfig.json`; with the three flags `tsc` reported 1377 errors at the start, all TS4111 (index-signature access), in 203 files (83 under `scripts/`); the other two flags were clean. Last, so it covers the code the other clusters add; one script, its own commit (Decision 4).

## Open files

None.

## Facts

- `scripts/lib/plan-paths.ts` exports: `type StoryId`, `type EpicFile`, `type RunBranch`, `type PhaseName` (string brands on `__name`: `"story"`, `"epic"`, `"run-branch"`, `"phase"`); `storyId(id)` (throws on `""`, `/`, whitespace or a `.md` end), `epicFile(name)` (adds `.md`), `runBranch(id: string): RunBranch` (`run/<id>`), `phaseName(name: string | number)` (`2`, `P2`, `2a` → `2` / `2a`; throws otherwise), `formatPhase(phase)` (`P2`); `planFile(root, name)` (active folder only), `epicPath(root, file: EpicFile)`, `findEpic(root, file: EpicFile): string | null`, `epicFiles(root): { name: EpicFile; rel: string }[]`; `storyFile`, `storyStateFile`, `runStateDir`, `runRecordFile`, `runLogFile`, `storyDir`, `isEditorNote`, `isNoLinkPath` unchanged. Every `root` is `Checkout`; `epicRel(file: EpicFile)` gives `docs/backlog/epics/<file>` from the root, for a path with no checkout (`movedEpicPath`, `backlog-refine.ts`). Gone: `EPIC_DIRS`, `epicPaths`, `newEpicFile`, `newPlanFile`, the old two-argument `epicFile`.
- `oldEpicFolders()` returns `OLD_EPIC_DIRS` and `movedEpicPath(rel)` gives `docs/backlog/epics/<name>` for an old-folder path: the doctor asks these, so `epic-folders.test.ts` exempts only `plan-paths.ts`, the two migrations, their fixture and `backlog-epic-move.ts`.
- `backlog-legacy.ts` reads an epic's priority from the file `listed` found in any folder; `backlog-migrate.ts` lists old-folder epics with its own `oldEpicPaths`.
- Kept constants: `OLD_EPIC_DIRS` (read by `backlog-epic-move.ts`, `backlog-legacy.ts`, `backlog-migrate.ts` and `plan-paths.ts`'s `oldEpicFolders`), `PLAN_DIRS` and `PLANS_READY_DIR` (read by `planAt` in `old-plans.ts` at past commits).
- `scripts/lib/backlog-files.ts`: the type `EpicFile` is now `EpicDoc`; `readEpicFile(root, epic)` unchanged.
- `scripts/lib/run-queue-procs.ts`: `makeWorktree(id, root, branch: string = runBranch(id), start)` (the optimizer passes other branches).
- The doctor's new check is `"epic-folder"` (in `DoctorCheck`), severity `stop`, read with `git ls-tree -r --name-only <tip> -- <OLD_EPIC_DIRS>` for a story under way whose branch exists; its fix is `git -C <wt> mv <old> docs/backlog/epics/<name> && git -C <wt> commit -m "<id>: … in the one epic folder"`.
- `scripts/lib/checkouts.ts`: `MainCheckout`, `RunCheckout` (brands on `__checkout`), `type Checkout = MainCheckout | RunCheckout`; `mainCheckout(path)` throws unless `<path>/.git` is a folder; `runCheckout(path)` throws when `.git` is a folder or the folder exists with no `.git`, and passes a path that does not exist yet (the runner names a worktree before `makeWorktree`, and `runPhases` reports one that is missing); `checkoutAt(path)` brands by what `.git` is and throws when there is none; `cloneCheckouts(path)` checks the clone as main and brands it as run too.
- `scripts/lib/temp-checkout.ts` (tests only): `tempCheckout(prefix): MainCheckout` (a temp folder with an empty `.git` folder, which `git init` fills) and `tempWorktree(prefix): RunCheckout` (a `.git` file pointing nowhere). The run-queue test world's `worktree(id)` writes such a `.git` file into a folder a test made by hand.
- Entry points brand once: `backlog.ts` `run(argv, path)` (`checkoutAt`, exit 2 with the error when the folder has none), `run-queue.ts` main (`mainCheckout(REPO_ROOT)` as `checkout`; `--status` and `--stop-after` use `checkoutAt`), `run-story.ts` (`mainCheckout(REPO_ROOT)`), `conduct.ts` (`checkoutAt(REPO_ROOT)`), `createRunnerUi` (`checkoutAt(o.root)`; its `doctor` option takes a `Checkout`), `run-queue-procs.ts` `startFields(checkoutAt(launch.cwd), …)`; `AgentLaunch.cwd` stays `string`.
- `loadBacklog(root: Checkout, now: Date)`, `loadFiles(root: Checkout, now: Date)`: the runner passes `this.deps.now()` / `tr.deps.now()`, the test world `worldNow()`, CLIs `new Date()`; `closeEpic(cwd: RunCheckout, main: MainCheckout, story, now)` in `run-queue-phases.ts`. `Deps.phase(cwd: RunCheckout, …)` in `run-queue.ts`.
- `writeStoryFile(root: Checkout, …)`: the refill's synthesizer writes stories with `backlog -- new` in a run worktree, so it is not `MainCheckout`.
- `spent[].step` is `z.string()` in `stepCostSchema` (`scripts/lib/backlog-schemas.ts:31`).
- The runner UI is `scripts/runner-ui.ts` (server) and `scripts/runner-ui/*.ts` (page, its own `tsconfig.json` extending the root one).

## Decisions settled

1. **Brand constructors** (autonomous, code shape). `storyId(s)`, `epicFile(name)` (adds `.md` when missing), `runBranch(id)` returning `run/<id>`, and `phaseName(s)` (takes `"2"` or `"P2"`, holds `"2"`) with `formatPhase(p)` (`"P2"`) as the one formatter, all in `plan-paths.ts`; `formatPhase`, since `full-runs-line.ts` already has a `phaseLabel` for run lines. Today's path lookup `epicFile(root, name)` becomes `findEpic(root, file)`, so the brand has the name.
2. **`EpicFile` type in `backlog-files.ts`** (autonomous, code shape) becomes `EpicDoc`.
3. **Branded roots** (autonomous, code shape). `checkouts.ts` exports `type Checkout = MainCheckout | RunCheckout` and `checkoutAt(path)`, which reads `<path>/.git`: a folder gives `MainCheckout`, a file `RunCheckout`, none throws. `mainCheckout` throws unless `.git` is a folder, `runCheckout` unless it is a file; `cloneCheckouts` brands the cloud clone as both inside `checkouts.ts`. `plan-paths.ts` takes `Checkout`. Test fixtures that brand a temp folder make a `.git` folder or file in it.
4. **Index-signature access** (autonomous, code shape). The 1377 TS4111 sites are rewritten to bracket access by one script, in a commit of their own.
5. **Old folder constants** (autonomous, code shape). `OLD_EPIC_DIRS` stays for the upgrade and the doctor, `PLAN_DIRS` for `planAt`; no live lookup reads them. `planFile` looks in `PLANS_ACTIVE_DIR` only.
6. **The doctor's old-folder line is a stop** (autonomous, code shape). No live lookup finds an epic in an old folder, and merging the branch would bring the folder back to `main`, so the line stops like a missing branch does.
7. **`findEpic`, `epicPath`, one folder** (autonomous, code shape). With one epic folder, `epicPaths` and `newEpicFile` became one `epicPath(root, file)`.
8. **`runCheckout` and a path not made yet** (autonomous, code shape). `runCheckout` passes a path that does not exist, since the runner names a run worktree before `makeWorktree` and `runPhases` stops on a missing one itself; it throws on a main checkout or a folder with no `.git`.
9. **Which writers take `MainCheckout`** (autonomous, code shape). The ones that commit to main (`commitFiles`, `upgradeCheckout`, `closeEpic`'s `main`) take `MainCheckout`; a writer used in a run worktree too (`writeStoryFile`, `logAgentDecisions`, `closeFinishedEpic`) takes `Checkout`.
10. **C8 with C1b** (autonomous, code shape). `loadBacklog`'s clock went with its root type, since both change its signature and its 70 callers.
