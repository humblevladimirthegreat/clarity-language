# Phase owners: handoff

**Status:** IN PROGRESS. Phase 1 under way (preflight map written 2026-12-10).

**Story:** `phase-owners.md` (lone story). This file is the story's handoff (story part 3): the only thing passed from one phase to the next.

## Work map

Each Definition of Done item still open, with its cluster. Items marked *(part N)* are story parts the Done list does not name but the story's body requires.

| Item | What | Cluster |
|------|------|---------|
| D1a | test: the handoff check (each section, every Done item held or left, closed and open paths) | C1 |
| D1b | test: the context hook fires once at the threshold, not for leaves | C2 |
| D1c | test: the edit-time hook delivers a tagged section once per session, and the store warning on a schema edit | C2 |
| D1d | test: the runner runs phases until Done, resumes once on a failed handoff, parks at the phase cap | C3 |
| D1e | test: a story done in one phase skips its retro | C3 |
| D1f | test: the phase price learned per model, with its default | C3 |
| D1g | test: the plan and phase budget checks from `size` and the phase price | C3 |
| D1h | test: a settings file with `planner` loads | C3 |
| D1i | test: old plans and lines still read in `run-stats` | C5 |
| D1 | `npm test` passes | every phase |
| D2 | `planner.md` and `conductor.md` gone; nothing in `scripts/`, `.claude/`, `docs/meta/` names them as live roles | C3, C4, C5 |
| D3a | `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`) describe phase owners and the handoff | C3 |
| D3b | `planning.md`, `conducting.md`, `AGENTS.md` (plans, procedures, unit worktrees rows) describe phase owners and the handoff | C4 |
| P5 | *(part 5)* per-unit briefs go; the tag matching moves to the edit-time hook | C2 (hook), C4 (brief.ts removal) |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 |

### Clusters, in order

