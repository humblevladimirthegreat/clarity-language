# Runner: skip the retro and the optimize on a small story that ran without incident

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 (G1, S1, C1, D1) done 2026-12-08: the gate `scripts/lib/retro-gate.ts`, the `nextEndStep` rule, the state's `stops` and `carryover`, the skipped `spent` entry, `reportIncidents`, the `retroMinUsd` key and UI field, the docs and `conductor.md`'s `- Incidents:` line; verify PASS. Settled 2026-12-08 (autonomous): `retroMinUsd` is a standing key (default 10); a rest counts through its repeated `phase <name>` entry, the gate takes parsed `outcome` and `incidents`, and a `phase` step with no report runs the retro. **Decided by agent:** 2026-12-08, the phase report gains `**Incidents:**` (`none` or each continuation, failed or restarted unit, or plan change named), and a report without it makes the retro run; medium, not flagged; `313c2f10c`. Next: phase 2.

**Story:** `retro-skip-small-stories.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [runs.md](../../meta/procedures/runs.md), [backlog.md](../../meta/procedures/backlog.md), [code-layout.md](../../meta/code-layout.md), `scripts/lib/run-queue-phases.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog.ts`, `scripts/runner-ui/settings-form.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

One phase left. Phase 2 is one wave of two units, each in its own worktree ([step 9](../../meta/procedures/conducting.md#running-with-subagents)): the runner calls the gate at the retro step (R1), and the tests that the landing and the `--status` lines read a skipped retro as done (L1). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08).

- **The retro step.** `mergePrep` `scripts/lib/run-queue-phases.ts` 330–337 runs a refill's `audit`, then `optimize(tr, id, cwd, await retro(tr, id, cwd))` (336). `mergePrep` has two callers: `cloudFinish` 344 (the cloud session, `run-story --in-cloud`, through `CloudMode.finishEnd`, `scripts/run-queue.ts` 439) and `merge` 358 (363; the landing of a cloud run also reaches it, through `watchDeps` in `scripts/run-story.ts` 65–99). So the gate wired into `retro` serves the local runner, the cloud session and the landing alike. `retro` 636–660: a `spent` entry `retro` returns `{ kind: "recorded", exit }` (637–638); `tr.refreshLimits().skipRetro` logs `run-queue: retro and optimize for ${id} skipped (skipRetro in the settings file)` and returns `{ kind: "skipped" }` (639–641), **writing nothing to `spent`**; it lists the run worktree's reports `tmp/state/full-runs/<id>-phase-*.md` (643–648); `tr.checkStop(id, "the retro")` 650; the agent runs; `tr.spend(id)` 655 and `setSpentExit` 657. `RetroRun` 663, `retroSucceeded` 666–676 (`skipped` → false), `optimize` 683 (returns at 684 when `optimize` is recorded, the retro did not succeed, or `skipRetro`). `stepDone` 596, `spentLine` 601. The file is 701 lines (soft target about 800, ceiling 1500).
- **`spent`.** `stepCostSchema` `scripts/lib/backlog.ts` 68–74, type `StepCost` `scripts/lib/run-queue-state.ts` 26–35: `step`, `points: number | null`, `usd?`, `shared?: true`, `exit?`. `addSpent` `scripts/lib/run-queue-life.ts` 383, `setSpentExit` 388. Step names: `planning`, `trim`, `plan check`, `rebase after the hold`, `phase <name>`, `rebase before phase <name>`, `rebase before phase <name>, the user's decisions`, `rebase`, `audit`, `retro`, `optimize`. A second planning, a rerun phase or a phase's rest shows only as a repeated step name (done files `agent-summaries`, `word-rejection-ids` hold such repeats). Older entries have no `usd`.
- **The state file.** `stateFileSchema` `scripts/lib/backlog.ts` 108–140 (`StoryState` 143), every field optional. The fields every status keeps are the `history` object `scripts/lib/run-queue-life.ts` 52–57 (`spent`, `sessions`, `takenUp`, `cloudLog`). `recordStop` 322–324 sets `stop`; `clearStop` 327–330 drops it, and `--resume` calls it (`scripts/run-queue.ts` 799; a parked `todo` story also comes back through it, 792). **Nothing survives the clear.** `accept` `scripts/lib/run-queue-planning.ts` 413–428 writes a carryover story (`writeCarryover` 422) and records `small` through `toPlanned` (`run-queue-life.ts` 279–286, which keeps `spent`, `sessions`, `takenUp`, `cloudLog`, `stop`, `held`, `trimmed` across a replan); **the carryover is not recorded in the state**.
- **The phase report.** Its fields are `runs.md` *Phase report* (`docs/meta/procedures/runs.md` 83–97: `**Outcome:**` `DONE` / `PARTIAL` / `BLOCKED`, `**Phase:**`, `**Commits:**`, `**Decided by agent:**`, `**Blocked:**`, `**Checks:**`, `**Units:**`, `**Inefficient:**`), copied as plain `- Outcome:` lines in `.claude/agents/conductor.md` 70–81 (`runs.md` 162 keeps the two in step). **No field names a continuation, a failed or restarted unit, or a plan revision**: real reports mention them only in free prose. A rest's report overwrites the `PARTIAL` one (same path, `reportRel` `scripts/conduct.ts` 91–92). Parsers in `scripts/lib/run-queue-state.ts`: `reportOutcome` 275 (bold or plain `Outcome:`, optional backtick; `DONE` / `PARTIAL` / `BLOCKED` / null), `reportUnits` 283, `reportInefficient` 289; `reportOutcome` is tested at `scripts/run-queue.test.ts` 91–100.
- **`nextEndStep`** `scripts/lib/story-stage.ts` 19–23 (a module with no imports at all, bundled by the runner UI): the first of a refill's `audit`, `retro`, `optimize` (both left out under `skipRetro`) with no `spent` entry, else `merge`. Callers: the idle list `scripts/lib/runner-status.ts` 140 (`skipRetro` from the settings, 131), the backlog lines `scripts/lib/run-queue-status.ts` 206–209 (231–235), the watcher's `seen.step` `scripts/lib/run-story-watch.ts` 414–416 (with `false`). `landable` `run-story-watch.ts` 109–111 needs status `finishing` and a `retro` entry. Tests `scripts/lib/story-stage.test.ts` 60–64.
- **The settings file** (`scripts/lib/run-queue-settings.ts`, Node, `tmp/state/queues/runner.settings.json`): `RunLimits` 46 (`ceiling`, `stories`, `reload`, `skipRetro`), `QueueSettings` 49 (`planner`, `checker`, `phasePrice`, `parallel`), `StandingKeys` 61, `RunnerSettings` 64, `NO_STANDING` 68, `standingOf` 71, `NO_RUN_KEYS` 82, `parseSettings` 146 (returns the settings or a message; unknown keys ignored; the ceiling refusal `ceiling must be null or a percentage above 0 and at most 100` 163–164; `skipRetro must be true or false` 169–170), `formatSettings` 175, `launchSettings` 189 (a fresh start clears `skipRetro`), `readSettings` 213, `setRunKeys` 252, `setStandingKeys` 270, `limitsLine` 286. The runner UI server `scripts/runner-ui.ts`: `POST /api/control/settings` (52, 318), `settings()` 152–169 (`skipRetro` 158 through `setRunKeys` 159, `parallel` through `setStandingKeys` 165). Client: `scripts/runner-ui/index.html` 20–24 (form, ceiling input 21, `skip-retro` checkbox 24), `scripts/runner-ui/settings-form.ts` (no imports; `SETTINGS_FIELDS` 11, `settingsBody` 24, `skipRetro` 31–32, `shown` 54, `refreshedInputs` 66), `scripts/runner-ui/page.ts` 886–899, 930–936, 940–947. The cloud's settings come from `NO_RUN_KEYS` (`cloudLimits`, `scripts/lib/run-story-deps.ts` 70–72; `LANDING_SETTINGS` `scripts/run-story.ts` 59–63).

What phase 1 built (line numbers above predate it in the files it changed; grep for the names):

- **The gate** `scripts/lib/retro-gate.ts` as the gate bullet below says, with `spent` typed `readonly { step: string; usd?: number | undefined }[]`, so `StepCost[]` passes as it is. It rounds the total to the cent, and checks every report's outcome and incidents, not only those of a phase with a `spent` entry. Its `why` texts: `the gate is off`, `a step has no cost recorded`, `$12.40 ≥ $10`, `a stop was recorded` / `N stops were recorded`, `<step> ran more than once`, `phase P1 has no report`, `phase P1 ended PARTIAL` (`ended with no outcome`), `phase P1's report has no Incidents line`, `phase P1's report names incidents: <text>`, `the planner handed back a carryover`.
- **`nextEndStep(refill, spent: readonly { step: string; skipped?: string | undefined }[], skipRetro)`**; its callers are unchanged.
- **The state:** `stops` and `carryover` in `stateFileSchema` and `history`; `recordStop` adds 1, `clearStop` keeps it; `toPlanned(run, { phases, small, carryover? })`, which keeps the earlier carryover when none is given; `accept` passes the carryover id it writes. `skipped` on `stepCostSchema` and `StepCost` (`skipped?: string | undefined`).
- **`reportIncidents(report)`** in `run-queue-state.ts`: the field's text, bold or plain, trimmed, a backtick pair around the whole of it dropped (`` `none` `` reads `none`); `null` without the line.
- **`retroMinUsd`:** `DEFAULT_RETRO_MIN_USD = 10`, `QueueSettings.retroMinUsd: number`, `null` in `NO_STANDING`, kept by `launchSettings`, written by `formatSettings`, shown by `standingLine` as `, retro min $10 (default)`. The test world's `settingsOf` (`scripts/lib/run-queue-world.ts`) gives `retroMinUsd: 10`, so with the gate wired a test world's cheap run skips its retro: R1's tests that expect a retro set `retroMinUsd: 0`, or give their steps a cost of 10 or more.
- **The docs:** `queues.md` step 7 has a *The retro gate* paragraph (the signals, the skipped entry, the skip and run log lines, `skipRetro` through the same entry); `runs.md` *Phase report* has the `**Incidents:**` field; `.claude/agents/conductor.md` has `- Incidents:`.

The decisions the units build on:

- **The report field `**Incidents:**`** (settled, see the Status line). The phase report gains one field after **Units:**: `**Incidents:**` names each continuation briefed, each unit that failed or was started again, and each change to the plan's phases or units beyond the consolidation, or says `none`. Phase 1 wrote it into `runs.md`, `conductor.md` and `reportIncidents`.
- **The state's new traces.** `stops?: number`: `recordStop` adds 1 to it, `clearStop` keeps it, every status keeps it (it joins `history`). `carryover?: string`: the id of the carryover story the planner handed back, set by `accept` when it writes one, kept by every status. Both optional, so a state file written before reads as `0` / none.
- **The `spent` entry of a skipped retro**: `{ step: "retro", points: 0, usd: 0, skipped: <reason> }`; `skipped?: string` joins `stepCostSchema` and `StepCost`. Reasons: `small: $3.10, no incident` (the total with two decimals) and `skipRetro`. No `optimize` entry is written.
- **The gate**, `scripts/lib/retro-gate.ts`, with no imports at all (like `story-stage.ts`), exports:
  - `type GateReport = { phase: string; outcome: string | null; incidents: string | null }` (one per report file found, `phase` from the file name `<id>-phase-<phase>.md`);
  - `type GateInput = { spent: readonly { step: string; usd?: number }[]; stops: number; carryover: boolean; reports: readonly GateReport[] }`;
  - `type GateSettings = { retroMinUsd: number; skipRetro: boolean }`;
  - `type GateVerdict = { kind: "run"; why: string } | { kind: "skip"; reason: string; log: string }`;
  - `retroGate(input: GateInput, settings: GateSettings): GateVerdict`, deciding in this order: `skipRetro` → skip (`reason` `skipRetro`, `log` `skipRetro in the settings file`); `retroMinUsd` 0 → run (`the gate is off`); an entry with no `usd` → run (`a step has no cost recorded`); total ≥ `retroMinUsd` → run (`$12.40 ≥ $10`); `stops` > 0 → run; a step name twice in `spent` → run (naming it); a `phase <name>` entry with no report for that phase, a report whose `outcome` is not `DONE`, or whose `incidents` is `null` or anything but `none` (case-insensitive, trimmed) → run (naming the phase); `carryover` → run; else skip (`reason` `small: $3.10, no incident`, `log` `small: $3.10 < $10, no incident`, the minimum as its settings number). The total sums every entry, `shared` ones too.
- **`nextEndStep`** reads a `retro` entry with `skipped` as both the retro and the optimize done: its `spent` parameter becomes `readonly { step: string; skipped?: string }[]`. So `--status`, the stage word, the idle list and the watcher's `seen.step` go on at the merge after a skip.
- **`retroMinUsd`** is a standing key (settled, see the Status line): a field of `QueueSettings` (a number of dollars), `null` in `NO_STANDING`, `standingOf` gives `DEFAULT_RETRO_MIN_USD` `10`; `parseSettings` refuses a value that is not `null` and not a finite number ≥ 0 with `retroMinUsd must be null or a number of dollars, 0 or more`; `setStandingKeys` takes it. A settings file with no such key reads as `10`; a fresh start keeps it.
- **The runner's retro step** (R1): before `checkStop`, `retro` builds a `GateInput` from the story's state (`spent`, `stops ?? 0`, `carryover !== undefined`) and the run worktree's reports (`reportOutcome`, `reportIncidents`), and a `GateSettings` from the settings file read fresh (as `refreshLimits` reads it), then: on skip, writes the skipped entry, logs `run-queue: retro and optimize for <id> skipped (<log>)` and returns `{ kind: "skipped" }`; on run, logs `run-queue: retro for <id> runs (<why>)` and goes on as today. A `retro` entry with `skipped` returns `{ kind: "skipped" }` from the recorded path, so a resume or the landing runs neither step. The whole-run `skipRetro` goes through the same gate and so writes its entry too.

### Phases

- **Phase 2, the runner calls the gate.** Units: R1, L1. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Builds on phase 1 as [fixed for every unit](#fixed-for-every-unit) says under *What phase 1 built*.
  - Ownership: R1 holds `run-queue-phases.ts`, `run-queue.ts`, the test world and the runner's tests; L1 holds the watcher's, the `--status` lines' and the stage's tests. They share no file.
  - L1's tests rest on phase 1's `nextEndStep` and on the recorded path (a `retro` entry with no `exit` already runs no optimize), not on R1's diff.
  - `brief` warns `split` on L1. It stands: its three files are tests only, a few cases each, about one reading of the skipped entry.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `.claude/agents/conductor.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**R1 The runner's retro step calls the gate** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The loop*, step 7; *The settings file*).
(1) Points 1, 3 and 4 of `retro-skip-small-stories.md#the-design`: change `retro` (`scripts/lib/run-queue-phases.ts` 636–660) per the runner bullet in [fixed for every unit](#fixed-for-every-unit), calling `retroGate` from `scripts/lib/retro-gate.ts` (no copy of its rule), `reportOutcome` and `reportIncidents` from `scripts/lib/run-queue-state.ts`, and writing the entry with `addSpent` (`scripts/lib/run-queue-life.ts`). Read `retroMinUsd` fresh from the settings file at the retro (add a reader beside `refreshLimits` in `scripts/run-queue.ts` 527–535 if none gives the standing keys fresh); the cloud session's settings carry no `retroMinUsd`, so it reads `10` there. Drop the second `skipRetro` test in `optimize` 684 only if the skipped entry makes it dead; keep the busy-slot skip. Update the doc comments of `retro`, `RetroRun` and `mergePrep`.
(2) Tests, the story's first and second Definition of Done bullets (`retro-skip-small-stories.md#definition-of-done`). The test world's reports (`scripts/lib/run-queue-world.ts` 233) carry no `Incidents:` line and its steps may lack `usd`, so the existing tests keep running the retro; let the world write `Incidents: none` and a cost only where a test asks for it. In `scripts/run-queue.test.ts`: a cheap story with `Incidents: none` merges with no retro agent and no optimize, its state holds the skipped entry and the log holds `run-queue: retro and optimize for <id> skipped (small: $… < $10, no incident)`; the same story over `retroMinUsd`, and with one stop recorded and resumed, runs the retro; the `skipRetro` test at 1241 also finds the entry with `skipped: "skipRetro"`. In `scripts/lib/run-queue-merge.test.ts` (beside 47): a story stopped after a skip and resumed merges with no second retro and no optimize. In `scripts/run-queue-cloud.test.ts` (beside 26): the cloud session of a cheap, clean story records the skipped entry and runs neither step. Where an existing test is about a retro running (`scripts/lib/run-queue-stops.test.ts` 263, 273, 284, 360 among them), make sure its story still meets the gate's run side.
Run `npm test -- scripts/run-queue.test.ts scripts/lib/run-queue-merge.test.ts scripts/run-queue-cloud.test.ts scripts/lib/run-queue-stops.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/lib/run-queue-stops.test.ts`.

**L1 The landing and the `--status` lines read a skipped retro as done** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*A story in the cloud*, the watcher and the landing).
(1) The story's second Definition of Done bullet (`retro-skip-small-stories.md#definition-of-done`) for the landing: in `scripts/run-story.test.ts`, beside the landing test at 593 (`RETRO` fixture 451), a branch at `finishing` whose `spent` holds a skipped `retro` entry lands with no retro agent and no optimize run locally, and its `seen.step` reads `merge` once the entry is there.
(2) Point 4's `--status` and stage word: in `scripts/lib/runner-status.test.ts` (beside 123), an idle `finishing` story with a skipped `retro` entry goes on at `merging`, not `retro` or `optimizing`; in `scripts/lib/run-queue-status.test.ts` (beside 160), its backlog line reads `merging`.
(3) If a test shows that code beyond `nextEndStep` treats the skipped entry wrongly, stop and report it with the file and line; do not edit source.
Run `npm test -- scripts/run-story.test.ts scripts/lib/runner-status.test.ts scripts/lib/run-queue-status.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/run-story.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-queue-status.test.ts`.

### After each merge

1. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
2. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`.
3. Reread the lines D1 wrote in `queues.md` step 7 against what R1 built (the log line, the entry, the order of the checks), and fix what drifted, as one commit.

### The Definition of Done

At the end of phase 2, the story's Definition of Done (`retro-skip-small-stories.md#definition-of-done`):

- The gate's branches are tested (G1), and the resume after a skip runs no second retro and no optimize (R1).
- `nextEndStep` reads a skipped `retro` entry as done (G1), and the landing skips the retro for such a story (L1).
- A settings file with no `retroMinUsd` reads as `10`, and a non-numeric one is refused with its message (C1).
- `npm run verify` passes.

### Rule digest (pasted into every brief)

> - The design is the story's (`retro-skip-small-stories.md#the-design`); the names, signatures, field names, messages and log texts in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled.
> - `scripts/lib/retro-gate.ts` and `scripts/lib/story-stage.ts` import nothing at all, not even as a type: the runner UI may bundle them.
> - A unit that needs to change a file beyond its **May edit** list, or a signature another unit owns, stops and reports. Files under `.claude/` are the conductor's: report the exact old and new text.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read `scripts/run-queue.ts`, `scripts/runner-ui/page.ts`, `scripts/run-story.test.ts` or `scripts/run-queue.test.ts` whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added or changed, with their signatures), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `.claude/agents/conductor.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and the test files its items name, before its commit.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 2, then [the Definition of Done](#the-definition-of-done).

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit.

- **Phase 2:** about five: R1, L1, the test-doc-reads record if any, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `retro-skip-small-stories R1:` and so on (`retro-skip-small-stories phase 2:` for a consolidation), then the co-author line.

