# Phase owners: handoff

**Status:** IN PROGRESS. Phase 3 handed off 2026-12-10 at the context threshold (C5 done; C4 split into C4a briefs, C4b refill, C4d hooks, all done, and C4c agents and docs, left). Phase 4 takes C4c.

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
| D1i | test: old plans and lines still read in `run-stats` | C5 | held |
| D1 | `npm test` passes | every phase | holds after phase 3 |
| D2 | `planner.md` and `conductor.md` gone; nothing in `scripts/`, `.claude/`, `docs/meta/` names them as live roles | C4c | open |
| D3a | `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`) describe phase owners and the handoff | C3 | held |
| D3b | `planning.md`, `conducting.md`, `AGENTS.md` (plans, procedures, unit worktrees rows) describe phase owners and the handoff | C4c | open |
| P5 | *(part 5)* per-unit briefs go; the tag matching and the brief rules move to the edit-time hook | C2, C4a | held (two rules left for `agent-rules.json`, see *Clusters left*) |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 | held |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 | held |

## Done items that hold

- D1a, D1b, D1c (phase 1); D1d to D1h (phase 2); D1i (phase 3: `run-stats.test.ts`, *reads an old run … beside a phase owner's run*).
- D3a (phase 2).
- P6 (phase 2); P10 (phase 3); P5 (phases 1 and 3).
- `npm test` passes after phase 3 for every test file this branch touched (`verify --changed` ran 74 test files with no failure). `verify --changed` still fails `lint:meta-docs` only, on C4c's files (see *Facts*).

## Closed files

Phases 1 and 2 (unchanged since):

- `scripts/lib/handoff-check.ts`, `scripts/lib/handoff-check.test.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`, `.claude/settings.json`
- `scripts/lib/learned-prices.ts`, `scripts/lib/learned-prices.test.ts`, `scripts/lib/calculated-points.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/retro-gate.ts`, `scripts/lib/retro-gate.test.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-life.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-blocked.ts`, `scripts/lib/run-queue-blocked.test.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-standing.test.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-refill.ts`, `scripts/lib/backlog-schemas.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/runner-lock.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/index.html`, `scripts/run-queue.ts`, `scripts/conduct.ts`, `scripts/hooks/deny-run-queue.mjs`, `scripts/lib/old-plans.test.ts`
- `docs/meta/procedures/runs.md`, `docs/meta/procedures/cloud-runs.md`
- the runner's test files: `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/run-queue-park.test.ts`, `scripts/run-queue-phase-budget.test.ts`, `scripts/run-queue-plan-budget.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-queue-events.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/run-queue-leftover.test.ts`, `scripts/lib/run-queue-procs.test.ts`, `scripts/lib/run-queue-rebase.test.ts`, `scripts/lib/run-queue-resume.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/lib/run-queue-stop-slots.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/runner-ui-park.test.ts`

Phase 3:

- C5: `scripts/run-stats.ts`, `scripts/lib/run-stats.ts`, `scripts/lib/run-stats.test.ts`, `scripts/lib/run-stats-backfill.ts`, `scripts/lib/run-stats-backfill.test.ts`, `scripts/token-report.mjs`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-retro.ts`, `scripts/lib/token-report-retro.test.ts`, `scripts/lib/token-report-closure.ts`, `scripts/lib/token-report-closure.test.ts`, `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-session-cost.ts`, `scripts/lib/session-agents.ts`, `scripts/lib/session-agents.test.ts`, `scripts/lib/full-runs-line.ts`, `scripts/lib/full-runs-line.test.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/ledger-probe.test.ts`, `scripts/lib/old-plans.ts`, `scripts/lib/page-section.ts`, `scripts/lib/procedure-sections.ts`, `scripts/conduct.test.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/test-doc-reads.json`, `.claude/agents/retro.md`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`
- C4a: `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`, `scripts/lib/unit-cap.ts`, `scripts/lib/unit-cap.test.ts`, `scripts/page-readers.ts`, `docs/meta/grammar-docs.md`, `docs/meta/meta-docs.md`, `package.json`
- C4b: `docs/backlog/epics/ready/follow-ups.md`, `docs/backlog/epics/ready/optimization.md`, `docs/meta/procedures/standing-epics.md`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue-standing.test.ts`
- C4d: `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-long-output.test.ts`, `scripts/hooks/guard-long-read.mjs`, `scripts/hooks/guard-long-read.test.ts`, `scripts/hooks/guard-wait-loop.mjs`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/guard-worktree-cd.test.ts`, `scripts/hooks/fable-override.mjs`, `scripts/hooks/fable-override.test.ts`, `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`, `scripts/lib/heavy-lock.mjs`


## Clusters left

1. **C4c Agents and docs** (D2, D3b). In this order:
   - `.claude/agents/phase-owner.md` (new; `conduct.ts` already launches `--agent phase-owner`, so a queue run fails until it exists). It runs with AGENTS.md (no `omitClaudeMd`), holds the story's part 1 wording verbatim (*Choosing your work*, *Close each file you open*, *Hand off at a cluster boundary*, *Hand off leaves*), the *Rules that hold throughout*, preflight and parking (part 2), the handoff's sections (part 3: `## Work map`, `## Done items that hold`, `## Closed files`, `## Clusters left`, `## Open files`, `## Facts`, `## Decisions settled`, plus `## Decisions for the user` when parked) and `npm run -s handoff-check -- HANDOFF STORY`, commits by AI, decision classes (`conducting.md#decision-classes`), and the report shape in *Facts*. Give it a `<!-- generated: agent-rules -->` block if `agent-rules.json` names it.
   - Delete `.claude/agents/planner.md` and `.claude/agents/conductor.md` (`git rm`). No Markdown link to either is left anywhere (phase 3 turned the idea files' links into backticked names); `scripts/hooks/guard-wait-loop.mjs` names `phase-owner.md` in a comment.
   - `scripts/agent-rules.json` (load and save, then `npm run format-json`): in every rule's `agents`, `conductor` → `phase-owner`, drop `planner`; drop the rule `brief-names-procedure`; reword `worktree-paths` (*When the brief names a worktree* → your prompt); add two rules for `worker` that left `brief-rules.ts` (texts in *Facts*). Then `npm run agent-rules -- --write` (commit before and after), and check `scripts/agent-rules.ts` + its test and `scripts/lib/meta-docs-agent-caps.json` for `conductor` / `planner`.
   - `.claude/agents/worker.md`, `checkpoint-writer.md`, `style-editor.md`, `run-merger.md`, `optimization-applier.md`, `auditor.md`: conductor, brief, unit and wave wording → phase owner, prompt, leaf (grep each).
   - `docs/meta/procedures/conducting.md` (story part 9: the phase owner's procedure for an interactive session: the same work map, file closure, handoff and parking, the user there to settle decisions). Its `lint:meta-docs` errors: `npm run brief` (lines 20, 234, 240, 257), `TURN_CAP`, `LARGE_MAX_FILES`, `DEFAULT_RESERVED`, `scripts/brief.ts`, `scripts/lib/brief-rules.ts`. Keep the ids other pages cite (`#decision-classes`, `#open-decisions`, `#settling-a-decision`, `#audited-runs`, `#fence-automated-rewrites`, `#folder-and-links`, `#running-with-subagents`, `#running-with-workers`): check each with `npm run page-refs -- docs/meta/procedures/conducting.md --id ID` before dropping it.
   - `docs/meta/procedures/planning.md`: the plan format (units, waves, agent lines, **May edit**, *When a unit splits*, `#the-unit-cap`) goes; a plan is now the handoff. `#the-unit-cap` is cited by `cloud-runs.md:93` and by `scripts/lib/unit-cap.ts`'s header: keep the id on a short *leaf cap* section (`MAX_WORKERS` caps the leaves a phase owner runs at once; `npm run -s unit-cap` prints it), or rename it and fix both.
   - `AGENTS.md`: the *A plan is not an epic* paragraph, the procedures rows for `planning.md`, `conducting.md`, `runs.md`, and the *Unit worktrees* tooling note (a leaf runs in a unit worktree; no brief).
   - `docs/meta/procedures/backlog.md` *Stories* (`#stories`): one sentence that a story's Definition of Done is a top-level `## Definition of Done` section of bullets, which the handoff check reads (the refill specs now tell the synthesizer to write it so).
   - `docs/meta/procedures/queues.md` *The edit-time hook*: one sentence that the hook also carries the path- and script-keyed rules that were in briefs (`WARNINGS`).
   - `docs/meta/design-decisions.md`, `docs/meta/procedures/lexicon.md`: one mention each per the phase 2 map (grep `planner\|conductor\|plan-check\|brief\|unit cap`).
   - D2 sweep last: `grep -rlic "conductor\|planner" scripts .claude docs/meta AGENTS.md`. Mentions that read old lines, old plans or old events are historical and stay (see *Facts*); any live role goes.

## Open files

- `docs/meta/procedures/backlog.md`, `docs/meta/procedures/queues.md`: closed in phase 2, but each owes the one sentence named under C4c; nothing else. The new phase owner agent file, still to create, is C4c's first item.

## Facts

- **Worker context threshold** (commit `b2f539a23`, made by the user's call between phases 3 and 4, not by an owner): the 40-call cap and its 100k stop line are gone, and so is `agent-rules.json`'s 25-call check (`checkpoint-writer`, `style-editor`). `scripts/hooks/count-calls.mjs` warns a `worker`, `checkpoint-writer`, `style-editor` or `researcher` once when its context passes `PHASE_OWNER_CONTEXT` (else 300k); it owns `THRESHOLD_ENV` and `DEFAULT_THRESHOLD`, which `context-threshold.mjs` re-exports. Already done there: `agent-rules.json` rules `context-hook` and `context-hook-report` (blocks regenerated), the stop sections of `worker.md`, `researcher.md` and `checkpoint-writer.md`, the meta-docs allowlist (`300k tokens`), the ledger watch, story part 4. Left for C4c: `conducting.md`'s brief text (*At 40 tool calls the call hook reports your context. Under 100k…*) goes with the rewrite; nothing names a call cap.
- **Deleted by the story:** `scripts/lib/plan-check.ts` (phase 2), `scripts/lib/brief-plan.ts` (renamed `page-section.ts` after its plan parser moved out), `scripts/lib/token-report-unit-shape.ts`, `scripts/lib/token-report-unit-sizes.ts` (+ tests), `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/lib/brief-procedure.ts` (+ test), `scripts/lib/brief-rules.ts`.
- **The phase-owner report** (what `reportOutcome`, the retro gate and `blocked` read; `phase-owner.md` must state it): first line `DONE`, `HANDOFF` or `PARKED` (bold or backticked is fine); a `- Incidents:` line (`none` when quiet: a missing line makes the retro run); `- Checks:` with the verify result; `- Inefficient:`; and, when `PARKED`, a `## Open decisions` section (else `blocked` builds one decision from a `- Blocked:` field). Old `PARTIAL` reads as `HANDOFF`, `BLOCKED` as `PARKED`.
- **`conduct.ts`** launches `claude --agent phase-owner` in the run worktree, with `--model`, `--effort`, `PHASE_OWNER_CONTEXT` set to the `contextThreshold` setting (default 300000), and `--rest` / `--fix-handoff` (issues in the prompt); `FABLE_OVERRIDE=1` when `fableOverride` is on. Hook inputs from the owner's session carry `agent_type: "phase-owner"`; the hooks' exemption sets now name it.
- **Handoff check:** `handoffIssues(root, handoffText, storyText)` (`scripts/lib/handoff-check.ts`); CLI `npm run -s handoff-check -- HANDOFF STORY`. The runner's `handoffCheck` (`run-queue-phases.ts`) passes a refill story (string `standing` front field) its epic's `### Definition of Done` bullets under `## Refill` as the story's `## Definition of Done` (`withRefillDone`, private). Known gap: the CLI checks a refill story against its own text only.
- **Edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`): `WARNINGS` entries have `id`, `text`, and `applies(path)` and/or `runs(scriptName)`; each is delivered once per context. Ids: `store`, `realize`, `npm-test-file`, `grammar-markdown` (also the `grammar-rows --prose` rule), `forward-links`, `ageben-forms`, `parser-with-grammar`, `browser-entries`, `reading-probe`, `realizer-tables`, `source-size`, `data-files` (data tests and `format-json`), and script-keyed `round-trip`, `sweep` (also `class-row`), `engine-diff`. `runNames` reads `npm run NAME` anywhere in the command text, so a heredoc that quotes one fires it too.
- **Rules for `agent-rules.json`** (from `brief-rules.ts`, for `worker`): `flaky`: "When a check fails and then passes on a rerun with no edit, report it as a possible flake, quoting the failing line, and don't bisect it. When your task is to fix a test that failed once and passes alone, do not loop the suite until it fails: give a reproduction at most 3 runs or 3 minutes, then fix the cause you can show from the code or a small script." `split-code`: "Split code with `npm run deps` and `npm run move-decl`, never by hand (`docs/meta/code-layout.md#splitting-a-file`)."
- **Roles in reports:** every phase line's session has role `phase-owner` (`PHASE_OWNER`, `sessionRole` in `scripts/lib/full-runs-line.ts`), an old conductor's too; ledger probes limit a phase session as `phase-owner:`, and phase-report lines count as its. `RunLine` has `owner_model` and `handoff_fix`.
- **Historical mentions that stay** (they read old lines, plans or events): `old-plans.ts` (`kind: "conductor"`, `PlanUnit.conductor`), `run-stats.ts` / `run-stats-backfill.ts` (`planner` lines, `conductor_usd`, "old runs" figures), `session-agents.ts` (`conductorUsd`), `token-report-story.ts` (`planner` → `planning` step), `token-report-parse.ts` (`AGENT_RENAMES`), `full-runs-line.ts` (old fields), `backlog.ts` / `run-queue-state.ts` / `run-queue-life.ts` (`small`, `carryover`, `PARK_BYS` `planner`), and test fixtures of old events; `optimization-ledger.md` entries that are `kept`, `superseded` or `reverted`.
- **Ledger opportunities** `unit-engine-diff-queue` and `runner-test-folded-plan-fixture` name units and the plan fixture, whose causes are gone; their status is the user's or the backlog's to set (`optimizations.md#ledger-opportunities`), so they were left open. Mention them in the final report.
- **`lint:meta-docs`** errors left, all C4c's: `planner.md`, `conductor.md` (deleted by C4c) and `conducting.md` (see C4c). `lint:anchors` is clean.
- **move-decl** crashes (TypeScript *Changes overlap*) when the target file already imports from the source; drop that import line first.
- **`test-doc-reads.json`** has many stale entries (`npm run test-doc-reads` lists them); recording them is not part of the story.

## Decisions settled

All autonomous (*code shape*, or *stated by an owner*: the story's body is the settled design). None is the user's. S1 to S20 are phase 1's and 2's (see the commits before `b1173c90d` and `92d272291`); the ones the remaining work still leans on:

- **S5 Handoff format.** The seven `##` sections above; Done items `D1`, `D2`, … by the order of the story's top-level `## Definition of Done` bullets, held or left by id or part id (`D1a`); closed and open paths must exist and not overlap; a deleted file is named under *Facts*.
- **S9 The edit-time hook** answers with `additionalContext` and no permission decision (`PROCEDURE_AT_EDIT=block` is the fallback), for every session and subagent.
- **S19 Delegation.** Leaves run in this checkout on their own files with no git commands; the owner commits their files.

Phase 3:

- **S21 Unit views retired.** The retro pack's *Unit shape* and `token-report --unit-sizes` go: they sized planned units for the planner and the unit cap (story part 8 removes both) and depended on `brief.ts`. `planAt` and `namesUnit` moved to `old-plans.ts` for `run-stats`.
- **S22 `brief-plan.ts` split.** The plan parser (`parsePlan`, `findPhase`, types) moved to `old-plans.ts`; `resolveSection`, `headings`, `sameLinks` stayed and the file was renamed `page-section.ts` (`procedure-sections.ts`, `token-report-misses.ts` import it).
- **S23 Brief rules.** Path-keyed rules became edit-time hook warnings; `round-trip`, `sweep`, `engine-diff` became warnings keyed on the script a Bash call runs (a new `runs` key); `stub` went with the briefs; `flaky` and `split-code` go to `agent-rules.json` for `worker` (C4c). Why: the story's part 5 moves what briefs carried to the hook, and a phase owner runs with AGENTS.md, which already holds the general rules.
- **S24 One phase role.** Every phase line's session reads as `phase-owner`, an old conductor's too, so old and new runs group alike in Steps, Phases, the probes and the retro pack.
- **S25 Ledger.** New entry OPT-057 (*Phase owners replace the planner, conductors and units*, `user-applied`, no probe, watch: the pack's *File closure*); its **Applied:** cites `5a91efb53` (the story's commit on `main`), since run-branch hashes change at the rebase. Superseded by it: OPT-003, 016, 017, 018, 023, 030, 034, 035, 037, 041, 043, 044, 048, 053, 054, 056 (their fix lived in the planner, briefs, plans or conductor notes). Re-pointed at the phase owner or leaves: OPT-011, 024, 027, 039, 050, 051, 055. `optimizations.md` says how a change that removes a watched role does this.
- **S26 Refill Done lists.** Each `## Refill` section ends with `### Definition of Done`, which `handoffCheck` reads for a `standing` story (the phase 2 handoff's recommended option).
- **S27 Stories' Done section.** A story written by a refill carries a top-level `## Definition of Done` section, since the handoff check reads only that; `backlog.md#stories` gets the sentence (C4c).
- **S28 `conductorUsd`** stays for the backfill of old phase lines; its test moved to `session-agents.test.ts`. `run-stats` adds per-owner-model phase dollars (`owners`) and labels the unit and conductor figures *old runs*.
- **S29 C4 split.** C4 was split by files into C4a (briefs), C4b (refill, a leaf), C4c (agents and docs) and C4d (hooks, a leaf), so the phase could hand off at a boundary when the context hook fired during C4a.
