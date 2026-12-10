# Phase owners: handoff

**Status:** IN PROGRESS. Phase 1 handed off 2026-12-10 (C1 and C2 done); phase 2 takes C3.

**Story:** `phase-owners.md` (lone story). This file is the story's handoff (story part 3): the only thing passed from one phase to the next. Done item ids follow the story's top-level `## Definition of Done` bullets: D1 `npm test` with its tests, D2 `planner.md` and `conductor.md` gone, D3 the procedure pages and `AGENTS.md`.

## Work map

Each Definition of Done item, with its cluster. Items marked *(part N)* are story parts the Done list does not name but the story's body requires.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1a | test: the handoff check (each section, every Done item held or left, closed and open paths) | C1 | held |
| D1b | test: the context hook fires once at the threshold, not for leaves | C2 | held |
| D1c | test: the edit-time hook delivers a tagged section once per session, and the store warning on a schema edit | C2 | held |
| D1d | test: the runner runs phases until Done, resumes once on a failed handoff, parks at the phase cap | C3 | open |
| D1e | test: a story done in one phase skips its retro | C3 | open |
| D1f | test: the phase price learned per model, with its default | C3 | open |
| D1g | test: the plan and phase budget checks from `size` and the phase price | C3 | open |
| D1h | test: a settings file with `planner` loads | C3 | open |
| D1i | test: old plans and lines still read in `run-stats` | C5 | open |
| D1 | `npm test` passes | every phase | holds after phase 1 |
| D2 | `planner.md` and `conductor.md` gone; nothing in `scripts/`, `.claude/`, `docs/meta/` names them as live roles | C3, C5, C4 | open |
| D3a | `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`) describe phase owners and the handoff | C3 | open |
| D3b | `planning.md`, `conducting.md`, `AGENTS.md` (plans, procedures, unit worktrees rows) describe phase owners and the handoff | C4 | open |
| P5 | *(part 5)* per-unit briefs go; the tag matching moves to the edit-time hook | C2 (hook, held), C4 (`brief.ts`) | open |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 | open |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 | open |

## Done items that hold

