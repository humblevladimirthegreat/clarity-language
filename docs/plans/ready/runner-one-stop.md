# Runner: `stories` as the one stop

**Status:** READY, 2026-12-08, planned by the run queue. **Phase 1 done** 2026-12-08 (R1, D1; verify PASS, 0 new): `plans` is `stories` everywhere, `stop` and `stopAfter` are gone, and `queues.md`, the README and the hook say so. Settled (autonomous): open decision 1 (a leftover `plans` key is dropped at parse and logged); open decision 3 (D1's commit rides the run's one merge); and `parseSettings` reads a file with neither `ceiling` nor `stories` as the run's default ceiling (medium), so that `--stop clear` on a `--stories`-only run stays usable. **Phase 2 done** 2026-12-08 (C1, U1; verify PASS, 0 new): `stories` `0` ends a slot at every step boundary with nothing recorded, a first signal reads as `stories` `0` for the rest of the process, the end lines tell the countdown from a stop on request, and the UI has **Stop now** and **Stop after story**. Settled (autonomous, high): open decision 1, the cloud exits 0 on the countdown's end (`no-stories-left`) and 3 on a stop on request (the new slot end `requested`). Phase 1's consolidation had dropped every unit block; phase 2 restored C1 to T2 from the planner's commit. The Definition-of-Done grep finds only the hits meant to stay. Next: phase 3.

**Story:** `runner-one-stop.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [code-layout.md](../../meta/code-layout.md), `scripts/run-queue.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/runner-lock.ts`, `scripts/runner-ui.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Phases 1 and 2 have landed (see the Status line); phase 3 remains, one wave of two units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 renames `plans` to `stories` everywhere and rebuilds the settings, the CLI and the launch on it (items 1 and 4 of `runner-one-stop.md#the-change`); beside it, the docs are written to the story's design. Phase 2 makes `stories` `0` stop at any step boundary, turns the signal into it and words the end lines (items 2, 3, 5, 6, 7, 9 and 10), and finishes the runner UI's two stop buttons (item 8). Phase 3 writes the story's new boundary, slot and signal tests against the merged code (`runner-one-stop.md#tests`). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08). The story names some functions by names the code does not use: its `applyStop` is `stopLimits`, its merge countdown is `countedMerge`, its summary line is `limitsLine`, and its `stopOf` in `page.ts` is `stopSet` (`stopOf` in `scripts/lib/runner-status.ts` reads a story's recorded stop and stays).

