# Runner: skip the retro and the optimize on a small story that ran without incident

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `retro-skip-small-stories.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [runs.md](../../meta/procedures/runs.md), [backlog.md](../../meta/procedures/backlog.md), [code-layout.md](../../meta/code-layout.md), `scripts/lib/run-queue-phases.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog.ts`, `scripts/runner-ui/settings-form.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Two phases. Phase 1 is one wave of four units, each in its own worktree ([step 9](../../meta/procedures/conducting.md#running-with-subagents)): the pure gate and the `nextEndStep` rule (G1), the state file's new traces and the report reader (S1), the `retroMinUsd` key with its runner UI field (C1), and the docs (D1). Phase 2 is one wave of two: the runner calls the gate at the retro step (R1), and the tests that the landing and the `--status` lines read a skipped retro as done (L1). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08).

- **The retro step.** `mergePrep` `scripts/lib/run-queue-phases.ts` 330–337 runs a refill's `audit`, then `optimize(tr, id, cwd, await retro(tr, id, cwd))` (336). `mergePrep` has two callers: `cloudFinish` 344 (the cloud session, `run-story --in-cloud`, through `CloudMode.finishEnd`, `scripts/run-queue.ts` 439) and `merge` 358 (363; the landing of a cloud run also reaches it, through `watchDeps` in `scripts/run-story.ts` 65–99). So the gate wired into `retro` serves the local runner, the cloud session and the landing alike. `retro` 636–660: a `spent` entry `retro` returns `{ kind: "recorded", exit }` (637–638); `tr.refreshLimits().skipRetro` logs `run-queue: retro and optimize for ${id} skipped (skipRetro in the settings file)` and returns `{ kind: "skipped" }` (639–641), **writing nothing to `spent`**; it lists the run worktree's reports `tmp/state/full-runs/<id>-phase-*.md` (643–648); `tr.checkStop(id, "the retro")` 650; the agent runs; `tr.spend(id)` 655 and `setSpentExit` 657. `RetroRun` 663, `retroSucceeded` 666–676 (`skipped` → false), `optimize` 683 (returns at 684 when `optimize` is recorded, the retro did not succeed, or `skipRetro`). `stepDone` 596, `spentLine` 601. The file is 701 lines (soft target about 800, ceiling 1500).
- **`spent`.** `stepCostSchema` `scripts/lib/backlog.ts` 68–74, type `StepCost` `scripts/lib/run-queue-state.ts` 26–35: `step`, `points: number | null`, `usd?`, `shared?: true`, `exit?`. `addSpent` `scripts/lib/run-queue-life.ts` 383, `setSpentExit` 388. Step names: `planning`, `trim`, `plan check`, `rebase after the hold`, `phase <name>`, `rebase before phase <name>`, `rebase before phase <name>, the user's decisions`, `rebase`, `audit`, `retro`, `optimize`. A second planning, a rerun phase or a phase's rest shows only as a repeated step name (done files `agent-summaries`, `word-rejection-ids` hold such repeats). Older entries have no `usd`.
- **The state file.** `stateFileSchema` `scripts/lib/backlog.ts` 108–140 (`StoryState` 143), every field optional. The fields every status keeps are the `history` object `scripts/lib/run-queue-life.ts` 52–57 (`spent`, `sessions`, `takenUp`, `cloudLog`). `recordStop` 322–324 sets `stop`; `clearStop` 327–330 drops it, and `--resume` calls it (`scripts/run-queue.ts` 799; a parked `todo` story also comes back through it, 792). **Nothing survives the clear.** `accept` `scripts/lib/run-queue-planning.ts` 413–428 writes a carryover story (`writeCarryover` 422) and records `small` through `toPlanned` (`run-queue-life.ts` 279–286, which keeps `spent`, `sessions`, `takenUp`, `cloudLog`, `stop`, `held`, `trimmed` across a replan); **the carryover is not recorded in the state**.
- **The phase report.** Its fields are `runs.md` *Phase report* (`docs/meta/procedures/runs.md` 83–97: `**Outcome:**` `DONE` / `PARTIAL` / `BLOCKED`, `**Phase:**`, `**Commits:**`, `**Decided by agent:**`, `**Blocked:**`, `**Checks:**`, `**Units:**`, `**Inefficient:**`), copied as plain `- Outcome:` lines in `.claude/agents/conductor.md` 70–81 (`runs.md` 162 keeps the two in step). **No field names a continuation, a failed or restarted unit, or a plan revision**: real reports mention them only in free prose. A rest's report overwrites the `PARTIAL` one (same path, `reportRel` `scripts/conduct.ts` 91–92). Parsers in `scripts/lib/run-queue-state.ts`: `reportOutcome` 275 (bold or plain `Outcome:`, optional backtick; `DONE` / `PARTIAL` / `BLOCKED` / null), `reportUnits` 283, `reportInefficient` 289; `reportOutcome` is tested at `scripts/run-queue.test.ts` 91–100.
- **`nextEndStep`** `scripts/lib/story-stage.ts` 19–23 (a module with no imports at all, bundled by the runner UI): the first of a refill's `audit`, `retro`, `optimize` (both left out under `skipRetro`) with no `spent` entry, else `merge`. Callers: the idle list `scripts/lib/runner-status.ts` 140 (`skipRetro` from the settings, 131), the backlog lines `scripts/lib/run-queue-status.ts` 206–209 (231–235), the watcher's `seen.step` `scripts/lib/run-story-watch.ts` 414–416 (with `false`). `landable` `run-story-watch.ts` 109–111 needs status `finishing` and a `retro` entry. Tests `scripts/lib/story-stage.test.ts` 60–64.
- **The settings file** (`scripts/lib/run-queue-settings.ts`, Node, `tmp/state/queues/runner.settings.json`): `RunLimits` 46 (`ceiling`, `stories`, `reload`, `skipRetro`), `QueueSettings` 49 (`planner`, `checker`, `phasePrice`, `parallel`), `StandingKeys` 61, `RunnerSettings` 64, `NO_STANDING` 68, `standingOf` 71, `NO_RUN_KEYS` 82, `parseSettings` 146 (returns the settings or a message; unknown keys ignored; the ceiling refusal `ceiling must be null or a percentage above 0 and at most 100` 163–164; `skipRetro must be true or false` 169–170), `formatSettings` 175, `launchSettings` 189 (a fresh start clears `skipRetro`), `readSettings` 213, `setRunKeys` 252, `setStandingKeys` 270, `limitsLine` 286. The runner UI server `scripts/runner-ui.ts`: `POST /api/control/settings` (52, 318), `settings()` 152–169 (`skipRetro` 158 through `setRunKeys` 159, `parallel` through `setStandingKeys` 165). Client: `scripts/runner-ui/index.html` 20–24 (form, ceiling input 21, `skip-retro` checkbox 24), `scripts/runner-ui/settings-form.ts` (no imports; `SETTINGS_FIELDS` 11, `settingsBody` 24, `skipRetro` 31–32, `shown` 54, `refreshedInputs` 66), `scripts/runner-ui/page.ts` 886–899, 930–936, 940–947. The cloud's settings come from `NO_RUN_KEYS` (`cloudLimits`, `scripts/lib/run-story-deps.ts` 70–72; `LANDING_SETTINGS` `scripts/run-story.ts` 59–63).

The decisions the units build on:

- **The report field `**Incidents:**`** ([Open decisions](#open-decisions) 1). The phase report gains one field after **Units:**: `**Incidents:**` names each continuation briefed, each unit that failed or was started again, and each change to the plan's phases or units beyond the consolidation, or says `none`. D1 writes it into `runs.md`; the conductor copies it into `.claude/agents/conductor.md`. S1 adds `reportIncidents(report: string): string | null` beside `reportOutcome` in `run-queue-state.ts`: the field's text, bold or plain, trimmed; `null` when the report has no such line.
- **The state's new traces.** `stops?: number`: `recordStop` adds 1 to it, `clearStop` keeps it, every status keeps it (it joins `history`). `carryover?: string`: the id of the carryover story the planner handed back, set by `accept` when it writes one, kept by every status. Both optional, so a state file written before reads as `0` / none.
- **The `spent` entry of a skipped retro**: `{ step: "retro", points: 0, usd: 0, skipped: <reason> }`; `skipped?: string` joins `stepCostSchema` and `StepCost`. Reasons: `small: $3.10, no incident` (the total with two decimals) and `skipRetro`. No `optimize` entry is written.
- **The gate**, `scripts/lib/retro-gate.ts`, with no imports at all (like `story-stage.ts`), exports:
  - `type GateReport = { phase: string; outcome: string | null; incidents: string | null }` (one per report file found, `phase` from the file name `<id>-phase-<phase>.md`);
  - `type GateInput = { spent: readonly { step: string; usd?: number }[]; stops: number; carryover: boolean; reports: readonly GateReport[] }`;
  - `type GateSettings = { retroMinUsd: number; skipRetro: boolean }`;
  - `type GateVerdict = { kind: "run"; why: string } | { kind: "skip"; reason: string; log: string }`;
  - `retroGate(input: GateInput, settings: GateSettings): GateVerdict`, deciding in this order: `skipRetro` → skip (`reason` `skipRetro`, `log` `skipRetro in the settings file`); `retroMinUsd` 0 → run (`the gate is off`); an entry with no `usd` → run (`a step has no cost recorded`); total ≥ `retroMinUsd` → run (`$12.40 ≥ $10`); `stops` > 0 → run; a step name twice in `spent` → run (naming it); a `phase <name>` entry with no report for that phase, a report whose `outcome` is not `DONE`, or whose `incidents` is `null` or anything but `none` (case-insensitive, trimmed) → run (naming the phase); `carryover` → run; else skip (`reason` `small: $3.10, no incident`, `log` `small: $3.10 < $10, no incident`, the minimum as its settings number). The total sums every entry, `shared` ones too.
- **`nextEndStep`** reads a `retro` entry with `skipped` as both the retro and the optimize done: its `spent` parameter becomes `readonly { step: string; skipped?: string }[]`. So `--status`, the stage word, the idle list and the watcher's `seen.step` go on at the merge after a skip.
- **`retroMinUsd`** is a standing key ([Open decisions](#open-decisions) 2): a field of `QueueSettings` (a number of dollars), `null` in `NO_STANDING`, `standingOf` gives `DEFAULT_RETRO_MIN_USD` `10`; `parseSettings` refuses a value that is not `null` and not a finite number ≥ 0 with `retroMinUsd must be null or a number of dollars, 0 or more`; `setStandingKeys` takes it. A settings file with no such key reads as `10`; a fresh start keeps it.
- **The runner's retro step** (R1): before `checkStop`, `retro` builds a `GateInput` from the story's state (`spent`, `stops ?? 0`, `carryover !== undefined`) and the run worktree's reports (`reportOutcome`, `reportIncidents`), and a `GateSettings` from the settings file read fresh (as `refreshLimits` reads it), then: on skip, writes the skipped entry, logs `run-queue: retro and optimize for <id> skipped (<log>)` and returns `{ kind: "skipped" }`; on run, logs `run-queue: retro for <id> runs (<why>)` and goes on as today. A `retro` entry with `skipped` returns `{ kind: "skipped" }` from the recorded path, so a resume or the landing runs neither step. The whole-run `skipRetro` goes through the same gate and so writes its entry too.

### Phases

- **Phase 1, the gate, the state, the setting, the docs.** Units: G1, S1, C1, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: G1 holds `story-stage.ts`, the new `retro-gate.ts` and their tests; S1 holds the state schema, `run-queue-state.ts`, `run-queue-life.ts`, `run-queue-planning.ts` and their tests; C1 holds the settings module, the runner UI's files and their tests; D1 holds the docs. They share no file.
  - Each builds to the names and shapes in [fixed for every unit](#fixed-for-every-unit), so none needs another's output: G1's gate takes plain values, not the state type; D1 writes from the story and this plan, not from a diff.
  - The phase ends here because R1 imports the gate, the new state fields, `reportIncidents` and the setting, and L1's tests read the new `nextEndStep`.
  - `brief` warns `split` on G1, S1 and C1. It stands: G1 is two small pure modules with their tests, both about the skipped entry, and a fifth worker would cost more than the `nextEndStep` change; S1's files are one state shape (schema, type, life helpers, the one writer of the carryover) that compiles only together; C1's are one key from the parser through the server to the form, whose UI tests call the parser.
- **Phase 2, the runner calls the gate.** Units: R1, L1. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Ownership: R1 holds `run-queue-phases.ts`, `run-queue.ts`, the test world and the runner's tests; L1 holds the watcher's, the `--status` lines' and the stage's tests. They share no file.
  - L1's tests rest on phase 1's `nextEndStep` and on today's recorded path (a `retro` entry with no `exit` already runs no optimize), not on R1's diff.
  - `brief` warns `split` on L1. It stands: its three files are tests only, a few cases each, about one reading of the skipped entry.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `.claude/agents/conductor.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**G1 The pure gate and the `nextEndStep` rule** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/code-layout.md` (*Browser entries*, for why the module imports nothing).
(1) Points 1, 2 and 4 of `retro-skip-small-stories.md#the-design`: write `scripts/lib/retro-gate.ts` with the exports and the order of the gate bullet in [fixed for every unit](#fixed-for-every-unit), each with a doc comment, and a header sentence saying the runner's retro step calls it, in the local runner and in the cloud session alike, and that it imports nothing so the runner UI may bundle it.
(2) The story's first Definition of Done bullet (`retro-skip-small-stories.md#definition-of-done`): `scripts/lib/retro-gate.test.ts`, one case per branch: under and over `retroMinUsd` (and exactly at it, which runs), each unusual signal on its own on an otherwise skipped story (a stop, a repeated `planning`, a repeated `phase P1` as a rest, a report `PARTIAL`, a report with `Incidents:` naming a continuation, a report with no `Incidents:` line, a `phase` step with no report, a carryover), a step with no `usd`, `retroMinUsd: 0`, `skipRetro: true` over an incident (still a skip, reason `skipRetro`), and the skip's `reason` and `log` text exactly (`small: $3.10, no incident`, `small: $3.10 < $10, no incident`).
(3) `nextEndStep` (`scripts/lib/story-stage.ts` 19–23) per the `nextEndStep` bullet; update its doc comment. Add to `scripts/lib/story-stage.test.ts` (`describe("nextEndStep")` 60): a skipped `retro` entry gives `merge`, and for a refill with its `audit` spent too; a `retro` entry without `skipped` still gives `optimize`.
Run `npm test -- scripts/lib/retro-gate.test.ts scripts/lib/story-stage.test.ts`, `npm run typecheck` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/retro-gate.ts`, `scripts/lib/retro-gate.test.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`.

**S1 The state's stop count, carryover and skipped entry, and the report's `Incidents:` reader** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/backlog.md` (*Story state files*).
(1) Point 2 of `retro-skip-small-stories.md#the-design`, its first and last bullets: add `stops` and `carryover` per the state bullet in [fixed for every unit](#fixed-for-every-unit) to `stateFileSchema` (`scripts/lib/backlog.ts` 108–140, with doc comments like the others) and to `history` (`scripts/lib/run-queue-life.ts` 52–57); `recordStop` 322 adds 1 to `stops`; `clearStop` 327 keeps it. In `accept` (`scripts/lib/run-queue-planning.ts` 413–428) record the written carryover's id through `toPlanned` (`run-queue-life.ts` 279–286 gains an optional `carryover`); a replan that hands nothing back keeps the earlier one.
(2) Point 3's entry: add `skipped: z.string().optional()` to `stepCostSchema` (`backlog.ts` 68–74) and `skipped?: string` to `StepCost` (`scripts/lib/run-queue-state.ts` 26–35), with a doc comment naming the gate.
(3) Add `reportIncidents` beside `reportOutcome` (`run-queue-state.ts` 275) per the report field bullet.
(4) Tests: in `scripts/lib/run-queue-life.test.ts`, a stop then a clear leaves `stops: 1`, a second stop `2`, and `stops` and `carryover` survive `toPlanned` and the moves to `running`, `finishing` and `done`; in `scripts/lib/run-queue-state.test.ts`, `reportIncidents` on a bold line, a plain `- Incidents:` line, `none`, and a report without the line (`null`); in `scripts/lib/backlog.test.ts`, a state file with `stops`, `carryover` and a skipped `retro` entry loads, and one written before (none of them) still loads.
Run `npm test -- scripts/lib/run-queue-life.test.ts scripts/lib/run-queue-state.test.ts scripts/lib/backlog.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/backlog.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-life.test.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/lib/backlog.test.ts`.

**C1 The `retroMinUsd` key and its runner UI field** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The settings file*, *Starting, stopping, resuming* for the runner UI).
(1) Point 1's key and the story's third Definition of Done bullet (`retro-skip-small-stories.md#definition-of-done`): add `retroMinUsd` to `scripts/lib/run-queue-settings.ts` per the `retroMinUsd` bullet in [fixed for every unit](#fixed-for-every-unit): `QueueSettings` 49, `NO_STANDING` 68, `standingOf` 71 with `DEFAULT_RETRO_MIN_USD`, the check in `parseSettings` 146 beside the ceiling's, `formatSettings` 175, `setStandingKeys` 270. Leave `RunLimits`, `launchSettings` and `--skip-retro` as they are.
(2) Point 4's form field: a number input `retro-min-usd` (step 0.01, min 0) beside the `skip-retro` checkbox in `scripts/runner-ui/index.html` 20–24, labelled as a dollar threshold; `retroMinUsd` in `SETTINGS_FIELDS`, `settingsBody`, `shown` and `refreshedInputs` of `scripts/runner-ui/settings-form.ts` (an empty input sends `null`); the wiring in `scripts/runner-ui/page.ts` 886–899 and 940–947; the server's `settings()` (`scripts/runner-ui.ts` 152–169) passes it to `setStandingKeys` as it does `parallel`, answering a refusal with `{ ok: false, message }`.
(3) Tests: in `scripts/lib/run-queue-settings.test.ts` (`describe("run-queue settings file")` 41, beside the test at 58), a file with no `retroMinUsd` reads as `10` through `standingOf`, `0` and `12.5` read as written, `"ten"`, `-1` and `true` are refused with the message, and `setStandingKeys` writes and clears it; in `scripts/runner-ui.test.ts`, the server writes `retroMinUsd` and refuses a bad one (beside 204), and the form sends only `retroMinUsd` when it alone changed and refreshes it on a poll (beside 569 and 576).
Run `npm test -- scripts/lib/run-queue-settings.test.ts scripts/runner-ui.test.ts`, `npm run typecheck` (it checks `scripts/runner-ui` with its own `tsconfig.json`) and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`; and, only to add the key to their settings literals and expectations, `scripts/lib/runner-status.test.ts` (its `RunnerSettings` literal, 19), `scripts/lib/run-queue-world.ts` (`settingsOf`, 23–31) and `scripts/run-queue.test.ts` (conductor, phase 1: the key is required in `QueueSettings`).

**D1 The docs** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*The settings file*, *The loop*, *Small stories*, *A story in the cloud*); `docs/meta/procedures/runs.md` (*Phase report*); `docs/meta/doc-style.md` for wording.
(1) Point 5 of `retro-skip-small-stories.md#the-design`, in `docs/meta/procedures/queues.md`: the loop's step 7 (153) states the gate (the `spent` total under `retroMinUsd` and nothing unusual, with the five signals of point 2 as [fixed for every unit](#fixed-for-every-unit) reads them), the skipped entry, the log line, and that `skipRetro` skips every retro through the same entry; add `"retroMinUsd": 10` to the settings example (111–122), a bullet beside `skipRetro`'s (139) saying what it does, that `0` turns the gate off, and that the runner UI's form sets it, and its default in the sentence at 141; *Small stories* (213) says the retro is gated like any story's, which skips it for most small stories; *A story in the cloud* (56 and the landing's step 3 at 86) says the retro is run or recorded as skipped. Add the `stops` and `carryover` fields to *Story state files* in `docs/meta/procedures/backlog.md` (59), and make its *Definition of Done* (226) read *the retro has run or was skipped by the gate*; make the same change in `docs/meta/procedures/planning.md` 99.
(2) The report field: in `docs/meta/procedures/runs.md` *Phase report* (83–97), add `**Incidents:**` after `**Units:**` per the report field bullet in [fixed for every unit](#fixed-for-every-unit), and say the runner's retro gate reads it, with **Outcome:**. Do not otherwise change `runs.md`: it never says a retro follows every story. In `docs/meta/procedures/optimizations.md` 19, say the queue runs the optimize after a retro that exits 0 and waits for it (it says *detached*, which is stale), and none when the gate skips the retro.
(3) `.claude/agents/conductor.md` is the conductor's: give in the report the exact old and new text for its report list (70–81), a plain `- Incidents:` line after `- Units:` in the list's style. `.claude/agents/retro.md` needs no change.
Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/optimizations.md`.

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

1. Phase 1 only: apply D1's old and new text to `.claude/agents/conductor.md`, and check it says what D1's `runs.md` field says.
2. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
3. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`. Phase 1 also runs `npm run typecheck`.
4. Phase 2 only: reread the lines D1 wrote in `queues.md` step 7 against what R1 built (the log line, the entry, the order of the checks), and fix what drifted, as one commit.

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

- **Phase 1:** about seven: G1, S1, C1, D1, the `conductor.md` field, the test-doc-reads record if any, the consolidation.
- **Phase 2:** about five: R1, L1, the test-doc-reads record if any, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `retro-skip-small-stories G1:` and so on (`retro-skip-small-stories phase 1:` for a consolidation), then the co-author line.

## Open decisions

1. **How a report names a continuation, a failed or restarted unit, or a plan revision.**
   - The story asks the gate to match the report's fields, not free text, but the report has no field for any of them (`runs.md` 83–97, `conductor.md` 70–81); real reports name them only in prose.
   - **Recommendation:** one new field, `**Incidents:**`, `none` or each such event named; a report without it (written before, or by a conductor that left it out) counts as unusual, so the retro runs.
   - Class: review later.
2. **`retroMinUsd` as a standing key.**
   - The settings file has run keys (`ceiling`, `stories`, `reload`, `skipRetro`), which a fresh start resets, and standing keys (`parallel`, `phasePrice`), which persist.
   - **Recommendation:** standing, beside `parallel`: a threshold is a policy, not one run's choice, and the story's default of `10` for an older file fits `standingOf`'s defaults.
   - Class: autonomous.
3. **What the gate reads of a rest, and where it parses the reports.**
   - A rest's report overwrites the `PARTIAL` one, and the state's `rest` flag is reset after the rest.
   - **Recommendation:** a rest counts through the repeated `phase <name>` entry in `spent`; the gate takes parsed `outcome` and `incidents` values, so it stays free of imports, and the runner parses with `reportOutcome` and `reportIncidents`. A `phase` step with no report also counts as unusual.
   - Class: autonomous.
