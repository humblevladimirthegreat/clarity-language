# Phase owners: handoff

**Status:** IN PROGRESS. Phase 2 handed off 2026-12-10 (C3 done, after C1 and C2 in phase 1); phase 3 takes C5, then C4.

**Story:** `phase-owners.md` (lone story). This file is the story's handoff (story part 3): the only thing passed from one phase to the next. Done item ids follow the story's top-level `## Definition of Done` bullets: D1 `npm test` with its tests, D2 `planner.md` and `conductor.md` gone, D3 the procedure pages and `AGENTS.md`.

## Work map

Each Definition of Done item, with its cluster. Items marked *(part N)* are story parts the Done list does not name but the story's body requires.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1a | test: the handoff check (each section, every Done item held or left, closed and open paths) | C1 | held |
| D1b | test: the context hook fires once at the threshold, not for leaves | C2 | held |
| D1c | test: the edit-time hook delivers a tagged section once per session, and the store warning on a schema edit | C2 | held |
| D1d | test: the runner runs phases until Done, resumes once on a failed handoff, parks at the phase cap | C3 | held |
| D1e | test: a story done in one phase skips its retro | C3 | held |
| D1f | test: the phase price learned per model, with its default | C3 | held |
| D1g | test: the plan and phase budget checks from `size` and the phase price | C3 | held |
| D1h | test: a settings file with `planner` loads | C3 | held |
| D1i | test: old plans and lines still read in `run-stats` | C5 | open |
| D1 | `npm test` passes | every phase | holds after phase 2 |
| D2 | `planner.md` and `conductor.md` gone; nothing in `scripts/`, `.claude/`, `docs/meta/` names them as live roles | C3 (done), C5, C4 | open |
| D3a | `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`) describe phase owners and the handoff | C3 | held |
| D3b | `planning.md`, `conducting.md`, `AGENTS.md` (plans, procedures, unit worktrees rows) describe phase owners and the handoff | C4 | open |
| P5 | *(part 5)* per-unit briefs go; the tag matching moves to the edit-time hook | C2 (hook, held), C4 (`brief.ts`) | open |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 | held |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 | open |

## Done items that hold

- D1a, D1b, D1c (phase 1): the tests for the handoff check, the context hook and the edit-time hook.
- D1d, D1e, D1f, D1g, D1h (phase 2): the runner's phase loop, the retro skip for one phase, the learned phase price, the plan and phase budget checks, a settings file with `planner`.
- D3a (phase 2): `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` and `standing-epics.md` describe phase owners and the handoff.
- P6 (phase 2): footprints read from the handoff's *Work map* and *Clusters left*; the cloud run takes the same loop; no carryover stories.
- `npm test` passes after phase 2 (see *Facts* for the `tsc` job).

## Closed files

