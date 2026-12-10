# Phase owners: handoff

**Status:** IN PROGRESS. Phase 4 finished C4c on 2026-12-10, and D1 to D3 hold. Between phases 4 and 5 the user added a fourth Done item to the story (D4: cluster sizes, a 200k threshold, and `npm test` and closed-file verify between phases); phase 5 takes C6a, then C6b.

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
| D4a | test: the runner fails a handed-off phase on a failing `npm test`, resumes it once, then stops the story | C6a | left |
| D4b | test: the runner fails a handed-off phase on a new verify error in a closed file (not one a cluster left owns), resumes it once, then stops | C6a | left |
| D4c | test: the context threshold's default is 200k, the same in `contextThreshold` (`run-queue-settings.ts`), `conduct.ts` and `count-calls.mjs` | C6b | left |
| D4d | `phase-owner.md` carries part 1's revised wording: cluster sizes, a cluster over about 100k split at a seam, and handing off rather than starting a cluster that would pass the threshold | C6b | left |
| D4e | *(part 3)* docs: `queues.md` and `runs.md` describe the between-phase `npm test` and verify, and the 200k default | C6b | left |
| P5 | *(part 5)* per-unit briefs go; the tag matching and the brief rules move to the edit-time hook | C2, C4a, C4c | held |
| P6 | *(part 6)* footprints from the map; cloud runs follow the loop; no carryovers | C3 | held |
| P10 | *(part 10)* retro and `token-report` group by phase owner; file-closure measure in the retro pack and a ledger watch; ledger entries re-pointed | C5 | held |

## Done items that hold

- D1a, D1b, D1c (phase 1); D1d to D1h (phase 2); D1i (phase 3: `run-stats.test.ts`, *reads an old run … beside a phase owner's run*).
- D3a (phase 2).
- P6 (phase 2); P10 (phase 3); P5 (phases 1 and 3).
- D1, D2, D3, D3b (phase 4): the full `npm test` passed (4 shards, 7705 tests), and `npm run verify -- --since origin/main` passed (every job, 128 test files). `lint:meta-docs`, `lint:anchors` and `agent-rules` are clean.
- P5 (phase 4): the `flaky` and `split-code` rules are in `agent-rules.json` for `worker`.
- D1 to D3 hold (D1, D1a to D1i, D2, D3, D3a, D3b). D3 is D3a with D3b. D4 is left (see *Clusters left*).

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

## Clusters left

Sizes are tokens (bytes / 4) of the files each cluster reads and edits, read whole; the docs count only the sections named. Phase 5 starts with the user's four additions in the story (parts 1, 3 and 4, and the fourth Done bullet); read them first. Both clusters reopen closed files, which is the user's call, not a closure failure.

1. **C6a Between-phase gate** (D4a, D4b), about 35k. In `scripts/lib/run-queue-phases.ts` (13k; the phase loop around the `handoffCheck` call, about lines 120-140, and the merge verify at about line 597 for the pattern), after a `HANDOFF` passes the handoff check, run the full `npm test` and `npm run verify -- --since` the run's base through `tr.deps.npm` (as the merge does). A failing test, or a new verify error in a file under the handoff's *Closed files* (`sectionPaths` in `scripts/lib/handoff-check.ts`, closed), fails the phase like a failed handoff check: one fresh owner session on the same phase with the failures in its prompt (`--fix-handoff` or a sibling flag: `scripts/conduct.ts`, `scripts/lib/run-queue-prompts.ts`), then the story stops. An error in a file a cluster left still owns does not count. Tests in `scripts/run-queue.test.ts` (16k; find its handoff-check resume test and extend beside it). Decide how verify's output names a file (read `scripts/verify.ts`'s output format, not the whole file); if verify cannot name files, the gate may count any new error and say so under *Facts*.
2. **C6b Threshold 200k and docs** (D4c, D4d, D4e), about 30k. `DEFAULT_CONTEXT_THRESHOLD` (`scripts/lib/run-queue-settings.ts`, and its describe line at about 426, + `scripts/lib/run-queue-settings.test.ts`), `DEFAULT_CONTEXT` in `scripts/conduct.ts` (and its usage comment), `DEFAULT_THRESHOLD` in `scripts/hooks/count-calls.mjs` (+ `scripts/hooks/count-calls.test.ts`; `scripts/hooks/context-threshold.mjs` re-exports it and its comment says 300000); a test that the three agree. `scripts/agent-rules.json` rules `context-hook` and `context-hook-report` (*300k tokens* → *200k tokens*), then `npm run agent-rules -- --write`, and the allowlist span in `scripts/lib/meta-docs-content.ts` (+ its test at about line 57). `.claude/agents/phase-owner.md` (2k): *Choosing your work* and *Hand off at a cluster boundary* take part 1's revised wording. Docs: `docs/meta/procedures/queues.md` (`contextThreshold` at line 78, *The context hook*, the loop step 5 at line 113, *The handoff check*), `docs/meta/procedures/runs.md` (*After each phase*), and `docs/meta/procedures/conducting.md` only if it restates the threshold or the owner's cluster choice.

## Open files

None.

## Facts

- **Worker context threshold** (commit `b2f539a23`, made by the user's call between phases 3 and 4, not by an owner): the 40-call cap and its 100k stop line are gone, and so is `agent-rules.json`'s 25-call check (`checkpoint-writer`, `style-editor`). `scripts/hooks/count-calls.mjs` warns a `worker`, `checkpoint-writer`, `style-editor` or `researcher` once when its context passes `PHASE_OWNER_CONTEXT` (else 300k); it owns `THRESHOLD_ENV` and `DEFAULT_THRESHOLD`, which `context-threshold.mjs` re-exports. Already done there: `agent-rules.json` rules `context-hook` and `context-hook-report` (blocks regenerated), the stop sections of `worker.md`, `researcher.md` and `checkpoint-writer.md`, the meta-docs allowlist (`300k tokens`), the ledger watch, story part 4. Phase 4's rewrite of `conducting.md` dropped its brief text; nothing names a call cap.
- **Deleted by the story:** `scripts/lib/plan-check.ts` (phase 2), `scripts/lib/brief-plan.ts` (renamed `page-section.ts` after its plan parser moved out), `scripts/lib/token-report-unit-shape.ts`, `scripts/lib/token-report-unit-sizes.ts` (+ tests), `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/lib/brief-procedure.ts` (+ test), `scripts/lib/brief-rules.ts`.
- **The phase-owner report** (what `reportOutcome`, the retro gate and `blocked` read; `phase-owner.md` must state it): first line `DONE`, `HANDOFF` or `PARKED` (bold or backticked is fine); a `- Incidents:` line (`none` when quiet: a missing line makes the retro run); `- Checks:` with the verify result; `- Inefficient:`; and, when `PARKED`, a `## Open decisions` section (else `blocked` builds one decision from a `- Blocked:` field). Old `PARTIAL` reads as `HANDOFF`, `BLOCKED` as `PARKED`.
- **`conduct.ts`** launches `claude --agent phase-owner` in the run worktree, with `--model`, `--effort`, `PHASE_OWNER_CONTEXT` set to the `contextThreshold` setting (default 300000), and `--rest` / `--fix-handoff` (issues in the prompt); `FABLE_OVERRIDE=1` when `fableOverride` is on. Hook inputs from the owner's session carry `agent_type: "phase-owner"`; the hooks' exemption sets now name it.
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
