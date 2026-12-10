# Phase owners: handoff

**Status:** IN PROGRESS. Phase 5 finished C6a and C6b on 2026-12-10, and every Definition of Done item holds (D1 to D4). The handoff stays in place at the user's request, for the user to land.

**Story:** `phase-owners.md` (lone story). This file is the story's handoff (story part 3): the only thing passed from one phase to the next. Done item ids follow the story's top-level `## Definition of Done` bullets: D1 `npm test` with its tests, D2 `planner.md` and `conductor.md` gone, D3 the procedure pages and `AGENTS.md`, D4 the runner's test and verify gate, the 200k threshold, and cluster sizes in `phase-owner.md`.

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
| D1 | `npm test` passes | every phase | held |
| D2 | `planner.md` and `conductor.md` gone; nothing in `scripts/`, `.claude/`, `docs/meta/` names them as live roles | C4c | held |
| D3a | `queues.md`, `runs.md`, `cloud-runs.md`, `backlog.md` (`size`) describe phase owners and the handoff | C3 | held |
| D3b | `planning.md`, `conducting.md`, `AGENTS.md` (plans, procedures, unit worktrees rows) describe phase owners and the handoff | C4c | held |
| D4a | test: the runner fails a handed-off phase on a failing `npm test`, resumes it once, then stops the story | C6a | held |
| D4b | test: the runner fails a handed-off phase on a new verify error in a closed file (not one a cluster left owns), resumes it once, then stops | C6a | held |
| D4c | test: the context threshold's default is 200k, the same in `contextThreshold` (`run-queue-settings.ts`), `conduct.ts` and `count-calls.mjs` | C6b | held |
| D4d | `phase-owner.md` carries part 1's revised wording: cluster sizes, a cluster over about 100k split at a seam, and handing off rather than starting a cluster that would pass the threshold | C6b | held |
| D4e | *(part 3)* docs: `queues.md` and `runs.md` describe the between-phase `npm test` and verify, and the 200k default | C6b | held |
| P5 | *(part 5)* per-unit briefs go; the tag matching and the brief rules move to the edit-time hook | C2, C4a, C4c | held |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 | held |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 | held |

## Done items that hold