- `scripts/lib/handoff-check.ts`
- `scripts/lib/handoff-check.test.ts`
- `scripts/hooks/context-threshold.mjs`
- `scripts/hooks/context-threshold.test.ts`
- `scripts/hooks/procedure-at-edit.mjs`
- `scripts/hooks/procedure-at-edit.test.ts`
- `.claude/settings.json`
- `scripts/lib/learned-prices.ts`
- `scripts/lib/learned-prices.test.ts`
- `scripts/lib/calculated-points.ts`
- `scripts/lib/run-queue-settings.ts`
- `scripts/lib/run-queue-settings.test.ts`
- `scripts/lib/retro-gate.ts`
- `scripts/lib/retro-gate.test.ts`
- `scripts/lib/run-queue-life.ts`
- `scripts/lib/run-queue-life.test.ts`
- `scripts/lib/run-queue-state.ts`
- `scripts/lib/run-queue-state.test.ts`
- `scripts/lib/run-queue-planning.ts`
- `scripts/lib/run-queue-phases.ts`
- `scripts/lib/run-queue-prompts.ts`
- `scripts/lib/run-queue-prompts.test.ts`
- `scripts/lib/run-queue-park.ts`
- `scripts/lib/run-queue-blocked.ts`
- `scripts/lib/run-queue-blocked.test.ts`
- `scripts/lib/run-queue-slots.ts`
- `scripts/lib/run-queue-slots.test.ts`
- `scripts/lib/run-queue-deps.ts`
- `scripts/lib/run-queue-procs.ts`
- `scripts/lib/run-queue-world.ts`
- `scripts/lib/run-queue-standing.ts`
- `scripts/lib/run-queue-standing.test.ts`
- `scripts/lib/run-queue-args.ts`
- `scripts/lib/run-queue-args.test.ts`
- `scripts/lib/backlog-standing.ts`
- `scripts/lib/backlog-standing.test.ts`
- `scripts/lib/backlog-refill.ts`
- `scripts/lib/backlog-schemas.ts`
- `scripts/lib/runner-status.ts`
- `scripts/lib/runner-status.test.ts`
- `scripts/lib/runner-lock.ts`
- `scripts/runner-ui/page.ts`
- `scripts/runner-ui/index.html`
- `scripts/run-queue.ts`
- `scripts/conduct.ts`
- `scripts/hooks/deny-run-queue.mjs`
- `scripts/lib/old-plans.test.ts`
- `docs/meta/procedures/queues.md`
- `docs/meta/procedures/runs.md`
- `docs/meta/procedures/cloud-runs.md`
- `docs/meta/procedures/backlog.md`
- `docs/meta/procedures/standing-epics.md`
- the runner's test files: `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/run-queue-standing.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/run-queue-park.test.ts`, `scripts/run-queue-phase-budget.test.ts`, `scripts/run-queue-plan-budget.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-queue-events.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/run-queue-leftover.test.ts`, `scripts/lib/run-queue-procs.test.ts`, `scripts/lib/run-queue-rebase.test.ts`, `scripts/lib/run-queue-resume.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/lib/run-queue-stop-slots.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/runner-ui-park.test.ts`, `scripts/conduct.test.ts` (it still holds the conductorUsd test of C5's session-agents module, which C5 moves or keeps)

## Clusters left

1. **C5 Reports and ledger** (D1i, D2, P10). `scripts/run-stats.ts` (phase 2 changed only its old-plan import), `scripts/lib/run-stats.ts` + test, `scripts/lib/run-stats-backfill.ts` + test, `scripts/token-report.mjs`, `scripts/lib/token-report-story.ts` + test, `token-report-retro.ts` + test, `token-report-parse.ts` + test, `token-report-unit-shape.ts` + test, `token-report-misses.ts` + test, `token-report-unit-sizes.ts`, `token-report-session-cost.ts` (its `tsc` errors, see *Facts*), `scripts/lib/session-agents.ts`, `scripts/lib/full-runs-line.ts` + test (type `owner_model`; phase labels `1`, `2` now, not `P1`), `.claude/agents/retro.md` (its *Planning causes* bullet still names the planner; phase 2 only dropped its `plan-check` clause), `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`, `scripts/lib/test-doc-reads.json` (it still names the deleted `plan-check.test.ts` and `run-queue-main-writes.test.ts`). And `scripts/lib/old-plans.ts`: move `parsePlan`, `findPhase` and their types from `brief-plan.ts` into it, and point `token-report-unit-shape.ts` and `token-report-misses.ts` at it, so C4 can delete `brief-plan.ts` (S6, S12).
2. **C4 Agents and briefs** (D2, D3b, P5). `.claude/agents/phase-owner.md` (new; `conduct.ts` already launches `--agent phase-owner`, so a queue run fails until it exists), `planner.md` and `conductor.md` (delete: they hold the only `lint:meta-docs` errors left, links to `runs.md#conductor` and `npm run plan-check`), `worker.md`, `checkpoint-writer.md`, `style-editor.md`, `run-merger.md`; `scripts/agent-rules.json`, `scripts/agent-rules.ts` + test, `scripts/lib/meta-docs-agent-caps.json`; hooks that name the conductor: `scripts/hooks/guard-long-output.mjs`, `guard-long-read.mjs`, `guard-wait-loop.mjs`, `guard-worktree-cd.mjs`, `fable-override.mjs` (+ tests), `scripts/lib/heavy-lock.mjs` (comment); `scripts/brief.ts` + `brief.test.ts`, `scripts/lib/brief-plan.ts` (delete, after C5), `scripts/lib/brief-procedure.ts` + test, `scripts/lib/brief-rules.ts`, `scripts/lib/procedure-sections.ts` (takes `resolveSection` from `brief-plan.ts`), `scripts/lib/unit-cap.ts` + test (moved here from C3: `overCap` and `phaseOverCap` are used only by `brief.ts`; keep the leaf cap), `package.json` (see *Open files*); docs `docs/meta/procedures/planning.md` (phase 2 fixed only lines 107-111 and one link at 154; line 152 still describes units and the unit cap, and the page still links `#the-unit-cap`), `conducting.md`, `AGENTS.md`, `docs/meta/design-decisions.md` and `docs/meta/procedures/lexicon.md` (one mention each); the `## Refill` sections of the ready epics `follow-ups.md` and `optimization.md` (still in plan form: phases, units, *May edit*, a tail) and `backlog.md`'s follow-ups refill line (about line 166, *one phase … then a clean-up tail*) to match them. **A refill story has no Definition of Done** (its body names the epic's `## Refill` section), so a refill phase that ends `HANDOFF` fails the handoff check (*the story has no `## Definition of Done` bullets*) and stops after its fix; one that ends `DONE` is unaffected. Fix with the Refill rewrite: give each `## Refill` section a Definition of Done list and have `handoffCheck` (`run-queue-phases.ts`) read it for a story with a `refill` front field (recommended), or copy the list into the refill story's body at take-up (`refillFileFront` / `backlog-refill.ts`).