- **Settings** (`scripts/lib/run-queue-settings.ts`, 308 lines): `STOP_WHENS` 15 (`now`, `after-phase`, `after-plan`, `clear`), `RunLimits` 48 (doc 40–47), `StopAfter` 51, `runKeys` 81–84, `NO_RUN_KEYS` 87, `stopLimits` 95–109 (`after-plan` caps at `max(1, underWay)` today), `countedMerge` 111–116, `isStopWhen` 123, `parseSettings` 136–173 (unknown keys ignored; 171 refuses a file with neither `ceiling` nor `plans`), `formatSettings` 181–184 (writes only known keys, so every write drops unknown ones), `LaunchFlags` 187, `launchSettings` 189–209, `setRunKeys` 260–272, `limitsLine` 291–301.
- **CLI and launch:** `scripts/lib/run-queue-args.ts` parses `--stop` 45–48 and `--plans` 55–58; a thrown error carries `USAGE` and `run-queue.ts` 1280–1286 exits 2 on it. `scripts/lib/runner-lock.ts`: `USAGE` 167–169, `launchRefusal` 289–308 (306 refuses `plans` 0 except a reload's launch), `askStop` 314–332 (`underWay` from the lock, 319). A reload's launch is known by `QUEUE_RELOAD_ENV` (`RUN_QUEUE_RELOADED`, 48–49), read at `run-queue.ts` 1288. `run-queue.ts` 1304 passes `plans: args.plans` into `LaunchFlags`. The cloud path's `plans: 1` is `scripts/run-story.ts` 63 and `scripts/lib/run-story-deps.ts` 71.
- **The loop** (`scripts/run-queue.ts`, 1413 lines): `checkStop(id, next, phase = false)` 1142–1162 (doc 1134–1141): 1143 `this.stopping` halts; 1144 a signal (`deps.stopRequested()`) records a stop through `stop()` (1106–1132, exit 3); 1146 the settings `stop` records one; 1147–1151 `plans === 0 && phase` throws `SlotEnd("no-plans-left")` with the line `N plan(s) merged, no plan left in the plans limit; <id> goes on at <next>`; 1152–1161 the reload and `reloadAfter`, only with `phase`. `fill()` 701–760: the busy gate 710–719 (`heldReason`), the end between stories 723–732 (`plans === 0` or settings `stop`; exit 0, nothing recorded), the reload 735–739, a picked story's recorded stop 741–757. `halt` 1164–1173. `run()` 646–699: `countMerge` at 672, `no-plans-left` gives `exit ??= 0` at 688–691. `CloudMode.exit` 351–378 maps `no-plans-left` to 0 and `halted` to 3. Signals: `main()` 1378–1394 (first signal sets `asked`, second kills every child group and exits 130). Header comment 1–67 (usage 3 and 8, `--plans` 16–18 and 29, settings 27–34, *Graceful stop* 54–57, *Reload* 59–67).
- **The steps** (`scripts/lib/run-queue-planning.ts`, 512 lines; `scripts/lib/run-queue-phases.ts`, 681 lines). `checkStop` calls: planning 91 (`planning`, in `plan`), 231 (`awaitHold`'s loop, the caller's step), 349 (`planning`, in `planRefill`), 378 (`the plan check`, at the top of each round of `queueRunChecked` 373–394), 460 and 464 (`the run`, `phase` true, `checkPlanBudget`); phases 52 (`phase <name>`, `phase` true, skipped on a `PARTIAL` phase's rest), 442 (`the rebase onto main`), 445 (`the verify after the rebase`), 597 (`the audit`), 629 (`the retro`). `queueRunChecked` also serves the trim (490) and `recheck` (498–506). `holdOnFootprint` (169) has no loop and no stop check; the hold-wait loop is `awaitHold` (219–242), which first runs from `checkPlanBudget` (453), after `accept` (413–431) has committed `planned`. So item 3 settles as: the check in `awaitHold` stays where it is. `countMerge` phases 297–311 (log 309), `plansLimitNote` 313–320. `heldReason` is `scripts/lib/run-queue-slots.ts` 296–301 (doc 293–294; params `stop`, `reload`, `reloadAfter`, `plans`). `scripts/lib/run-queue-state.ts` 164–173 (`limitNote`). `scripts/lib/runner-status.ts` 257 writes `N plan(s) merged in this run`.
- **Runner UI:** `scripts/runner-ui.ts` `case "stop"` 119–126 (accepts `STOP_WHENS`, calls `askStop`), `settings()` 151–166 (`setRunKeys(root, { ceiling, plans, skipRetro })` 158). `scripts/runner-ui/page.ts`: `byId("plans")` 946, stop buttons 952, `settingsInputs` 953–958, `stopSet` 964–970 (reads `stop` and `stopAfter.when`), `press` 972–974 (`aria-pressed`), `renderControls` 976–987, the click handler 1018–1023 (pressed sends `clear`). `scripts/runner-ui/settings-form.ts`: `SETTINGS_FIELDS` 11, `settingsBody` 24–37, `shown` 46–59. `scripts/runner-ui/index.html`: the `plans` input 22, three stop buttons 27–31.
- **Tests:** the harness `scripts/lib/run-queue-world.ts` (273 lines): `stopAfterPhase` 62/136/228 sets the stub that `stopRequested` returns (248), the only way to simulate a signal; `limitsOf` 112–115; `w.limits` (86) is the settings file's text and `afterPhase` (88, called 229) writes it after phase N; hooks `planHook` 207, `checkHook` 191, `gitHook` 174, `npmHook` 238 (`verify`), `gate` 140–144; `w.deps.agent` can be wrapped to match `role` (`auditor`, `retro`); `w.deps.usage` can be replaced to fail a usage reading. `scripts/run-queue.test.ts` (1403 lines, ceiling 1500): stop and `plans` tests at 144–158, 484–501, 512–523, 525–540, 542–550, 625–653, 875–890, 892–899, 901–931, 1365–1375, 1377–1394. `scripts/run-queue-parallel.test.ts` 257; `scripts/run-queue-cloud.test.ts` 53 (`stopAfterPhase = 1`, exit 3). New stop tests go in new files under `scripts/lib/`, as the `run-queue-<topic>.test.ts` files do (they import `world` and `limitsOf` from `./run-queue-world.ts` and `QueueRun` from `../run-queue.ts`).

**What phase 1 left in the code (read by name; the line numbers above predate it and have moved):**

- The slot end `no-plans-left` is now `no-stories-left` (in `checkStop`, `run()` and `CloudMode.exit`); C1's items name it by its new name.
- `heldReason(reload, reloadAfter, stories)` lost its `stop` parameter. `checkStop` and `fill()` no longer read a settings `stop`; `stories` `0` stands in, still gated on `phase` in `checkStop` for C1 to widen.
- `scripts/lib/run-queue-settings.ts` exports `LEFTOVER_KEYS` (`plans`, `stop`, `stopAfter`) and `leftoverKeys(text)`. `parseSettings` accepts a file with no limit (both `null`, the run's default ceiling). `run-queue.ts` `main()`, before `writeSettings`, logs a `stories` `0` set to `null`, logs the leftover keys it dropped, and writes the default ceiling when no limit is left.
- `--stop X` with an unknown X throws `--stop takes now, after-story, clear, not X` plus the usage; `--plans` is an unknown option. The merge count reads `1 story` / `N stories`.
- `page.ts` `stopSet` reads `stories === 0` as `now` only; `index.html` has two stop buttons (`now`, `after-story`). U1 finishes the UI.
- `stopAfterPhase` in `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts` and `scripts/run-queue-cloud.test.ts` (the signal stub) is untouched and C1's.

**What phase 2 left (for T1 and T2):**

- The end lines, at a step and between stories: `N stories merged, no story left in the stories limit` when the runner's own `countMerge` brought `stories` to `0` (it sets `QueueRun.countedOut`, cleared when a new valid settings file is read); otherwise `the run was stopped on request (a signal), N stories merged` or `the run was stopped on request (stories 0 in the settings file), N stories merged`. Each is followed by `; <id> goes on at <step>` or `; <id> is next`. `QueueRun.storiesEnd()` builds them.
- `SlotEndKind` gains `requested` (a file `0` or a signal) beside `no-stories-left` (the countdown): local `run()` exits 0 on both; `CloudMode.exit` maps `requested` to 3 and `no-stories-left` to 0.
- The world's signal stub is `signalAfterPhase` (was `stopAfterPhase`). A signal no longer moves the phase report as the stopping-early `stop()` did, and in the cloud it no longer pushes.

The decisions the units build on:

- **The settings API after phase 1:** `RunLimits` is `{ ceiling: number | null; stories: number | null; reload: boolean; skipRetro: boolean }`; `StopAfter` is gone. `STOP_WHENS` is `["now", "after-story", "clear"]`. `stopLimits(limits, when, underWay)`: `now` gives `stories` `0`; `after-story` gives `min(stories, underWay)`, or `underWay` when `stories` is `null` (so `0` with none under way); `clear` gives `null`. `countedMerge` lowers `stories` alone. `LaunchFlags` and `setRunKeys` take `stories`. `QueueArgs.stories` comes from `--stories N`; `--plans`, `--stop after-phase` and `--stop after-plan` throw the usage error.
- **The launch** (`runner-one-stop.md#the-change`, item 4): every launch clears `reload`. A `--stories` or `--ceiling` flag replaces the run keys. Otherwise a launch a reload made keeps the file's run keys (a `stories` of `0` stands); any other launch, plain or `--resume`, sets a `stories` of `0` to `null` and the runner logs that it did. `launchRefusal` no longer refuses `stories` `0`.
- **The stop after phase 2** (items 2, 3, 5, 6): `checkStop` ends the slot on `stories` `0` at every call, with or without `phase`; `phase` gates only the reload and `reloadAfter`. The check at planning 378 goes, so no stop is checked between the planner and `accept`. A first signal makes `refreshLimits()` return `stories` `0` for the rest of the process, without writing the file, and records nothing. The slot end and the run's exit are as `no-plans-left` gives today (exit 0, nothing recorded). The end line says `N stories merged, no story left in the stories limit` when the runner's own `countMerge` wrote that `0`, and that the run was stopped on request otherwise (a file `0` the runner did not write, or a signal); each names the story and the step it goes on at (`goes on at <next>` at a boundary, `<id> is next` between stories). Every other `stop()` call records as today.

### Phases

- **Phase 3, the new tests.** Units: T1, T2. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Ownership: T1 holds the new `scripts/lib/run-queue-stops.test.ts` and the test world; T2 holds the new `scripts/lib/run-queue-stop-slots.test.ts` and uses the world's existing hooks only. They share no file.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**T1 Tests: `stories` 0 at each step boundary, one slot** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The loop*).
(1) In a new `scripts/lib/run-queue-stops.test.ts`, the first three bullets of `runner-one-stop.md#tests`: at each boundary `checkStop` guards (before planning, before the run's budget check, before each phase, before the rebase, before the verify after the rebase, before the audit, before the retro), `stories` `0` written to `w.limits` while the step before it runs ends the run with exit 0 and no `stop` in the state file; a plain launch with no flags then carries the story on from that step with no cap (`stories` `null` in the file), and the step before it does not run again. The rebase and its verify each get a test of their own (`gitHook` on `rebase`, `npmHook` on `verify`). No stop is checked between the planner and the acceptance of its plan (`stories` `0` written from `planHook` or `checkHook`: the story is `planned` and stops at `the run`). `stories` `1` runs the story through its retro and merge and exits 0 before planning the next. The end line names `stopped on request` for a file `0` and the countdown wording for a merge's `0`.
(2) Write the file with `w.limits = limitsOf({ ceiling: 98, stories: 0 })` from the world's existing hooks, wrapping `w.deps.agent` for the audit and the retro. Add a hook to `scripts/lib/run-queue-world.ts` only where none reaches a step; keep its existing fields' behavior. A test that fails because the code is wrong stays in the file, marked `{ todo: "<the bug>" }`, and the report gives its reproduction (the test name, what it expects, what it got) for the conductor.
Run `npm test -- scripts/lib/run-queue-stops.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-queue-world.ts`.

**T2 Tests: two slots, signals, failure stops, the reload** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The loop*, *Stops*).
(1) In a new `scripts/lib/run-queue-stop-slots.test.ts`, the next four bullets of `runner-one-stop.md#tests`: with `parallel` 2, `stories` `0` sets both slots down at their next boundaries with no record (hold one with `w.gate` while the file changes); with `stories` `1` and two under way, the first merge brings it to `0` and the other slot is set down at its next boundary. A signal (`signalAfterPhase`) behaves like `stories` `0` and leaves the file's `stories` as it was; a second signal still ends at once (test what the world can show: that `stopRequested` after the first changes nothing in the file, and that the second-signal path in `main()` is untouched if the world cannot reach it, saying so in the report). A failure stop (replace `w.deps.usage` with one that returns `null`) still records, exits 3, and needs `--resume`. A reload asked mid-planning (`reload: true` written from `planHook`) still waits for the next phase boundary.
(2) Use the world's existing hooks only; do not edit `scripts/lib/run-queue-world.ts` (T1's). A test that fails because the code is wrong stays in the file, marked `{ todo: "<the bug>" }`, with its reproduction in the report.
Run `npm test -- scripts/lib/run-queue-stop-slots.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-stop-slots.test.ts`.

### After each merge

1. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
2. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`.
3. Phase 3 only: fix each `todo` test T1 or T2 reported, in the code file its reproduction names, and remove the `todo` mark; when the fix is more than a few lines in one file, give it to a fresh `worker` (`model: opus`, effort `high`) with the reproduction. Then reread the `queues.md` lines D1 wrote against what phases 2 and 3 settled (the end line's words, the cloud exit, any decision logged), and fix what drifted, as one commit.

### The Definition of Done

At the end of phase 3, the story's Definition of Done (`runner-one-stop.md#definition-of-done`):

- `npm run verify` passes, with the tests above.
- `grep -rnE 'stopAfter|after-phase|after-plan|--plans\b|limits\.plans|"plans"|\bplans: |stop: (true|false)|"stop": (true|false)' scripts docs/meta/procedures/queues.md` finds nothing. Phase 2 runs it too and names in its report each hit left and the unit that owns it. Hits that are meant to stay: `LEFTOVER_KEYS` in `scripts/lib/run-queue-settings.ts`, and the tests that a leftover `plans`, `stop` or `stopAfter` is ignored and dropped, and that `--plans` and `--stop after-phase|after-plan` are refused (`scripts/lib/run-queue-settings.test.ts`, `scripts/run-queue.test.ts`).

### Rule digest (pasted into every brief)

> - The design is the story's (`runner-one-stop.md#the-change`); the names, shapes and rules in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled. Names that mean a story's plan (`docs/plans/`, the planner, `planFootprint`) keep the word *plan*. The cloud path (`scripts/lib/run-story-*.ts`) changes only by the key rename, and the state file's `stop` record stays.
> - A recorded stop (`stop()`, exit 3, `--resume`) stays for every cause but a requested one: failures, BLOCKED, the planner's blocking decision, a park.
> - A unit that needs to change a file beyond its **May edit** list stops and reports.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read `scripts/run-queue.ts`, `scripts/run-queue.test.ts` or `scripts/runner-ui/page.ts` whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added or changed, with their signatures), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and the test files its items name, before its commit.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 3, then [the Definition of Done](#the-definition-of-done).

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit.

- **Phase 2:** about four: C1, U1, the test-doc-reads record if any, the consolidation.
- **Phase 3:** about five: T1, T2, the code fixes for any `todo` test, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `runner-one-stop C1:` and so on (`runner-one-stop phase 2:` for a consolidation), then the co-author line. The story asks for `queues.md` in the same commit as the code; D1's commit lands with the code in the run's one merge into `main` (settled; see the Status line).

## Open decisions

None open. Decision 1 (the cloud mode's exit) is settled; see the Status line.