- D1a, D1b, D1c (phase 1); D1d to D1h (phase 2); D1i (phase 3: `run-stats.test.ts`, *reads an old run … beside a phase owner's run*).
- D3a (phase 2).
- P6 (phase 2); P10 (phase 3); P5 (phases 1 and 3).
- D1, D2, D3, D3b (phase 4): the full `npm test` passed (4 shards, 7705 tests), and `npm run verify -- --since origin/main` passed (every job, 128 test files). `lint:meta-docs`, `lint:anchors` and `agent-rules` are clean.
- P5 (phase 4): the `flaky` and `split-code` rules are in `agent-rules.json` for `worker`.
- D4a, D4b (phase 5): `scripts/run-queue.test.ts`, *gives a handed-off phase whose full npm test fails one fix session…*, *stops a story whose full npm test still fails after the gate's one fix*, *fails a handed-off phase on a new verify error in a closed file: one fix, then the story stops*, *passes the gate when a fix clears a closed file's verify error*, *does not fail a phase on new verify errors only in files a cluster left still owns…*; `scripts/lib/phase-gate.test.ts`.
- D4c (phase 5): `scripts/hooks/count-calls.test.ts`, *takes the phase owner's threshold, else 200k, the default of the runner's contextThreshold and of conduct's --context*.
- D4d, D4e (phase 5): `.claude/agents/phase-owner.md` carries part 1's revised wording word for word; `queues.md` (*The gate*, `contextThreshold`, the loop's step 5, *The context hook*, the stops table) and `runs.md` (*After each phase* step 4) describe the gate and the 200k default; `conducting.md` (*Owning a phase*, the handoff's step 6) follows.
- D1 (phase 5): the full `npm run verify` passed (0 new, every job; its test job runs the whole suite) after the last code and docs commit.
- Every Definition of Done item holds: D1 (D1a to D1i), D2, D3 (D3a, D3b), D4 (D4a to D4e).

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

Phase 4:

- C4c: `.claude/agents/phase-owner.md`, `.claude/agents/worker.md`, `.claude/agents/checkpoint-writer.md`, `.claude/agents/style-editor.md`, `.claude/agents/run-merger.md`, `.claude/agents/researcher.md`, `scripts/agent-rules.json`, `scripts/lib/meta-docs-agent-caps.json`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/lexicon.md`, `docs/meta/agents-md.md`, `AGENTS.md`, `scripts/hooks/deny-generic-agent.mjs`, `scripts/lib/run-queue-status.ts`, `scripts/lib/plan-paths.ts`, `scripts/lib/run-line.ts`
- Reopened for one line each (stale wording phase 3 missed): `docs/meta/meta-docs.md` (the brief → the edit-time hook), `scripts/page-readers.ts` (the edit-time hook on `WHOLE_SITE`), `docs/meta/grammar-docs.md` (its regenerated site block), `docs/meta/procedures/cloud-runs.md` (*the leaf cap*), `scripts/hooks/guard-long-read.mjs` (a comment's anchor)

Phase 5:

- C6a, C6b: `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/verify.ts`, `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/meta-docs-content.ts`, `scripts/lib/meta-docs-content.test.ts`, `scripts/agent-rules.json` (and its regenerated blocks in `.claude/agents/worker.md`, `.claude/agents/researcher.md`, `.claude/agents/checkpoint-writer.md`, `.claude/agents/style-editor.md`), `.claude/agents/phase-owner.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/conducting.md`, `scripts/lib/test-doc-reads.json`

## Clusters left

None: every Definition of Done item holds. Phase 5 finished the last two clusters, C6a (the gate between phases) and C6b (the 200k threshold and the docs).

## Open files

None.

## Facts

- **Worker context threshold** (commit `b2f539a23`, made by the user's call between phases 3 and 4, not by an owner): the 40-call cap and its 100k stop line are gone, and so is `agent-rules.json`'s 25-call check (`checkpoint-writer`, `style-editor`). `scripts/hooks/count-calls.mjs` warns a `worker`, `checkpoint-writer`, `style-editor` or `researcher` once when its context passes `PHASE_OWNER_CONTEXT` (else 200k since phase 5); it owns `THRESHOLD_ENV` and `DEFAULT_THRESHOLD`, which `context-threshold.mjs` re-exports. Already done there: `agent-rules.json` rules `context-hook` and `context-hook-report` (blocks regenerated), the stop sections of `worker.md`, `researcher.md` and `checkpoint-writer.md`, the meta-docs allowlist (`300k tokens`), the ledger watch, story part 4. Phase 4's rewrite of `conducting.md` dropped its brief text; nothing names a call cap.
- **Deleted by the story:** `scripts/lib/plan-check.ts` (phase 2), `scripts/lib/brief-plan.ts` (renamed `page-section.ts` after its plan parser moved out), `scripts/lib/token-report-unit-shape.ts`, `scripts/lib/token-report-unit-sizes.ts` (+ tests), `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/lib/brief-procedure.ts` (+ test), `scripts/lib/brief-rules.ts`.
- **The phase-owner report** (what `reportOutcome`, the retro gate and `blocked` read; `phase-owner.md` must state it): first line `DONE`, `HANDOFF` or `PARKED` (bold or backticked is fine); a `- Incidents:` line (`none` when quiet: a missing line makes the retro run); `- Checks:` with the verify result; `- Inefficient:`; and, when `PARKED`, a `## Open decisions` section (else `blocked` builds one decision from a `- Blocked:` field). Old `PARTIAL` reads as `HANDOFF`, `BLOCKED` as `PARKED`.
- **`conduct.ts`** launches `claude --agent phase-owner` in the run worktree, with `--model`, `--effort`, `PHASE_OWNER_CONTEXT` set to the `contextThreshold` setting (default 200000), and `--rest` / `--fix-handoff` (issues in the prompt); `FABLE_OVERRIDE=1` when `fableOverride` is on. Hook inputs from the owner's session carry `agent_type: "phase-owner"`; the hooks' exemption sets now name it.
- **Handoff check:** `handoffIssues(root, handoffText, storyText)` (`scripts/lib/handoff-check.ts`); CLI `npm run -s handoff-check -- HANDOFF STORY`. The runner's `handoffCheck` (`run-queue-phases.ts`) passes a refill story (string `standing` front field) its epic's `### Definition of Done` bullets under `## Refill` as the story's `## Definition of Done` (`withRefillDone`, private). Known gap: the CLI checks a refill story against its own text only.
- **Edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`): `WARNINGS` entries have `id`, `text`, and `applies(path)` and/or `runs(scriptName)`; each is delivered once per context. Ids: `store`, `realize`, `npm-test-file`, `grammar-markdown` (also the `grammar-rows --prose` rule), `forward-links`, `ageben-forms`, `parser-with-grammar`, `browser-entries`, `reading-probe`, `realizer-tables`, `source-size`, `data-files` (data tests and `format-json`), and script-keyed `round-trip`, `sweep` (also `class-row`), `engine-diff`. `runNames` reads `npm run NAME` anywhere in the command text, so a heredoc that quotes one fires it too.
- **Rules for `agent-rules.json`** (from `brief-rules.ts`, for `worker`): `flaky`: "When a check fails and then passes on a rerun with no edit, report it as a possible flake, quoting the failing line, and don't bisect it. When your task is to fix a test that failed once and passes alone, do not loop the suite until it fails: give a reproduction at most 3 runs or 3 minutes, then fix the cause you can show from the code or a small script." `split-code`: "Split code with `npm run deps` and `npm run move-decl`, never by hand (`docs/meta/code-layout.md#splitting-a-file`)."
- **Roles in reports:** every phase line's session has role `phase-owner` (`PHASE_OWNER`, `sessionRole` in `scripts/lib/full-runs-line.ts`), an old conductor's too; ledger probes limit a phase session as `phase-owner:`, and phase-report lines count as its. `RunLine` has `owner_model` and `handoff_fix`.
- **Historical mentions that stay** (they read old lines, plans or events): `old-plans.ts` (`kind: "conductor"`, `PlanUnit.conductor`), `run-stats.ts` / `run-stats-backfill.ts` (`planner` lines, `conductor_usd`, "old runs" figures), `session-agents.ts` (`conductorUsd`), `token-report-story.ts` (`planner` → `planning` step), `token-report-parse.ts` (`AGENT_RENAMES`), `full-runs-line.ts` (old fields), `backlog.ts` / `run-queue-state.ts` / `run-queue-life.ts` (`small`, `carryover`, `PARK_BYS` `planner`), and test fixtures of old events; `optimization-ledger.md` entries that are `kept`, `superseded` or `reverted`.
- **Ledger opportunities** `unit-engine-diff-queue` and `runner-test-folded-plan-fixture` name units and the plan fixture, whose causes are gone; their status is the user's or the backlog's to set (`optimizations.md#ledger-opportunities`), so they were left open. Mention them in the final report.
- **`lint:meta-docs`** and `lint:anchors` are clean after phase 4.
- **move-decl** crashes (TypeScript *Changes overlap*) when the target file already imports from the source; drop that import line first.
- **`test-doc-reads.json`** has many stale entries (`npm run test-doc-reads` lists them); recording them is not part of the story.
- **Deleted in phase 4:** `.claude/agents/planner.md`, `.claude/agents/conductor.md`. `agent-rules.json` lost the rules `brief-names-procedure`, `parser-with-grammar`, `commit-around-write` and `explore-delegation` (each named only the old roles, and each is in `AGENTS.md`).
- **`conducting.md` tasks:** `own-phase`, `run-leaf`, `settle-decision`, `apply-user-decision`, `log-decision`, `audited-epic`, `commit`, `rebase`, `hand-off`, `land-story`, `resume`, `in-session`. Kept ids: `#folder-and-links`, `#phases` (*Owning a phase*), `#quiet-verification`, `#script-bulk-work`, `#running-with-subagents` (*Leaves and specialists*), `#open-decisions`, `#decision-classes`, `#settling-a-decision`, `#audited-runs`, `#stop-and-alert`, `#commits`, `#rebasing-onto-main`, `#fence-automated-rewrites`, `#consolidate` (*The handoff*), `#a-plan-that-lands` (*A story that lands*), `#resuming`; new `#in-session`.
- **`planning.md` tasks:** `write-epic`, `write-story`, `size-story`, `check-ready`. `#what-a-plan-holds` is *How a story is built*, `#phases` is *Sizing a story*, `#the-unit-cap` is *The leaf cap*.
- **Shared reads** (commit after phase 4, the user's): `token-report --session` / `--story` and the retro pack print a *Shared reads* section (`sharedReadLines` in `scripts/lib/token-report-closure.ts`): files a subagent read that its owner or an earlier sibling had read first. Its numbers are a watch for the cluster-size rule; nothing in C6 changes it.
- **The gate** (phase 5, `scripts/lib/phase-gate.ts`): after a `HANDOFF` passes the handoff check, `runPhases` runs `phaseGate`: `tr.deps.npm(cwd, "test")`, then `tr.deps.npm(cwd, "verify", "--since", "main")`. Exports: `NEW_KEYS_MARK` (verify's closing-list line, now imported by `verify.ts`), `TEST_LOG`, `VERIFY_LOG`, `gateRel(name, phase)` (`tmp/state/full-runs/<id>-phase-<N>-gate.txt`), `newVerifyKeys(log)`, `closedFileErrors(log, handoff)` (`{ failing, held }` or null), `testIssue(log, root)`, `verifyIssue(failing)`. `PhaseLaunch.gate` carries the issues; `runPhase` writes them to `gateRel` and passes `conduct --fix-gate` (exclusive with `--fix-handoff`; both record `handoff_fix`). Log line *handoff fails the gate (…)*; stop *phase N's handoff still fails the gate after one fix: …*. Test-world hooks that count the merge's verify skip calls with args.
- **The 200k default:** `DEFAULT_THRESHOLD` (`count-calls.mjs`) and `DEFAULT_CONTEXT_THRESHOLD` (`run-queue-settings.ts`) are both the literal 200000; `DEFAULT_CONTEXT` (`conduct.ts`) is `DEFAULT_CONTEXT_THRESHOLD`. The test world's settings use 200000.
- **The story's Done list was reordered** so the new bullet is last (D4); D1 to D3 keep their meanings.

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

Phase 4:

- **S30 Phase-owner repo rules.** `phase-owner.md`'s generated block holds only the rules `AGENTS.md` lacks (`verify-quiet`, `no-cd-worktree`, `zsh-quote-globs`, `no-git-stash`), not every rule the conductor had. Why: the owner runs with `AGENTS.md` (story part 1), so restating its rules would cost every call; *code shape*.
- **S31 Read-only searches.** `phase-owner.md` lets the owner send a read-only search to `Explore` or `researcher`, beside leaves and specialists. Why: *stated by an owner*, `AGENTS.md`'s *Delegated searches*, which the owner loads; a search splits no cluster.
- **S32 Decided by agent entries** sit on the handoff's **Status:** line, as on a plan's. Why: `landLeftoverPlan` (`run-queue-phases.ts`) reads them there through `decidedByAgent` when a last phase leaves the handoff behind; *code shape*, no format change.
- **S33 Stale backlog links.** Links in `recall-check-in-runs.md`, `tips-from_backlog-store-parks.md` and `tips-from_realizer-gaps-stances-joins.md` to the removed `planning.md` ids now point at `#what-a-plan-holds`, so `lint:anchors` passes. Why: *pages and tools in line*.

Phase 5:

- **S34 One fix per phase.** The gate runs only once the handoff check passes; a phase gets one fix session in all, `--fix-handoff` or `--fix-gate` by what failed, and after it the check and then the gate run again; any issue left stops the story. Why: *stated by an owner*, story part 3 (*as a failed handoff check does: one resume to fix it, then the story stops*); *code shape*.
- **S35 The run's base is `main`.** The gate runs `verify --since main`: the runner rebases the branch onto `main` before each phase, so their merge base is the run's base, and verify compares against the owner's phase-start baseline in the run worktree. A `DONE` phase skips the gate, since the merge runs the full verify. Why: *code shape*.
- **S36 What a verify error counts against.** A new key fails the gate when a file it names (its context, or an `at` place) is a closed path, under a closed folder, or a path relative to a folder below one (`beginner/clause.md`), and no cluster left or open file names that path; a key naming no file fails it too, since it may be any file's; `test` keys are left to `npm test`. Why: story part 3; verify's keys name files, so no fallback to *any new error* was needed; *code shape*.
- **S37 The gate fix's issues travel in a file** (`gateRel`), written by `runPhase`, since `conduct` cannot recompute a full test run the way it recomputes the handoff check. Why: *code shape*.
- **S38 Three literals, one test.** `run-queue-settings.ts` keeps its own 200000 rather than import the hook's `.mjs`, which has no declaration file (TS7016); `count-calls.test.ts` checks the three defaults agree, as D4c asks. Why: *code shape*.
- **S39 The 100k lives in `phase-owner.md` alone.** `conducting.md` refers to *that section's limit* (the meta-docs `history` rule flags a restated token count), and `meta-docs-content.ts` allowlists `100k` for `phase-owner.md`. Two phrases of `phase-owner.md` were tightened (*You never wait for the user*, which *no user is there* already says, and the harness's timeout sentence) to keep it under its 2050-token cap, which an agent definition does not raise. Why: *pages and tools in line*.