- D1a, D1b, D1c: the tests for the handoff check, the context hook and the edit-time hook (parts of D1, which holds once all its parts do).
- `npm test` passes after phase 1 (`npm run verify -- --since origin/main`: every test file passed; the one failed job is `tsc`, on `main`'s own errors, see *Facts*).

## Closed files

- `scripts/lib/handoff-check.ts`
- `scripts/lib/handoff-check.test.ts`
- `scripts/hooks/context-threshold.mjs`
- `scripts/hooks/context-threshold.test.ts`
- `scripts/hooks/procedure-at-edit.mjs`
- `scripts/hooks/procedure-at-edit.test.ts`
- `.claude/settings.json`

## Clusters left

1. **C3 Runner core** (D1d, D1e, D1f, D1g, D1h, D2, D3a, P6). `scripts/lib/learned-prices.ts` + test, `scripts/lib/calculated-points.ts` (+ test), `scripts/lib/full-runs-line.ts` + test, `scripts/lib/run-queue-settings.ts` + test, `scripts/lib/retro-gate.ts` + test, `scripts/lib/run-queue-life.ts` + test, `scripts/lib/run-queue-state.ts` + test, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts` + test, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-slots.ts` + test, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/backlog-standing.ts` (`refillPlanText`), `scripts/lib/unit-cap.ts` + test (leaf cap only), `scripts/lib/plan-check.ts` + test (delete), `scripts/lib/backlog-schemas.ts` (comments naming the planner), `scripts/lib/runner-status.ts` + test, `scripts/runner-ui/page.ts`, `scripts/run-queue.ts`, `scripts/conduct.ts` + test, `scripts/run-story.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-fire.ts`, `scripts/hooks/deny-run-queue.mjs` + test (settings key names), `package.json` (see *Open files*); tests `scripts/run-queue*.test.ts` (incl. `run-queue-planner-block.test.ts`), `scripts/lib/run-queue-*.test.ts`, `scripts/lib/backlog-store-contract.ts`; docs `docs/meta/procedures/queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`, carryovers), `standing-epics.md` (refills). Order inside: prices, settings and the retro gate first (shared), then life and state, then the planning and phase loops, prompts, park, slots, `run-queue.ts`, `conduct.ts`, the cloud run, then the docs.
2. **C5 Reports and ledger** (D1i, D2, P10). `scripts/run-stats.ts`, `scripts/lib/run-stats.ts` + test, `scripts/lib/run-stats-backfill.ts` + test, `scripts/token-report.mjs`, `scripts/lib/token-report-story.ts` + test, `token-report-retro.ts` + test, `token-report-parse.ts` + test, `token-report-unit-shape.ts` + test, `token-report-misses.ts` + test, `token-report-unit-sizes.ts`, `token-report-session-cost.ts` (its `tsc` errors, see *Facts*), `scripts/lib/session-agents.ts`, `.claude/agents/retro.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`, `scripts/lib/test-doc-reads.json` (regenerated, if generated). Also the read-only old-plan module (decision S6), so C4 can delete `brief-plan.ts`.
3. **C4 Agents and briefs** (D2, D3b, P5). `.claude/agents/phase-owner.md` (new), `planner.md` and `conductor.md` (delete), `worker.md`, `checkpoint-writer.md`, `style-editor.md`, `run-merger.md`; `scripts/agent-rules.json`, `scripts/agent-rules.ts` + test, `scripts/lib/meta-docs-agent-caps.json`; hooks that name the conductor: `scripts/hooks/guard-long-output.mjs`, `guard-long-read.mjs`, `guard-wait-loop.mjs`, `guard-worktree-cd.mjs`, `fable-override.mjs` (+ tests), `scripts/lib/heavy-lock.mjs` (comment); `scripts/brief.ts` + `brief.test.ts`, `scripts/lib/brief-plan.ts` (delete), `scripts/lib/brief-procedure.ts` + test, `scripts/lib/brief-rules.ts`, `scripts/lib/procedure-sections.ts` (takes `resolveSection` from `brief-plan.ts`), `package.json` (see *Open files*); docs `docs/meta/procedures/planning.md`, `conducting.md`, `AGENTS.md`, `docs/meta/design-decisions.md` and `docs/meta/procedures/lexicon.md` (one mention each).

## Open files

- `package.json`: phase 1 added `"handoff-check": "tsx scripts/lib/handoff-check.ts"` (line 74). Left: C3 removes `"plan-check"` (line 75) with `scripts/lib/plan-check.ts`, and `"unit-cap"` (line 73) if `scripts/lib/unit-cap.ts` loses its CLI; C4 removes `"brief"` (line 72) with `scripts/brief.ts`.

## Facts

- **Handoff check** (`scripts/lib/handoff-check.ts`): `handoffIssues(root: string, handoffText: string, storyText: string): string[]` (empty when it passes); also exports `HANDOFF_SECTIONS` (the seven `##` headings of S5, in order), `USER_DECISIONS_SECTION` (`"Decisions for the user"`, not required), `doneItems(storyText): { id, text }[]`, `h2Sections(text): Map<string, string[]>`, `sectionPaths(lines): string[]`. CLI: `npm run -s handoff-check -- HANDOFF STORY` (exit 1 on an issue). The runner calls it after each `HANDOFF` phase with the handoff (`planFile(cwd, id)`) and the story file (`storyFile(cwd, id)`) read from the run worktree, resuming the owner once on issues, then stopping the story (story part 3).
- **Context hook** (`scripts/hooks/context-threshold.mjs`, PostToolUse `*`): acts only when the session's environment has `PHASE_OWNER_CONTEXT` (exported as `THRESHOLD_ENV`), whose value is the threshold in tokens; empty or bad means `DEFAULT_THRESHOLD` = 300000. C3: `conduct.ts`'s `claudeEnv` sets `PHASE_OWNER_CONTEXT` to the `contextThreshold` setting for a phase owner's launch only (never for a leaf launched otherwise), and the setting's default is 300000. Never fires on an input with `agent_id`. Marker per session: `tmp/cache/context-threshold/<session_id>`.
- **Edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`, PreToolUse on `Bash` and `Edit|Write|MultiEdit`): delivers tagged sections through `matchSections` (`procedure-sections.ts`), loading the TS through `tsx/esm/api`'s `tsImport` (plain node cannot load `scripts/lib`: an import chain reaches a `.js` path only tsx maps). Each context (`session_id`, plus `agent_id` for a subagent) gets a section once; state in `tmp/cache/procedure-at-edit/`. Path warnings moved from `brief.ts`'s `unitWarnings`: `store` (`scripts/lib/backlog-schemas.ts`) and `realize` (`src/interpret/read*.ts`, `translate*.ts`, `src/grammar/joins/`); C4 deletes `unitWarnings`, `storeAdvice` and `largeAdvice` with the per-unit briefs. `PROCEDURE_AT_EDIT=block` selects the deny-once fallback. A cold first call takes about 3 s (tsx's cache), later ones about 0.4 s.
- **Not moved:** `brief-rules.ts`'s `BRIEF_RULES` (path-keyed brief rules, such as running one test file with `timeout 90 npm test -- FILE`) are not in the story's part 5. C4 settles where they go when `brief.ts` goes; recommendation: path-keyed rules move into the edit-time hook's `WARNINGS`, the rest into `agent-rules.json`.
- **Doc cites:** the three new modules' header comments cite `docs/meta/procedures/queues.md` sections titled *The handoff check*, *The context hook* and *The edit-time hook*. C3 writes those three sections in `queues.md` with those titles.
- **`tsc` on `main`:** `scripts/lib/token-report-session-cost.ts` (unchanged on this branch; last changed on `main` by `c35c92e0b`) has `tsc` errors at lines 92, 97, 173, 175, 185, so `npm run verify -- --since origin/main` fails its `tsc` job with no baseline in this worktree. C5 fixes them (it is a token-report file), or a phase first saves a baseline.
- **The store** keeps its statuses and commands (decision S3); `toPhase` in `run-queue-life.ts` is where a new phase name gets appended to `phases`.
- **`brief-plan.ts`** is imported by `learned-prices.ts`, `run-queue-slots.ts`, `run-queue-state.ts`, `backlog-standing.ts` (C3), `token-report-unit-shape.ts`, `token-report-misses.ts` (C5), `procedure-sections.ts`, `brief-rules.ts`, `brief.ts`, `unit-cap.ts`, `plan-check.ts`. C3's files stop importing it, except where they read old plans; old plans are read by `run-stats` and `token-report` through `planPhases` (`run-queue-state.ts`) and `parsePlan`. C5 moves what those readers need to a read-only old-plan module before C4 deletes `brief-plan.ts` (S6).
- **Refill plans:** `writeRefillPlan` (`run-queue-standing.ts`) and `refillPlanText` (`backlog-standing.ts`) go in C3 (S1); `planRefill` in `run-queue-planning.ts` is the caller.
- **Footprints today** come from a plan's **May edit** lines (`footprint` in `run-queue-slots.ts`, read live through `planText`); under S5 the map's file list is the backticked paths of `## Work map` (and `## Clusters left`) of the handoff, which `sectionPaths` already reads.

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