- **C1 Handoff check** (new shared module, no callers yet): `scripts/lib/handoff-check.ts`, `scripts/lib/handoff-check.test.ts`. Wired into the runner by C3, which also deletes `scripts/lib/plan-check.ts` and its test.
- **C2 Hooks** (new): `scripts/hooks/context-threshold.mjs` + test, `scripts/hooks/procedure-at-edit.mjs` + test, `.claude/settings.json`. Reuses `scripts/lib/procedure-sections.ts` (`parsePage`, `matchSections`), `scripts/lib/meta-docs-pages.ts` (`loadMetaPages`) and `scripts/procedure.ts` (`printed`) unchanged.
- **C3 Runner core** (the largest; may split, see *Facts*): `scripts/lib/learned-prices.ts` + test, `scripts/lib/calculated-points.ts` (+ test), `scripts/lib/full-runs-line.ts` + test, `scripts/lib/run-queue-settings.ts` + test, `scripts/lib/retro-gate.ts` + test, `scripts/lib/run-queue-life.ts` + test, `scripts/lib/run-queue-state.ts` + test, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts` + test, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-slots.ts` + test, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/backlog-standing.ts` (`refillPlanText`), `scripts/lib/unit-cap.ts` + test (leaf cap only), `scripts/lib/plan-check.ts` + test (delete), `scripts/lib/backlog-schemas.ts` (comments on `planner`), `scripts/lib/runner-status.ts` + test, `scripts/runner-ui/page.ts`, `scripts/run-queue.ts`, `scripts/conduct.ts` + test, `scripts/run-story.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-fire.ts`, `scripts/hooks/deny-run-queue.mjs` + test (settings key names); tests `scripts/run-queue*.test.ts`, `scripts/lib/run-queue-*.test.ts`, `scripts/lib/backlog-store-contract.ts`; docs `docs/meta/procedures/queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`, carryovers), `standing-epics.md` (refills).
- **C4 Agents and briefs**: `.claude/agents/phase-owner.md` (new), `planner.md` and `conductor.md` (delete), `worker.md`, `checkpoint-writer.md`, `style-editor.md`, `run-merger.md`; `scripts/agent-rules.json`, `scripts/agent-rules.ts` + test, `scripts/lib/meta-docs-agent-caps.json`; hooks that name the conductor: `scripts/hooks/guard-long-output.mjs`, `guard-long-read.mjs`, `guard-wait-loop.mjs`, `guard-worktree-cd.mjs`, `fable-override.mjs` (+ tests), `scripts/lib/heavy-lock.mjs` (comment); `scripts/brief.ts` + `brief.test.ts`, `scripts/lib/brief-plan.ts` (delete), `scripts/lib/brief-procedure.ts` + test, `scripts/lib/brief-rules.ts`, `scripts/lib/procedure-sections.ts` (takes `resolveSection` from `brief-plan.ts`), `package.json` (`brief` script); docs `docs/meta/procedures/planning.md`, `conducting.md`, `AGENTS.md`, `docs/meta/design-decisions.md` and `docs/meta/procedures/lexicon.md` (one mention each). Runs after C5, since C5's readers stop importing `brief-plan.ts` first.
- **C5 Reports and ledger**: `scripts/run-stats.ts`, `scripts/lib/run-stats.ts` + test, `scripts/lib/run-stats-backfill.ts` + test, `scripts/token-report.mjs`, `scripts/lib/token-report-story.ts` + test, `token-report-retro.ts` + test, `token-report-parse.ts` + test, `token-report-unit-shape.ts` + test, `token-report-misses.ts` + test, `token-report-unit-sizes.ts`, `scripts/lib/session-agents.ts`, `.claude/agents/retro.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`, `scripts/lib/test-doc-reads.json` (regenerated, if generated).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, C2, C3, C5, C4, in that order; files as listed in the work map.

## Open files

None.

## Facts

- The store keeps its statuses and commands (see *Decisions settled*, S3).
- `brief-plan.ts` is imported by `learned-prices.ts`, `run-queue-slots.ts`, `run-queue-state.ts`, `backlog-standing.ts` (C3), `token-report-unit-shape.ts`, `token-report-misses.ts` (C5), `procedure-sections.ts`, `brief-rules.ts`, `brief.ts`, `unit-cap.ts`, `plan-check.ts`. Old plans are still read by `run-stats` and `token-report` through `planPhases` (`run-queue-state.ts`) and `parsePlan`: whatever of those the readers need moves to a read-only old-plan module before `brief-plan.ts` is deleted (see *Decisions settled*, S6).
- C3 may split at a phase boundary only if every file it opens is closed; if it must split, take *prices, settings, retro gate* with all their callers' edits in one phase.

## Decisions settled

All autonomous (*code shape*, or *stated by an owner*: the story's body is the settled design). None is the user's: the story spells out every role, page and agent-file change, so the *process* test does not apply.

- **S1 Refill stories** (stated by the story: *every story starts with a phase owner on the story itself*). The runner no longer writes a refill plan (`writeRefillPlan`, `refillPlanText` go); a refill story's phase 1 starts like any other, and its prompt names the epic's `## Refill` section as the story's work. `pruneRefillSource` stays at take-up. A runner-written handoff was the alternative; it would fail the handoff check, since a refill story has no Definition of Done to map.
- **S2 Report outcomes.** A phase owner's report ends with `DONE`, `HANDOFF` or `PARKED` on its first line, under the conductor's `**Outcome:**` shape. `reportOutcome` still reads `DONE`, `PARTIAL` and `BLOCKED` for old reports. A phase with no report, or a failed launch, is resumed with `--rest` as now.
- **S3 The store.** Statuses and commands stay, so no store version raise: at take-up the runner records `planned` with `phases: ["1"]`, `small: false`, then `run-started`; each `HANDOFF` records `phase-ended` with `finished: N`, `next: N+1`, and `toPhase` (`run-queue-life.ts`) appends a phase name not yet in `phases`. Old `small`, `trimmed`, `carryover`, `plan-trimmed` and parks `by: "planner"` still read; nothing new writes them. Why: the reducer change is additive and old events replay the same.
- **S4 Settings keys.** `owner` (an `AgentSetting`, default `opus` / `high`) replaces `planner`, with `--owner` replacing `--planner`; `phaseCap` (default 6) and `contextThreshold` (default 300000 tokens) are new standing keys. A file with `planner` loads, the key ignored with a log note.
- **S5 Handoff format.** Sections, as `##` headings: `Work map`, `Done items that hold`, `Closed files`, `Clusters left`, `Open files`, `Facts`, `Decisions settled`; `Decisions for the user` only when parked. Done items are named `D1`, `D2`, … by the order of the story's top-level `## Definition of Done` bullets; an item counts as held or left when its id, or an id of its parts (`D1a`), appears under *Done items that hold* or *Clusters left*. Paths are the backticked repo paths under *Closed files* and *Open files*; each must exist, and none may be under both. A file deleted by the story is named under *Facts*, not as closed.
- **S6 Old plans.** What `run-stats` and `token-report` still read of old plans (`planPhases`, `parsePlan` and its types) moves to a read-only module, in C5, before C4 deletes `brief-plan.ts`.
- **S7 Null `size`.** A story with no `size` forecasts as one phase in the plan budget check. Over the ceiling, the check stops with the window message as now; with no planner there is no trim.
- **S8 The context hook** (C2) reads the context as `count-calls.mjs` does (its `transcriptPath`, `readTail`, `contextTokens`), acts only when the session's environment has `PHASE_OWNER_CONTEXT` (set by `conduct.ts` from `contextThreshold`, C3; an empty or unreadable value means 300000), never on a hook input with an `agent_id` (a leaf or specialist), and fires once per session (a marker file under `tmp/cache/`, keyed by `session_id`).
- **S9 The edit-time hook** (C2) answers with PreToolUse `additionalContext` and no permission decision, so it never approves an edit the permission mode would ask about; the block-once fallback is kept for a harness that drops it.