## Open files

- `package.json`: phase 1 added `"handoff-check"`; phase 2 removed `"plan-check"`. Left: C4 removes `"brief"` with `scripts/brief.ts`, and `"unit-cap"` if `scripts/lib/unit-cap.ts` loses its CLI.
- `scripts/lib/old-plans.ts`: created in phase 2 (read-only `RunPhase`, `planPhases`, `phaseUnits`, `phaseUnitIds`); C5 finishes it (see *Clusters left*).

## Facts

- **Handoff check** (`scripts/lib/handoff-check.ts`): `handoffIssues(root: string, handoffText: string, storyText: string): string[]` (empty when it passes); also exports `HANDOFF_SECTIONS` (the seven `##` headings of S5, in order), `USER_DECISIONS_SECTION` (`"Decisions for the user"`, not required), `doneItems(storyText): { id, text }[]`, `h2Sections(text): Map<string, string[]>`, `sectionPaths(lines): string[]`. CLI: `npm run -s handoff-check -- HANDOFF STORY` (exit 1 on an issue). The runner calls it after each `HANDOFF` phase with the handoff (`planFile(cwd, id)`) and the story file (`storyFile(cwd, id)`) read from the run worktree, resuming the owner once on issues, then stopping the story (story part 3).
- **Context hook** (`scripts/hooks/context-threshold.mjs`, PostToolUse `*`): acts only when the session's environment has `PHASE_OWNER_CONTEXT` (exported as `THRESHOLD_ENV`), whose value is the threshold in tokens; empty or bad means `DEFAULT_THRESHOLD` = 300000. C3: `conduct.ts`'s `claudeEnv` sets `PHASE_OWNER_CONTEXT` to the `contextThreshold` setting for a phase owner's launch only (never for a leaf launched otherwise), and the setting's default is 300000. Never fires on an input with `agent_id`. Marker per session: `tmp/cache/context-threshold/<session_id>`.
- **Edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`, PreToolUse on `Bash` and `Edit|Write|MultiEdit`): delivers tagged sections through `matchSections` (`procedure-sections.ts`), loading the TS through `tsx/esm/api`'s `tsImport` (plain node cannot load `scripts/lib`: an import chain reaches a `.js` path only tsx maps). Each context (`session_id`, plus `agent_id` for a subagent) gets a section once; state in `tmp/cache/procedure-at-edit/`. Path warnings moved from `brief.ts`'s `unitWarnings`: `store` (`scripts/lib/backlog-schemas.ts`) and `realize` (`src/interpret/read*.ts`, `translate*.ts`, `src/grammar/joins/`); C4 deletes `unitWarnings`, `storeAdvice` and `largeAdvice` with the per-unit briefs. `PROCEDURE_AT_EDIT=block` selects the deny-once fallback. A cold first call takes about 3 s (tsx's cache), later ones about 0.4 s.
- **Not moved:** `brief-rules.ts`'s `BRIEF_RULES` (path-keyed brief rules, such as running one test file with `timeout 90 npm test -- FILE`) are not in the story's part 5. C4 settles where they go when `brief.ts` goes; recommendation: path-keyed rules move into the edit-time hook's `WARNINGS`, the rest into `agent-rules.json`.
- **Doc cites:** `queues.md` now has *The phase owner* with *The handoff check*, *The context hook* and *The edit-time hook* under it, which the three phase-1 modules cite.
- **`tsc` on `main`:** `scripts/lib/token-report-session-cost.ts` (unchanged on this branch; last changed on `main` by `c35c92e0b`) has `tsc` errors at lines 92, 97, 173, 175, 185, so `npm run verify -- --since origin/main` fails its `tsc` job with no baseline in this worktree. C5 fixes them (it is a token-report file), or a phase first saves a baseline.
- **The store** keeps its statuses and commands (S3); `toPhase` (`run-queue-life.ts`) appends a new phase name to `phases`. `PARK_BYS` keeps `"planner"` for old events.
- **`brief-plan.ts`** is still imported by `token-report-unit-shape.ts`, `token-report-misses.ts`, `old-plans.ts` (C5) and `procedure-sections.ts`, `brief-rules.ts`, `brief.ts`, `unit-cap.ts` (C4). No runner file imports it.
- **The phase-owner report** (what `reportOutcome`, the retro gate and `blocked` read; C4's `phase-owner.md` must state it): first line `DONE`, `HANDOFF` or `PARKED` (bold or backticked is fine); a `- Incidents:` line (`none` when quiet: a missing line makes the retro run); `- Checks:` with the verify result; `- Inefficient:`; and, when `PARKED`, a `## Open decisions` section (else `blocked` builds one decision from a `- Blocked:` field, the old shape). Old `PARTIAL` reads as `HANDOFF`, `BLOCKED` as `PARKED`.
- **`conduct.ts`** launches `claude --agent phase-owner`, with `--model`, `--effort`, `PHASE_OWNER_CONTEXT` set to `contextThreshold`, and `--rest` / `--fix-handoff` (the issues go into the prompt). Its phase lines carry `owner_model` and `handoff_fix: true` on a fix session; both kinds count in the learned phase price. `phase-ended` cost entries have `units: 0`.
- **The phase loop** (`runPhases`, `run-queue-phases.ts`): a stop after a phase (dirty tree, no outcome, a handoff still failing after its fix) records `phase-ended` with `next: null` and no `finished`, so `--resume` reruns that phase as its rest. The footprint hold runs after each `HANDOFF`; footprints are the backticked paths of the handoff's *Work map* and *Clusters left* (`footprint`, `run-queue-slots.ts`; `sectionPaths` strips a trailing `/`). A quiet one-phase story still begins the `retro` step with a $0 entry, and begins no `optimize`.
- **Test world** (`run-queue-world.ts`): `world(ids, { phases })` (default 2); stories carry one Definition of Done item, `handoffWith` lists `D1` under *Clusters left*; a lone story from `addLone` has no Definition of Done, so its `HANDOFF` fails the check unless seeded.
- **`lint:meta-docs`**: its only errors are in `planner.md` and `conductor.md` (C4 deletes them). `planning.md` still links `#the-unit-cap` and describes units (C4).

