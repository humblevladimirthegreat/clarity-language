# Parallel story slots

**Status:** READY, 2026-12-07, planned by the run queue.
**Story:** `runner-parallel-slots.md`
**Related:** [queues.md](../../meta/procedures/queues.md), [backlog.md § Story state files](../../meta/procedures/backlog.md#story-state-files), [planning.md § The unit cap](../../meta/procedures/planning.md#the-unit-cap), [code-layout.md § Limits](../../meta/code-layout.md#limits)

## Plan

At the end of each phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story's body is the spec, and its four open decisions are settled (the user, 2026-12-07): all of `docs/grammar/` is one hub, the retro runs in both slots and the optimize only for a story that merges alone, an overlapping plan is held, and each slot gets the whole unit cap. Here is where the code it names sits now, after `split-run-queue`, `runner-skips-finished-phases` and `runner-reload-after-story`.

- **The loop.** `QueueRun` is in `scripts/run-queue.ts` (792 lines; fields 195-217, `run()` 320-376, `pick()` 385-397, `save` 467-469, `setStatus` 472-477, `begin` ~483, `spend()` 492-503, `commitStory` 506-511, `gitMain` 517-523 with its `index.lock` retry, `stop()` 529-547, `checkStop` 555-569, `blocked` 575-583, `advance` 610-615, `main()` 641-790). `run()` is one `for (;;)` loop: one `pick`, `deps.story(id)` at 355, `await advance`, `countMerge` at 361, and a `catch` that turns `Stop` into exit 3, `Parked` into the next story, `Reload` into `RELOAD_EXIT` and `NoPlansLeft` into exit 0. Stops travel as thrown exceptions. The loop's per-story state on the instance is `open` (the one measured step, closed by `spend()`), `retroExit` (read by `optimize`), `previous` and `reloadAfter`. Everything else per story is the `StoryRun` passed around.
- **The steps.** Planning is `scripts/lib/run-queue-planning.ts`: `planner` 28-41, `capIssues` 43-46, `queueRunPlanned` 54-59, `plan` 61-92, `refiningOnMain` ~100-112, `decisionOnMain` ~125-136, `checkReady` 143-148, `planRefill` 150-178, `queueRunChecked` 180-204, `planCheck` 206-212, `accept` 214-235, `checkPlanBudget` 238-283 (the formula is `planBudgetCheck(used, phases, limits)`, `scripts/lib/run-queue-state.ts` 98-102), `earlierCosts` 285-287. Phases are `scripts/lib/run-queue-phases.ts`: `runPhases` 22-88 (the cap stop 36-37, `checkStop` 39, the phase budget check 42-48 with `phaseForecast` and `PHASE_LIMIT` 99, `begin` / `deps.phase` / `spend` 52-56), `skipGonePhase` 101-112, `countMerge` 119-131, `plansLimitNote` 134-140, `merge` 143-185 (`audit`, then `retro` at 149 and `optimize` at 150, the rebase when main moved, `merge --no-ff` at 166, `fold-run-state` 169, worktree and branch removal 171-175), `reloadCheck` 192-202, `mainMoved` 205-207, `rebaseOntoMain` 213-230, `rebaseBeforePhase` 237-247, `retro` 282-303 (its spent line at 302), `optimize` 309-321.
- **Main-checkout writes.** All git writes on `main` go through `gitMain`: `commitStory` (and so `setStatus` and `stop`), `blockerOnMain` (`scripts/lib/run-queue-blocked.ts` 98-120), `refiningOnMain`, `decisionOnMain`, the refill story's commit (planning 158-159), and the merge (phases 166). `fold-run-state` (an awaited `deps.npm` in the root, phases 169) commits on `main` too. `deps.makeWorktree` runs `git worktree add` in the root, and `countMerge` writes the settings file. `deps.git`, `deps.usage`, `deps.makeWorktree`, `deps.planCheck` and `deps.pause` are synchronous (`spawnSync`, `Atomics.wait`). `deps.agent`, `deps.phase`, `deps.npm` and `deps.runLogged` return promises (`scripts/lib/run-queue-procs.ts` 110, 185, 271, 251).
- **The state file.** `StoryState` is in `scripts/lib/backlog.ts` 53-81 (`phases`, `phase`, `rest`, `trimmed`, `small`, `costs`, `finished`, `spent`, `sessions`, `stop`, `refill`). It has no `held`. `StepCost = { step; points }` is in `scripts/lib/run-queue-state.ts` 24. `spentTotal` is at 137-146 and `storySpentLine` at 155-159. `writeCarryover` (72-80) gives a carryover its parent's `epic` and `after: [parent]`. `planPhases` (187-191) counts a phase's wave.
- **Picking.** `next(backlog)` is in `scripts/lib/backlog.ts` 558-618 and takes no options. Readiness is filtered at 594, and `storyReport` (541-544) runs `readiness` again for `--explain`. `explainNext` (622-655) prints `  <id padded to 32> blocked <reason>`. `unblocks(backlog, id)` (476-490) is the transitive walk down `after`. There is no walk up. A refill is `kind === REFILL_KIND` (`scripts/lib/backlog-standing.ts` 30; `refillDue` 143-157). The runner imports `next` directly (run-queue.ts line 66) and logs `passedOverLines` (184-189).
- **Settings.** These are in `scripts/lib/run-queue-settings.ts`: `QueueSettings` 28-35, `StandingKeys` 38, `DEFAULT_PHASE_PRICE` 43, `NO_STANDING` 44, `standingOf` 47-49, `stopLimits` 64-69 (`after-plan` lowers `plans` to at most 1), `parseSettings` 94-122 (`phasePrice` at 107-108, message `phasePrice must be null or a positive number`), `formatSettings` 125-127, `LaunchFlags` 130, `launchSettings` 139-148, `setRunKeys` 196-205 (run keys only), `standingLine` 218-222. `--phase-price` is parsed in `scripts/lib/run-queue-args.ts` 58-61. `main()` builds the `LaunchFlags` at about 671. `refreshLimits()` (run-queue.ts 238-251) reads the file again at every use and logs a `settings:` line when a standing key changes.
- **Lock and status.** `RunnerLock` is in `scripts/lib/runner-lock.ts` 14 (`story: string | null`), with `readLock` 52-64 (keeps only the first value of `story`), `lockText` 67-73, `HeldLock` 83-91 (`story(id)` at 88) and `takeLock` 98-113. `Deps.story` is at run-queue.ts 158, wired at 774. The `--status` runner line is built at run-queue.ts 653-660 (`, at ${s.story.id}`). `RunnerStatus` is in `scripts/lib/runner-status.ts` 20-30 (a single `story`, built at 43-48). The UI mirrors it in `scripts/runner-ui/page.ts` 18-28, and `renderStatus` is at 181-213. Log lines go through `deps.log` (run-queue.ts 759) and `QueueRun.logged` (258-288). Every call site writes its own `run-queue: ` prefix.
- **The UI control.** In `scripts/runner-ui.ts`, `ACTIONS` is at 38, `runKey` at 65-67, and `control` at 70-100, whose `settings` case at 72-76 calls `setRunKeys`. In `scripts/runner-ui/index.html`, the settings form is at 20-24. In `page.ts`, the controls are at 467-518. In `scripts/runner-ui.test.ts`, the model test is *writes the run keys through the settings parser* (129-143).
- **The planner.** In `scripts/lib/run-queue-prompts.ts`, `PlannerPromptArgs` is at 19-29 and `plannerPrompt` at 60-89. The type `PlannerResult` is at run-queue-planning.ts 19-20. The Result section of `.claude/agents/planner.md` is lines 46-55.
- **May edit and `covers`.** `parsePlan` is in `scripts/lib/brief-plan.ts` 203-215, and `PlanUnit.mayEdit: string[] | null` is at 17-29, filled by `mayEditFiles` 149-158. `covers(mayEdit, path)` is in `scripts/lib/plan-check.ts` 21-27 and is not exported. It cuts a glob at its first `*` and treats the rest as a prefix, so `src/**/*.generated.ts` would cover all of `src/`. The hub match therefore needs a real glob test (A2).
- **Tests.** The fake world is `world(ids, opts)` in `scripts/lib/run-queue-world.ts` 97-194. Its `agent` and `phase` resolve at once. Its `usage`, `outcomes` and `stopAfterPhase` are queues shared across stories, so it cannot hold one story mid-phase (B3 adds that). `scripts/run-queue.test.ts` is 1320 lines with 82 tests, and the lock test is at 1255-1270. The 1500-line ceiling ([code-layout.md § Limits](../../meta/code-layout.md#limits)) leaves room for no more than a few tests, so the slot tests go in a new `scripts/run-queue-parallel.test.ts` that uses the same fake world. `scripts/run-queue.test.ts` must still pass, as the Definition of Done says.
- **The grammar-path lint.** `scripts/page-readers.ts` checks that a script naming a grammar path in code imports a contract or is on `WHOLE_SITE` (line 163). The hub list names `docs/grammar/`, so A2 puts `scripts/lib/run-queue-slots.ts` on `WHOLE_SITE`: the hub treats every page alike.

Carried over from `runner-reload-after-story`: its one phase cost about 1 point of the 7-day window and took 7 minutes, with the conductor doing the unit itself. Its retro wrote no idea about it. Nothing to carry over beyond keeping `scripts/run-queue.test.ts` under the ceiling.

### Phases

Four phases. Each leaves the tree green, and the runner behaves as today while `parallel` is 1. A unit's code rests only on phases before its own. The units of one phase share no file. `npm run brief` warns `split` on C1 and E1. Each is one change to the loop across `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-phases.ts`, whose parts call each other through the slot state. A split by file would leave the tree red between the halves, so each stays one unit and its phase pairs it with a page unit.

- **P1, the pure parts.** Units: A1, A2, A3, A4, A5. These are the setting, the slot rules, `next`'s exclusion and the new state fields, the planner's prompt, and the lock and status shape. Each unit owns its files: only A5 touches `scripts/run-queue.ts` and `scripts/run-queue.test.ts`, and none needs another's output. Checks and commits as under [Checks](#checks) and [Commits](#commits).
- **P2, slot-safe loop, UI, test gate.** Units: B1, B2, B3. B1 makes the loop's per-story state per-slot and puts the main-checkout writes behind a mutex, with `parallel` still running one story. B2 builds the UI control and the per-slot panel on A1's setter and A5's status shape. B3 gives the fake world a gate that holds a phase. They share no file. The cut before P3 is the green tree with these three in it, which the scheduler needs.
- **P3, two slots.** Units: C1, D1. C1 runs up to `parallel` stories at once, with the eligibility checks, one merge at a time, stops across slots and the launch line, on B1's mutex and B3's gate. D1 writes the procedure pages for those parts from the story's text. That needs no code, and D1 shares no file with C1.
- **P4, footprints, drift and the window.** Units: E1, D2. E1 builds the footprint check, the hold, the planner's `overlaps`, the drift check, the in-flight window forecasts and `shared`, on C1's slots. D2 writes the rest of the pages and reports the `.claude/agents/planner.md` edit, which the conductor applies at the phase's end. They share no file.

### Units

**A1 The `parallel` setting and flag**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rule is `runner-parallel-slots.md#1-one-process-slots`.
(1) In `scripts/lib/run-queue-settings.ts`, add the standing key `parallel` in the same places as `phasePrice`: `QueueSettings`, `StandingKeys`, `NO_STANDING`, `standingOf` (default `1` from a new `DEFAULT_PARALLEL = 1`), `parseSettings`, `formatSettings` key order (after `phasePrice`), `LaunchFlags`, `launchSettings`, and `standingLine`, which adds `parallel N` with `(default)` as the phase price does. `parseSettings` takes `1`, `2`, `null` or a missing key, and refuses anything else with `parallel must be null, 1 or 2`. Add an exported `setStandingKeys(root, keys: Partial<StandingKeys>)` modeled on `setRunKeys` (196-205): it reads the file, overlays only the keys given, round-trips through `parseSettings(formatSettings(…))`, and returns the parser's message without writing on refusal. The UI writes through it (B2). In `scripts/lib/run-queue-settings.test.ts`: `parallel` parses `1`, `2` and `null` and refuses `3` and `"2"`, `standingOf` gives 1 for null, `launchSettings` with `{ parallel: 2 }` changes only that key, and `setStandingKeys` writes `parallel` and refuses `3` without writing.
(2) In `scripts/lib/run-queue-args.ts`, parse `--parallel N` beside `--phase-price` (58-61) into `QueueArgs.parallel`, refusing anything but `1` or `2` with `--parallel needs 1 or 2` and the usage. Add `[--parallel 2]` to `USAGE`. Test it in a new `scripts/lib/run-queue-args.test.ts` (one `describe`): `--parallel 2` reads 2, and `--parallel 3` and `--parallel` with no value throw. `main()`'s wiring of the flag into `LaunchFlags` is C1's.
**May edit:** `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`

**A2 The slot rules**
Agent `worker`, `model: opus`, effort `high`. No procedure. The rules are `runner-parallel-slots.md#2-who-may-take-the-second-slot`, `runner-parallel-slots.md#3-the-footprint-check` and `runner-parallel-slots.md#4-the-drift-check`, with the hub list as the user settled it under `runner-parallel-slots.md#open-decisions`.
(1) Export `covers` from `scripts/lib/plan-check.ts` (21-27), unchanged. In a new `scripts/lib/run-queue-slots.ts`, with a header comment and `// ── ` banners, write these pure functions:
    - `HUB_PATHS` is `["src/**/*.generated.ts", "docs/grammar/cheat-sheets/", "data/lexicon-*.csv", "docs/meta/optimization-ledger.md", "package.json", "package-lock.json", "docs/grammar/"]`, with a doc comment that names the story.
    - `footprint(planText): string[]` is the union of every unit's `mayEdit` from `parsePlan`, sorted and deduplicated.
    - `globMatch(pattern, path)`: `**` matches any characters, `*` any characters but `/`, and a trailing `/` makes a folder prefix.
    - `touchesHub(entry, hub)`. For a plain file entry, `globMatch(hub, entry)`, or `covers(hub, entry)` for a hub with no `*`. For a folder or glob entry, its prefix (cut at the first `*`) and the hub's literal prefix (cut the same way) must be prefixes one of the other, so `src/realize/` touches the generated-file hub and `data/` touches the lexicon hub, while `data/claritish-flows.json` touches neither.
    - `overlapPaths(a: string[], b: string[]): string[]`: every entry of `a` that `covers` an entry of `b` or is covered by one, a shared folder included, and every hub that both lists touch, sorted and deduplicated. An empty result is no overlap. One function serves the footprint check (May edit lists) and the drift check (changed files).
    - `workersLine(parallel, cap)` returns `parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)` for `(2, 4)`, and `parallel 1: up to 4 workers at once (MAX_WORKERS 4)` for `(1, 4)` (`runner-parallel-slots.md#7-the-unit-cap`).
    - Put `scripts/lib/run-queue-slots.ts` on `WHOLE_SITE` in `scripts/page-readers.ts`, in sorted order.
(2) In the same file, `slotBlock(backlog, candidate: Story, underWay: Story[]): string | null` returns the first check that holds the candidate back, or `null`. The checks are:
    - `same epic as <id>`: the epic is the story's `epic`, or for a lone carryover the parent's epic, following `from`.
    - `after path to <id>` or `after path from <id>`: either is in the other's transitive `unblocks` set (`scripts/lib/backlog.ts` 476-490).
    - `a refill`: the candidate's `kind` is `REFILL_KIND`.
    - `refill <id> under way`: a story under way is a refill.
    Then write `scripts/lib/run-queue-slots.test.ts` (one `describe`). It covers the overlap rule (file and file, file and folder, glob and file, two disjoint lists, a hub both touch, a hub only one touches, `src/realize/` against a generated file under `src/`) and `slotBlock` (same epic, a carryover of an epic story, a direct and a two-step `after` either way, a refill either side, two unrelated lone stories pass) on a small backlog built the way `scripts/lib/backlog.test.ts` builds one.
**May edit:** `scripts/lib/plan-check.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/page-readers.ts`

**A3 `next` with an exclusion, and the new state fields**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rules are `runner-parallel-slots.md#2-who-may-take-the-second-slot` and `runner-parallel-slots.md#6-the-window`.
(1) In `scripts/lib/backlog.ts`, give `next` (558-618) an optional second argument `NextOptions = { exclude?: (s: Story) => string | null; refill?: string | null }`. A story whose `exclude` returns a reason is not ready, and the reason shows as a block in its `StoryReport` (541-544), so `explainNext` prints `blocked <reason>` for it. A non-null `refill` is the reason no refill may be chosen (`a story is under way`): the standing epic is passed over with it instead of yielding a refill. With no options, `next` behaves exactly as now. Test it in `scripts/lib/backlog.test.ts` beside the existing `next` tests: an excluded story is passed over and the next ready one is chosen, `explainNext` shows the reason, and a due refill is passed over with the `refill` reason.
(2) In `StoryState` (`scripts/lib/backlog.ts` 53-81), add `held?: { by: string; paths: string[]; why: "footprint" | "overlaps" | "drift"; at: string }`, with a doc comment: the story waits for `by` to merge. In `scripts/lib/run-queue-state.ts`, add `shared?: true` to `StepCost` (24), with a doc comment: the step's window reading covers another slot's work too. `storySpentLine` (155-159) then ends with `, X.X of it shared` when any step is `shared`. Test that line in `scripts/lib/run-queue-state.test.ts`.
**May edit:** `scripts/lib/backlog.ts` (`next`, `NextOptions`, `storyReport`, `StoryState` only), `scripts/lib/backlog.test.ts`, `scripts/lib/run-queue-state.ts` (`StepCost`, `storySpentLine` only), `scripts/lib/run-queue-state.test.ts`

**A4 The planner's prompt beside a story under way**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rule is the last paragraph of `runner-parallel-slots.md#3-the-footprint-check`.
(1) In `scripts/lib/run-queue-prompts.ts`, add an optional `other?: { id: string; plan: string; footprint: string[] } | null` to `PlannerPromptArgs` (19-29). `plan` is the other plan's path in its run worktree. When it is set, `plannerPrompt` (60-89), in the fresh `plan` mode, adds a paragraph. It says story `<id>` is under way in the other slot, with its plan at `<plan>` and its footprint as a backticked list. It says to keep this plan's **May edit** lines off those paths and off the hub list where the story allows it. And it says to add `"overlaps": true, "paths": [...]` to the result when the story cannot be done without them. Its wording follows the prompt's other lines. The other modes ignore it.
(2) Test it in a new `scripts/lib/run-queue-prompts.test.ts` (one `describe`): the paragraph and the footprint appear with `other` set, and the prompt is unchanged without it. The result's parse and the `.claude/agents/planner.md` text are E1's and D2's.
**May edit:** `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`

**A5 The lock lists the stories under way**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rule is the second paragraph of `runner-parallel-slots.md#1-one-process-slots`.
(1) In `scripts/lib/runner-lock.ts`:
    - `RunnerLock.story` becomes `stories: string[]`. The lock line stays `story <id> [<id>]`: `readLock` keeps every value, and `lockText` writes the line only when the list is not empty.
    - `HeldLock.story(id)` becomes `stories(ids: string[])`, and `takeLock` and `handOver` write `[]`.
    - `Deps.story` in `scripts/run-queue.ts` (158) becomes `stories(ids: string[]): void`, wired at 774. `run()` calls it with `[story.id]` at 355 and `[]` at 375.
    - Rename the fake's `storyMarks` in `scripts/lib/run-queue-world.ts` to match. Update the lock test (`scripts/run-queue.test.ts` 1255-1270) to the list.
(2) In `scripts/lib/runner-status.ts`, `RunnerStatus.story` becomes `stories: RunnerSlot[]`, one per id in the lock, each `{ id, epic, status, phase, rest, stop }` as built today at 43-48. Export `runnerLine(status): string` that prints the line `--status` prints today, with `, at <id> (<status>, phase <P>)` for each slot. `run-queue.ts` 653-660 calls it instead of building the line. In `scripts/runner-ui/page.ts`, mirror the type (18-28) and have `renderStatus` (181-213) print the story rows once per slot, or `story: none` for an empty list. Update `scripts/lib/runner-status.test.ts` (34, 59, 73): a lock with two stories gives two slots.
**May edit:** `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/run-queue.ts` (`Deps.story`, its two calls, the `--status` line and the wiring only), `scripts/run-queue.test.ts` (the lock test only), `scripts/lib/run-queue-world.ts`, `scripts/runner-ui/page.ts`

**B1 A slot-safe loop**
Agent `worker`, `model: opus`, effort `high`. No procedure. The rules are `runner-parallel-slots.md#1-one-process-slots` and `runner-parallel-slots.md#5-one-merge-at-a-time`. This unit changes no behavior: every existing test in `scripts/run-queue.test.ts` passes unchanged except for the `await`s it needs.
(1) Per-story state. `QueueRun.open` becomes a `Map` keyed by story id:
    - `begin(story, …)` and `spend(story)` take the story, and every caller in `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts` and `scripts/lib/run-queue-phases.ts` passes it.
    - `retroExit` goes: `retro` returns the exit, and `merge` passes it to `optimize`.
    - `previous` and `reloadAfter` stay run-wide.
    - The log prefix: add a `node:async_hooks` `AsyncLocalStorage<string>` on the instance, and have `run()` run each story's `advance` inside `als.run(story.id, …)`. The `log` that `logged` (258-288) installs then inserts `[<id>] ` after a line's leading `run-queue: ` while a story is in the store and the `parallel` setting is 2. At 1 the log is unchanged, so no existing test changes. Read the setting from `this.settings`, as A1 left it.
(2) The mutex. Add an exported `Mutex` class to `scripts/lib/run-queue-slots.ts`: `run<T>(fn: () => Promise<T> | T): Promise<T>`, FIFO, released on a throw. Give `QueueRun` one `mainLock`. Every main-checkout write runs inside it: `commitStory` (so `setStatus` and `stop`), `blocked`'s `blockerOnMain`, `refiningOnMain`, `decisionOnMain`, the refill story's commit, `deps.makeWorktree`, `countMerge`, and in `merge` everything from the rebase when main moved (phases ~152) through `setStatus(story, "done")` as one held section.
    - The functions this makes async are awaited at every call. `stop()` stays a throw for its callers: `await tr.stop(…)` rejects with `Stop` or `Parked` as now.
    - A nested call from inside the merge's held section must not wait on itself. Pass a flag, or run the inner writes without the lock inside the section; say which in the report.
    - Test `Mutex` in `scripts/lib/run-queue-slots.test.ts`: order kept, release on throw.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-blocked.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/run-queue.test.ts` (`await`s only)

**B2 The runner UI's control and slots**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rules are `runner-parallel-slots.md#1-one-process-slots` and `runner-parallel-slots.md#7-the-unit-cap`.
(1) In `scripts/runner-ui.ts`, the `settings` action (72-76) also takes `parallel` from the body. When the body has the key, it writes it through `setStandingKeys` (A1), and a refusal answers 409 with the parser's message, as `ceiling` does. In `scripts/runner-ui/index.html` (20-24), add a `parallel` select (`1`, `2`) to the settings form. In `scripts/runner-ui/page.ts`, wire it into `renderControls` (480-487), the dirty flag and the submit handler (496-501). In `scripts/runner-ui.test.ts`, beside the test at 129-143: `{ parallel: 2 }` writes the key and `{ parallel: 3 }` answers 409 with `parallel must be null, 1 or 2` and leaves the file unchanged.
(2) In `scripts/lib/runner-status.ts`, each slot gains `held` from its state file (A3's field). The status gains `workers`, `workersLine(parallel, unitCap())` (A2) from the settings file's `parallel`. `runnerLine` prints `, held for <by>: <paths>` on a held slot and adds the workers line when `parallel` is 2. In `page.ts`, `renderStatus` shows both. Extend `scripts/lib/runner-status.test.ts`: a held slot, and the workers line with `MAX_WORKERS` 4.
**May edit:** `scripts/runner-ui.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`

**B3 A gate in the fake world**
Agent `worker`, `model: opus`, effort `medium`. No procedure. The rule is `runner-parallel-slots.md#tests`.
(1) In `scripts/lib/run-queue-world.ts`, give the world what a test of two stories at once needs, keeping every existing option as it is:
    - `w.gate(id, phase): () => void` makes that story's `phase` call await until the returned release runs.
    - `w.started: string[]` records `"id:phase"` when a phase call begins, beside `w.phases` (which records its end).
    - `outcomesBy?: Record<string, Outcome[]>` holds per-story outcomes, read before the shared queue.
    - `usageAt?: (label: string) => Reading | null` answers a usage reading by its label (`before <id>.md phase X`) before the shared `usage` queue.
(2) Create `scripts/run-queue-parallel.test.ts` (one `describe`, `run-queue parallel slots`), with one test that uses the gate on today's loop: with one story, a gated phase leaves the run pending (check with a resolved-promise race), and the run finishes after the release. C1 and E1 add their tests to this file.
**May edit:** `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`

**C1 Two slots**
Agent `worker`, `model: opus`, effort `high`. No procedure. The rules are `runner-parallel-slots.md#1-one-process-slots`, `runner-parallel-slots.md#2-who-may-take-the-second-slot`, `runner-parallel-slots.md#5-one-merge-at-a-time`, `runner-parallel-slots.md#7-the-unit-cap` and `runner-parallel-slots.md#8-stops-and-parks`. The footprint and drift checks and the window are E1's: here a second story runs once its plan passes the plan check.
(1) The scheduler. `run()` keeps a list of slots, each a running promise of one story's `advance` inside B1's `als.run`.
    - At each point it would start a story it reads `parallel` from `this.settings` again. It starts one only while the number busy is below it, and while `plans` is null or greater than the number busy.
    - `pick` returns stories already under way first, those not in a slot, which is how `--resume` takes up both. Then it asks `next(backlog, { exclude: (s) => slotBlock(backlog, s, busy), refill: busy.length ? "a story is under way" : null })` (A2, A3). Its passed-over lines are logged as now.
    - A refill under way blocks every candidate through `slotBlock`.
    - `run()` waits with `Promise.race` on the busy slots. A finished slot's result is handled as `run()`'s `catch` handles it today, per slot: a park frees the slot and the loop asks `next` again.
    - `deps.stories` gets the busy ids at each change.
    - `main()` wires `args.parallel` into `LaunchFlags` (~671), and the header comment's flag lines (3-21) name `--parallel N`.
(2) Merges and the optimize. The merge already holds `mainLock` (B1), so a second slot's merge waits; check that the other slot's next phase rebases through `rebaseBeforePhase` as now. In `optimize` (phases 309-321), skip with the log line `run-queue: <id> optimize skipped: <other> is under way; the retro's idea waits for the next optimize` while another slot is busy. The retro runs in both slots.
(3) Stops, plans and reloads.
    - A `Stop` in one slot sets a run-wide `stopping`. The other slot ends at its next `checkStop` boundary: it saves its state with `phase` at its next phase and records no stop. Its step already running finishes first. `run()` returns 3 once no slot is busy.
    - `NoPlansLeft` and `Reload` (and `reloadAfter`) start no new story. They end each busy slot at its next phase boundary as they end the one story today, then exit as now once no slot is busy.
    - `stopLimits` (`scripts/lib/run-queue-settings.ts` 64-69) takes the number of stories under way, from the lock's `stories`, for `after-plan`: it lowers `plans` to that number, or to 1 when none. Its caller in `main()` passes it.
(4) The launch line. After the settings lines at launch (run-queue.ts 736-737), and in `refreshLimits` when `parallel` changes to 2, log `run-queue: ` plus `workersLine(parallel, deps.unitCap)` when `parallel` is 2.
(5) Tests in `scripts/run-queue-parallel.test.ts`, with B3's gate, `outcomesBy` and `usageAt`:
    - With `parallel` 2, two unrelated lone stories run their phases at once (both in `w.started` before either release) and merge one at a time: the merges in `w.mainGit` never interleave with the other's commits.
    - A second story of the same epic, one linked by `after`, and a due refill are each passed over, with the reason in the log.
    - Lowering `parallel` to 1 mid-run starts no new story.
    - A stop in one slot stops the runner with exit 3, the stopped story's state with its stop, and the other's at its next phase with none. A `--resume` run takes up both.
    - With `MAX_WORKERS` 4 (`deps.unitCap` 4), two phases of 4 units each start together and the launch log has `up to 8 workers at once`.
    - Lone-story `after-plan` with two under way lowers `plans` to 2 (in `scripts/lib/run-queue-settings.test.ts`).
    - With `parallel` 2, log lines inside a slot carry `[<id>]`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-settings.ts` (`stopLimits` only), `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue.test.ts`

**D1 The pages: slots, settings, stops**
Agent `worker`, `model: opus`, effort `medium`. No procedure for the prose beyond [doc-style.md](../../meta/doc-style.md). The rule is the story's `runner-parallel-slots.md#docs`, for the parts C1 builds. Write each change as one or two sentences in the page's voice, from the story's sections `runner-parallel-slots.md#1-one-process-slots`, `runner-parallel-slots.md#2-who-may-take-the-second-slot`, `runner-parallel-slots.md#5-one-merge-at-a-time`, `runner-parallel-slots.md#7-the-unit-cap` and `runner-parallel-slots.md#8-stops-and-parks`.
(1) `docs/meta/procedures/queues.md`:
    - *When to use one* (7): two stories at once only when they share no code.
    - The launch block (14): `[--parallel 2]`.
    - The flag list (19-25): a `--parallel N` line beside `--phase-price` (21).
    - `--stop after-plan` (23): it lowers `plans` to the number under way.
    - The runner UI paragraph (27): the `parallel` control and the per-slot status.
    - The settings file: `"parallel": 1` in the JSON example (35-46) and a bullet beside `phasePrice` (53), with its default and `--parallel N`.
    - The loop (69-87): a new paragraph on slots, covering the eligibility checks with the `next --explain` reasons, one merge at a time and the mutex, the `[<id>]` log prefix, retro in both slots, optimize only alone, and the workers line.
    - Stops (131-163): one slot's stop stops both and `--resume` takes up both. A park frees the slot.
(2) `docs/meta/procedures/planning.md` § The unit cap (144-159): one sentence after line 146 that with `parallel` 2 each slot gets the whole cap, so the machine may run twice it, and lowering `MAX_WORKERS` in `.env` is the lever.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/planning.md`

**E1 Footprints, drift and the window**
Agent `worker`, `model: opus`, effort `high`. No procedure. The rules are `runner-parallel-slots.md#3-the-footprint-check`, `runner-parallel-slots.md#4-the-drift-check` and `runner-parallel-slots.md#6-the-window`.
(1) The footprint and the hold.
    - `plan` (planning 61-92) passes A4's `other` to the planner when another slot is busy: its id, its plan's path in its run worktree, and `footprint(planText(otherCwd, otherId))`.
    - `PlannerResult` (19-20) gains `overlaps?: boolean; paths?: string[]`, read by `queueRunPlanned`, and the revision's merge at 202 keeps them.
    - Once the plan passes `queueRunChecked`, and before `accept` sets it `planned`, compute `overlapPaths(footprint(own), footprint(other))` (A2), or take the planner's `paths` on `overlaps` without the comparison. On an overlap, set `held = { by, paths, why: "footprint" | "overlaps", at }`, save, and log `run-queue: <id> held for <by>: <paths>`.
    - Before its plan budget check, a held story waits on a run-wide signal that resolves when `by` merges, or at once when `by` is already `done` on resume. It then clears `held`, rebases its worktree (`rebaseOntoMain`, with the run merger on a conflict), runs the plan check again as `checkPlanBudget`'s resume path does (240-252), and goes on.
(2) The drift check. After each phase of either slot (`runPhases`, after the outcome at ~66), when another slot is busy, read `git diff --name-only main...run/<id>` for both stories in the root and compute `overlapPaths` on the two lists.
    - A new overlap (one not already recorded) marks the story that started later, by a start time each slot keeps. That story records `held` with `why: "drift"` and pauses at its next phase boundary (`runPhases`' loop top, or before `merge` for a story whose phases are done). There it waits for the other's merge as in (1), and `rebaseBeforePhase` then rebases it.
    - Log `run-queue: drift: <a> and <b> both change <paths>; <later> waits for <other>`.
(3) The window.
    - `checkPlanBudget` (planning 258-281) adds the other slot's remaining forecast, its `phases` not in `finished` × `phasePrice`, to `reading.used` before `planBudgetCheck`, and its log line says so.
    - The phase budget check (phases 42-48) adds the forecast of a phase running in the other slot. Each slot keeps its running phase's forecast on the instance while the phase runs.
    - `spend(story)` marks the entry `shared: true` when another slot was busy at the step's `begin` or at its `spend`. A3's `storySpentLine` already prints the shared part.
(4) Tests in `scripts/run-queue-parallel.test.ts`:
    - An overlapping footprint (both plans' May edit on one file, via a planner hook that writes a custom plan) holds the second plan, logs the hold, and starts it only after the first merges, with a rebase in `w.mainGit`/worktree git between.
    - A hub both touch holds it too.
    - The planner's `overlaps` holds it without the comparison.
    - A drift overlap after a phase (a `w.gitHook` answering both `diff --name-only` calls with a shared file) pauses the later story.
    - The plan budget check with the other slot's two remaining phases at price 1 stops or trims where it would not alone.
    - A step taken while both are busy is recorded `shared`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue.test.ts`

**D2 The pages: footprints, drift, window, state files**
Agent `worker`, `model: opus`, effort `medium`. No procedure for the prose beyond [doc-style.md](../../meta/doc-style.md). The rule is the story's `runner-parallel-slots.md#docs`, for the parts E1 builds: `runner-parallel-slots.md#3-the-footprint-check`, `runner-parallel-slots.md#4-the-drift-check` and `runner-parallel-slots.md#6-the-window`.
(1) In `docs/meta/procedures/queues.md`:
    - The loop: after P3's slots paragraph, a paragraph on the footprint check (union of May edit lines, overlap incl. a shared folder, the hub list named by its constant in `scripts/lib/run-queue-slots.ts`), the hold and how `--status` shows it, and the drift check.
    - *The window* (88-94): the in-flight forecasts and `shared`.
    - *The planner* (95-102): a story's planner beside a busy slot gets the other plan's footprint and may report `overlaps`.
    - *Keeping in step* (170-173): name `scripts/lib/run-queue-slots.ts`.
    - In `docs/meta/procedures/backlog.md` § Story state files (54-60), `held` and `shared` in the list of what the state file records.
(2) Report, as exact old and new text for the conductor to apply (workers do not edit `.claude/`), the edit to `.claude/agents/planner.md`. It is one bullet in *Writing the plan* (on a second-slot story: keep the plan off the other plan's footprint and the hub list where the story allows it), and the result's `"overlaps": true, "paths": [...]` in *Result* (lines 46-55).
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`

### Rule digest

> The change is the story's rule and no more. Its spec is the lone story `runner-parallel-slots.md`, and its four open decisions are settled as written there. With `parallel` at 1 (the default) the runner behaves exactly as today: same steps, same log lines, same exit codes. Never run two runners. The slots live in one process, and every main-checkout write goes through the one in-process mutex. A footprint is the union of the plan's May edit entries. Two overlap when an entry of one covers an entry of the other, a shared folder included, or when both touch the same hub path. Each slot gets the whole unit cap. Nothing about the cap changes per plan. No story file, state file or plan under `docs/backlog/` or `docs/plans/` is edited by hand. The running runner has none of this code until a reload ([queues.md § The settings file](../../meta/procedures/queues.md#the-settings-file)), so nothing here assumes it. Tests: one `describe` per file, its hooks inside it ([code-layout.md § Test hooks](../../meta/code-layout.md#test-hooks)). No file past 1500 lines: split with `npm run move-decl` ([code-layout.md § Splitting a file](../../meta/code-layout.md#splitting-a-file)), never squeeze. Before reporting, run your unit's tests and `npm run verify -- --changed`. Report: the commits, the checks with their results, and anything left open. Stop and report on any check that fails twice.
>
> **Reserved:** `AGENTS.md`, `.claude/` (D2 reports its edit; the conductor applies it), `data/`, `docs/grammar/`, `docs/backlog/` (the story file is the runner's), `docs/plans/`, `scripts/lib/brief-plan.ts`, `scripts/brief.ts`, `scripts/lib/unit-cap.ts`, every other export of `scripts/lib/backlog.ts`.

### Checks

- At each phase's start: `npm run verify -- --baseline --reuse`, in the background.
- Each unit: its own tests and `npm run verify -- --changed`, no new errors.
- After each phase's merge: `npm test -- scripts/run-queue.test.ts`, and from P1 on `npm test -- scripts/lib/run-queue-slots.test.ts` and `npm test -- scripts/lib/run-queue-settings.test.ts`, from P2 on `npm test -- scripts/runner-ui.test.ts` and `npm test -- scripts/run-queue-parallel.test.ts` (with `scripts/run-queue.test.ts`, the story's Definition of Done). Then `wc -l scripts/run-queue.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts`: each under 1500. Then one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.
- At P4's end, the Definition of Done: the four tests the story names, `npm test -- scripts/run-queue-parallel.test.ts`, and `npm run verify -- --changed` (no new errors), before the full verify.

### Commits

One commit per unit, each `[skip-cd]` with the run's trailer, named `run-queue: <what the unit did>` (`queues.md, planning.md: …` for D1, `queues.md, backlog.md: …` for D2). In P4, the conductor's `.claude/agents/planner.md` edit gets a commit of its own, `planner.md: report overlaps beside a busy slot`. Then each phase's consolidation commit and, at P4's end, the landing commit, as for any plan.

## Open decisions

These are the planner's readings of the story, of the autonomous class (code shape). The conductor applies them unless a unit finds they do not fit.

1. **"Both touch the hub list" means the same hub.** Two plans overlap through a hub only when both touch the same hub entry. One touching `package.json` and the other `docs/grammar/` do not overlap. **Recommendation:** (medium) the same hub, since a hub is a path a tool rewrites, and two different hubs are rewritten by different tools. The other reading, any hub in each, would hold most grammar stories behind any story that touches `package.json`.
2. **The log prefix only with `parallel` 2.** The `[<id>]` prefix goes on slot lines only while `parallel` is 2, so every log assertion in `scripts/run-queue.test.ts` stands. **Recommendation:** (medium) as planned. A runner log with one story under way needs no prefix.
3. **A reload with two slots.** A settings `reload` or a story's reload trigger starts no new story. It ends each busy slot at its next phase boundary, as it ends the one story today, then exits with `RELOAD_EXIT`. **Recommendation:** (high) as planned, since it is today's rule applied to each slot.
4. **The slot tests' file.** The story names `scripts/run-queue.test.ts`, which has room for no more than a few tests below the 1500-line ceiling. The slot tests go in `scripts/run-queue-parallel.test.ts` on the same fake world. **Recommendation:** (high) as planned, per [code-layout.md § Limits](../../meta/code-layout.md#limits).
5. **A slot's step in `--status`.** A slot's step is its story's status (`todo` while planning, then `planned`, `running`, `merging`), shown with its phase and any hold. The lock records only ids. **Recommendation:** (medium) as planned. The story file already holds the step, so the lock needs no new line.