## Decisions settled

All autonomous (*code shape*, or *stated by an owner*: the story's body is the settled design). None is the user's: the story spells out every role, page and agent-file change, so the *process* test does not apply.

- **S1 Refill stories** (stated by the story: *every story starts with a phase owner on the story itself*). The runner no longer writes a refill plan (`writeRefillPlan`, `refillPlanText` go); a refill story's phase 1 starts like any other, and its prompt names the epic's `## Refill` section as the story's work. `pruneRefillSource` stays at take-up. A runner-written handoff was the alternative; it would fail the handoff check, since a refill story has no Definition of Done to map.
- **S2 Report outcomes.** A phase owner's report ends with `DONE`, `HANDOFF` or `PARKED` on its first line, under the conductor's `**Outcome:**` shape. `reportOutcome` still reads `DONE`, `PARTIAL` and `BLOCKED` for old reports. A phase with no report, or a failed launch, is resumed with `--rest` as now.
- **S3 The store.** Statuses and commands stay, so no store version raise: at take-up the runner records `planned` with `phases: ["1"]`, `small: false`, then `run-started`; each `HANDOFF` records `phase-ended` with `finished: N`, `next: N+1`, and `toPhase` (`run-queue-life.ts`) appends a phase name not yet in `phases`. Old `small`, `trimmed`, `carryover`, `plan-trimmed` and parks `by: "planner"` still read; nothing new writes them. Why: the reducer change is additive and old events replay the same.
- **S4 Settings keys.** `owner` (an `AgentSetting`, default `opus` / `high`) replaces `planner`, with `--owner` replacing `--planner`; `phaseCap` (default 6) and `contextThreshold` (default 300000 tokens) are new standing keys. A file with `planner` loads, the key ignored with a log note.
- **S5 Handoff format.** Sections, as `##` headings: `Work map`, `Done items that hold`, `Closed files`, `Clusters left`, `Open files`, `Facts`, `Decisions settled`; `Decisions for the user` only when parked. Done items are named `D1`, `D2`, … by the order of the story's top-level `## Definition of Done` bullets; an item counts as held or left when its id, or an id of its parts (`D1a`), appears under *Done items that hold* or *Clusters left*. Paths are the backticked repo paths under *Closed files* and *Open files*; each must exist, and none may be under both. A file deleted by the story is named under *Facts*, not as closed.
- **S6 Old plans.** What `run-stats` and `token-report` still read of old plans (`planPhases`, `parsePlan` and its types) moves to a read-only module, in C5, before C4 deletes `brief-plan.ts`.
- **S7 Null `size`.** A story with no `size` forecasts as one phase in the plan budget check. Over the ceiling, the check stops with the window message as now; with no planner there is no trim.
- **S8 The context hook** (C2) reads the context as `count-calls.mjs` does (its `readTail`, `contextTokens`), acts only when the session's environment has `PHASE_OWNER_CONTEXT`, never on a hook input with an `agent_id`, and fires once per session (a marker file under `tmp/cache/`, keyed by `session_id`).
- **S9 The edit-time hook** (C2) answers with PreToolUse `additionalContext` and no permission decision, so it never approves an edit the permission mode would ask about; the deny-once fallback (`PROCEDURE_AT_EDIT=block`) is kept for a harness that drops that context. It delivers to every session and subagent, not only phase owners, since leaves lose their briefs' procedure part too.
- **S10 Phase 1's scope.** Phase 1 took C1 and C2 only: C3's shared modules (prices, settings) break their callers in the runner loop, so C3 is one cluster that does not fit the rest of phase 1's context, and opening it partway would leave files half changed.
- **S11 The handoff fix** is a fresh session launched with `--fix-handoff` (the issues in its prompt), not a `--resume` of the owner's session: the phase lines are keyed by session, and a fresh one keeps the fix's cost on its own line.
- **S12 `old-plans.ts`** was created in C3 (not C5) because the runner's state module lost the old-plan readers that `run-stats` needs; C5 completes it (S6).
- **S13 Old outcomes.** `PARTIAL` reads as `HANDOFF` and `BLOCKED` as `PARKED`, so an older report replays.
- **S14 The phase cap** parks at the loop top, before a phase whose number is above `phaseCap` starts, with one decision for the user.
- **S15 Refill stories** have `size` null and the body *A refill of standing epic `X`: its work is the epic's `## Refill` section, with `{story}` read as this story's id.*
- **S16 Runner status** names a phase's log kind `phase` (was `conductor`), each `phase/<id>/<phase>`.
- **S17 Parks** (`carryDecision`): the answer no longer writes a Status-line note into a plan; it rebases, records `park-cleared` and the spend.
- **S18 Footprint hold** runs after each `HANDOFF`, against the other slots' handoffs, since a phase owner's map is written in phase 1.
- **S20 Deleted tests** with no phase-owner counterpart: `run-queue-planner-block.test.ts` and `run-queue-main-writes.test.ts` (whole files: the planner and the refill plan commit), and in the other runner tests the planner, carryover, trim, plan check, small-story, wave and plan-fold cases.
- **S19 Delegation.** Phase 2 gave the docs and the runner's test files to leaf workers in this checkout (each on its own files, no git commands), because a WIP worktree needed `git add -A`, which is against AGENTS.md.
