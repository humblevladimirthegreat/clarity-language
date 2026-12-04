# Workflow terminology and the three documents

**Status:** IN PROGRESS, 2026-12-04: P1 done (every tool reads `scripts/lib/plan-paths.ts`); P2 done (folders moved under `docs/plans/`, the seven open plans split into proposals and plans, `bfc3aeec`..consolidation); P3 done (procedure pages renamed and the editor notes rewritten in the new terms, `92f59d5d`..consolidation); P4 next. Planned at the user's request. **Decided by the user 2026-12-04**, recorded in [decided](#decided): (1) ideas, proposals and plans are separate documents, and one proposal leads to one or more plans; (2) proposals sit in `draft/` while a user decision is open and in `ready/` when none is, with no folder for acceptance (the user accepts a proposal by having it built); (3) the middle role is the **conductor**; (4) the agents and scripts are renamed too, and `token-report` maps the old names when it reads old logs; (5) *item* stays; (6) the run state of open plans is rewritten to the new outcome strings in the same change; (7) every file now in `ready/` and `in-progress/` is split into a proposal and a plan in the same change; (8) four procedure pages are renamed for the new terms (`conducting.md`, `planning.md`, `runs.md`, `queues.md`), carried out in P3. Three blocking decisions are open ([open decisions](#open-decisions)); no later unit needs any.

**Related:** [ideas.md](../../meta/procedures/ideas.md), [planning.md](../../meta/procedures/planning.md), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md), [queues.md](../../meta/procedures/queues.md), [agents-md.md](../../meta/agents-md.md), `AGENTS.md`, `.claude/agents/`, `scripts/brief.ts`, `scripts/phase-exec.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/fold-run-state.ts`, `scripts/token-report.mjs`, `scripts/hooks/`, the lints that name `docs/proposals/` (`scripts/lint-md-balance.mjs`, `scripts/lint-anchors.ts`, `src/lint/prose-style.ts`, `src/lint/hints.ts`).

**Depends on:** none. The queue runner is on `main` (`91243942`).

**Order:** runs when no other plan and no queue is running, because it moves the folders and renames the agents every run uses. A plan readied while this one runs is written in the old one-file shape and is split by hand afterwards, as the S units do.

**Design authority:** *none*. Editor notes, agent files and tooling only; no page under `docs/grammar/` changes, and no form or reading changes.

## Design
<a id="design"></a>

### Three documents
<a id="three-documents"></a>

| | Idea | Proposal | Plan |
|---|---|---|---|
| Holds | problem, sketch, open questions | settled design: problem, goals, non-goals, the design or findings, design authority, the *audited* line, the user's decisions, open user decisions | phases, units, rule digest, gates, commits, the conductor's open decisions |
| Owner | anyone | the user settles its decisions | the agent writes it; the plan checker passes it |
| Changes | freely | only by a user decision, and its Status line as plans land | often: trims, revisions, consolidation at each phase end |
| Folder | `docs/proposals/ideas/` | `docs/proposals/draft/` while a user decision is open, `docs/proposals/ready/` when none is | `docs/plans/ready/`, then `docs/plans/active/` once a phase starts |
| Status keyword | `IDEA` | `DRAFT` / `READY` | `READY` / `IN PROGRESS` |
| Ends | proposed or rejected | deleted when every part of it has landed (the grammar and meta docs then own the result), or cut back to an idea | deleted when its run merges |

`docs/proposals/rejected/` keeps rejected ideas and proposals. `docs/proposals/ideas/optimization/` stays. Run state moves to `docs/plans/run-state/<plan>/`, and queue files to `docs/plans/queues/`. The no-link rule covers `docs/plans/` as it covers `docs/proposals/`: files in both move, so they are named by backtick filename.

- **Idea to proposal.** When the user wants an idea built, the agent writes the proposal: to `ready/` when no user decision is open, otherwise to `draft/`. Its **Open decisions** hold only decisions the user settles (the blocking class); a proposal moves from `draft/` to `ready/` with `git mv` when the last is settled.
- **Proposal to plan.** A plan is written only from a ready proposal, or a part of one. A plan's header lines are **Status:**, **Proposal:** (the proposal's backtick filename and the part this plan builds), **Related:** (optional), **Depends on:** / **Order:**, and **Decisions:** *audited* copied from the proposal when the proposal has it. Its body is the implementation plan as [the plan section](../../meta/procedures/planning.md#the-plan-section) describes it today, then **Open decisions** of the conductor's classes (autonomous and review later).
- **Cites.** A unit's item cites the proposal's design as a backtick file and anchor, `` `name.md#id` ``, never a link. The brief command finds `name.md` under `docs/proposals/ready/` or `draft/` and puts the section the anchor names (to the next heading of the same or a higher level) into the brief, as it does for a same-page link. A cite it cannot resolve gets the warning `cite`.
- **A blocking decision found during a run** goes into the proposal's **Open decisions**, the proposal moves back to `draft/`, and the run stops ([stop and alert](../../meta/procedures/conducting.md#stop-and-alert)). Cites still resolve, because they name the file and not the folder.
- **When a plan lands**, its last phase adds *plan `x.md` landed <date>* to the proposal's Status line and deletes the plan and its run state. When nothing of the proposal is left unplanned, it deletes the proposal too. Consolidation applies to the plan only; a plan has no Background section.
- **A plan with no proposal** is allowed for a tooling-only change with no user decision (design authority *none*). It then holds a short Problem and Goals of its own.
- **Queues.** A queue's **ticket** names a ready proposal and, optionally, the part to plan: `{ "id", "proposal", "part"?, "status" }`. The planner reads the proposal and the part, and writes `docs/plans/ready/<id>.md`. What it cannot fit comes back as a **carryover ticket** for the same proposal, with a `part` naming what is left. A planner that meets a decision the user must settle writes it into the proposal's **Open decisions**, moves the proposal to `draft/`, and stops the queue. The standing request still stands in for the user's word that each ticket is to be built.

### Terms
<a id="terms"></a>

| Now | New |
|-----|-----|
| queue entry, its `brief` | **ticket**, which names a proposal and a `part` |
| remainder | **carryover ticket** |
| ready proposal, the plan section | **plan** |
| wave | the phase's **units**; a phase is its units, run at once, then an optional **tail** |
| review unit, style gate | **tail**, **style tail** |
| orchestrator, phase executor | **conductor** |
| runner | **runner** (the runner session, or the queue script) |
| subagent running a unit | **worker** |
| entry `stage` | ticket `status` |
| full run | **run** |
| audited run | **audited proposal** |
| usage gate, whole-plan gate | **phase budget check**, **plan budget check** |
| target (`target`, `--target`), `phaseCost` | **ceiling** (`ceiling`, `--ceiling`), **phase price** (`phasePrice`); *window* stays as the 7-day meter |
| outcome `SPLIT` / `STOPPED` | `PARTIAL` (resumed with `--rest`) / `BLOCKED` |
| splitting a plan to fit the window | **trim** |
| run reviewer, plan reviewer | **retro**, **plan checker** |
| run checkout | **run worktree** |

*Gate* is no longer used. *Split* stays only for units, *review* only for level reviews and code review, *stop* only for the runner halting, and *brief* only for a unit's brief file.

**Agents and scripts:** `phase-executor` → `conductor`, `proposal-worker` → `worker`, `proposal-planner` → `planner`, `plan-reviewer` → `plan-checker`, `run-reviewer` → `retro`; `run-merger`, `checkpoint-writer` and `style-editor` keep their names. `scripts/phase-exec.ts` → `scripts/conduct.ts`, run as `npm run conduct`.

### Findings

Measured 2026-12-04.

- **Agent names** appear in `.claude/agents/` (8 files), the hooks (`count-calls`, `deny-generic-agent`, `guard-long-output`, `guard-long-read`, `guard-wait-loop`, `guard-worktree-cd`, and tests), `scripts/phase-exec.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/brief.test.ts`, `scripts/token-report.mjs` and `scripts/lib/test-doc-reads.json` (tool-written).
- **No run-state file** uses `SPLIT` or `STOPPED` today. R4 repeats the grep.
- **Brief parser words (P2, S3).** `scripts/lib/brief-plan.ts` finds a phase's units by `Wave:` / *wave*, its tail by `tail:`, and a conductor's own unit by *\*orchestrator\**. A phase bullet written *then the tail A1* gets no tail brief, and a *Last* phase bullet is not parsed (both so before P2). R4 makes it read the new words beside the old ones.
- **Cite collision (P2, S3).** A grammar anchor written in backticks as `` `causation.md#if` `` looks like a proposal cite to the brief command and warns `cite`. S3 rewrote bounded-evaluator's as site links; R4 makes the brief command resolve as a cite only a file it finds with `proposalFile`, or the **Proposal:** line's file, and leave other backtick anchors alone.
- **Relative links survive the move.** `docs/plans/ready/x.md` sits at the same depth as `docs/proposals/ready/x.md`, so a plan's links out to `docs/meta/` and code need no change.

## Implementation plan

Four phases, P1 to P4, run with subagents ([running with subagents](../../meta/procedures/conducting.md#running-with-subagents)). **At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.** The run uses the old names until P4's merge: the conductor is the `phase-executor` agent, workers are `proposal-worker`, and a run is launched with `npm run phase-exec`. From P3 on this file is `docs/plans/active/workflow-terminology.md`, and its run state is under `docs/plans/run-state/workflow-terminology/`. After P4 the runner starts the retro as `retro`.

Workers never edit `AGENTS.md` or files under `.claude/`. A unit that changes one writes the new text into its run-state file, and the conductor applies it after the merge ([one session or several subagents](../../meta/procedures/planning.md#one-session-or-several-subagents)).

### Phases

- **P1, done.** `scripts/lib/plan-paths.ts` names the layout (old values today): folder constants `IDEAS_DIR`, `REJECTED_DIR`, `PROPOSALS_DRAFT_DIR`, `PROPOSALS_READY_DIR`, `PLANS_READY_DIR`, `PLANS_ACTIVE_DIR`, `RUN_STATE_DIR`, `QUEUES_DIR`, the prefixes `PROPOSALS_ROOT`, `PLANS_ROOT`, `NO_LINK_ROOTS`, `EDITOR_NOTE_ROOTS`, and `planFile`, `newPlanFile`, `proposalFile`, `runStateDir`, `queueFile`, `isEditorNote`, `isNoLinkPath`. Every run-queue file, launcher, rewrite tool, the brief command and the lints read it, and `docs/plans/` is already an editor-note and no-link folder. The one exception: `src/lint/hints.ts` and `src/lint/prose-style.ts` name `docs/(meta|proposals|plans)/` in a regex, since nothing in `src/` imports `scripts/` ([decided](#decided), 9); they already cover both layouts. The brief command reads a **Proposal:** line (before the first `##`) and resolves each cite `` `name.md#id` `` (no slash in the name) with `proposalFile` into `## Proposal sections`; a bad anchor, a missing file, or a **Proposal:** line naming a missing file warns `cite`. Its `split` warning now counts only files outside `isEditorNote`.
- **P2, done.** `plan-paths.ts` names the new layout; `docs/plans/ready/`, `active/` and `run-state/` hold the plans and run state, and `docs/proposals/` holds `ideas/`, `rejected/` and the new `ready/` (seven proposals; none in `draft/`). `lint-md-balance` skips `docs/plans/` as it skips `docs/proposals/`. Every plan has a **Proposal:** line and cites its proposal's sections as `` `name.md#id` ``. `grammar-tables-knowing-frames.md` had already landed and been deleted on `main`, so S4 split only `shared-interpretation.md`.
- **P3, done.** The four procedure pages are renamed (`conducting.md`, `planning.md`, `runs.md`, `queues.md`; `ideas.md` kept), and every link to them is fixed, `AGENTS.md` and `.claude/agents/` path only. `ideas.md`, `planning.md`, `conducting.md`, `runs.md`, `queues.md` and the other editor notes speak the new terms and describe the three documents. All old anchors still resolve (renamed headings keep their old ids; `runs.md#usage-gate` sits beside the new `#phase-budget-check`). The pages already describe the state after P4 (agent names, `npm run conduct`, `PARTIAL` / `BLOCKED`); the run itself still uses the old names until P4's merge.
- **P4, the renames (wave: R1, R2, R3, R4).** R1 and R2 draft the agent files and `AGENTS.md` into the run-state folder; R3 renames the launcher and the queue's agent roles; R4 the hooks, the brief command's agent names and `token-report`. No file is on two lists. *After the merge*, in this order, each its own commit: `git mv` each renamed agent file in `.claude/agents/` and copy each draft over its file; apply the `AGENTS.md` edits from R2's run-state file; update `conducting.md`'s quote of the brief's notes heading to R4's; `npm run test-doc-reads -- --write` for the tests the renames touch; `git grep -n -E "SPLIT|STOPPED" -- docs/plans/run-state` and each hit in a phase report's outcome rewritten to `PARTIAL` or `BLOCKED` (none on 2026-12-04). Then the gate. Then the end of the plan: delete this plan and its run-state folder; tell the user the old terms in their memory files.

### Units

**R1 Agent drafts: conductor and workers.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; the procedure pages as P3 left them, and `d2.md`, `d3.md` in the run-state folder.
Write the new text of `phase-executor.md` (as `conductor.md`), `proposal-worker.md` (as `worker.md`), `checkpoint-writer.md` and `style-editor.md` to `docs/plans/run-state/workflow-terminology/agents/<new name>.md`: the frontmatter `name` and the description in the new terms, every restated rule in step with the pages (`d2.md`, `d3.md`), agent names, paths and outcomes as in [terms](#terms). Change nothing else. From P3: `d2.md` lists `conducting.md`'s changed restated rules, old and new, plus one new rule for `conductor.md` (a blocking decision found during a run goes into the proposal, which moves to `draft/`, and the run stops with `BLOCKED`; `runs.md#agent-decisions` says the same, replacing the old skip-and-go-on). `d3.md` holds 23 entries for R1 and R2; among them the phase report's fields, where **Blocking** and **Stop** become one **Blocked:** field and **Gate** becomes **Checks:**, and the recall gate is *the recall check*. The links in the agent files already point at the renamed pages (`6aae0a77`, path only).
**May edit:** `docs/plans/run-state/workflow-terminology/agents/conductor.md`, `docs/plans/run-state/workflow-terminology/agents/worker.md`, `docs/plans/run-state/workflow-terminology/agents/checkpoint-writer.md`, `docs/plans/run-state/workflow-terminology/agents/style-editor.md`.

**R2 Agent drafts: queue agents, and `AGENTS.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [agents-md.md](../../meta/agents-md.md), and `d3.md`.
(1) As R1, for `proposal-planner.md` (as `planner.md`: it reads a proposal and a part, writes the plan, hands back a carryover, and moves a proposal to `draft/` on a user decision), `plan-reviewer.md` (as `plan-checker.md`: it also checks cites with the `cite` warning), `run-reviewer.md` (as `retro.md`) and `run-merger.md`. The queue code already speaks the new terms, and the drafts match it: tickets, `carryover: { id, part }` for the same proposal, `ceiling`, `phasePrice`, the planner's `trim` mode, and the `blocked` result after it writes the user decision into the proposal and `git mv`s it to `draft/`; `plannerPrompt` in `scripts/lib/run-queue-prompts.ts` spells out the result shape. Today `proposal-planner.md` still says remainder, brief, `ideas/` when blocked and *Split*, and `plan-reviewer.md` an entry's brief and the remainder. (2) `AGENTS.md`: the edits, as exact old and new text in `docs/plans/run-state/workflow-terminology/agents-md.md`: the procedure table rows and the sentence on plans, the tooling notes that name the folders, agents or `phase-exec`, and the links to renamed pages, within [agents-md.md](../../meta/agents-md.md)'s rules for what belongs there. From P3: the procedure table's file names and links are already the new ones (`6aae0a77`); the row descriptions are still in the old terms. `d3.md` holds the `AGENTS.md` procedure rows and the resume prompt *Continue the run of `name.md`*.
**May edit:** `docs/plans/run-state/workflow-terminology/agents/planner.md`, `docs/plans/run-state/workflow-terminology/agents/plan-checker.md`, `docs/plans/run-state/workflow-terminology/agents/retro.md`, `docs/plans/run-state/workflow-terminology/agents/run-merger.md`, `docs/plans/run-state/workflow-terminology/agents-md.md`.

**R3 The launcher and the queue's roles.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure.
(1) `git mv scripts/phase-exec.ts scripts/conduct.ts` and its test; the `package.json` script `phase-exec` becomes `conduct`; the launcher starts the `conductor` agent, its messages say `conduct:`, its header comment uses the [terms](#terms). (2) The run-queue files start `planner`, `plan-checker`, `retro` and `run-merger`, and their result roles and file names follow. (3) The report parsers accept only `DONE`, `PARTIAL` and `BLOCKED` (`reportOutcome` reads `SPLIT` as `PARTIAL` and `STOPPED` as `BLOCKED` until then). (4) Before planning, the queue refuses a ticket whose proposal is not in the ready folder (`proposalFile` resolving under `PROPOSALS_READY_DIR`) and stops with a message naming it ([decided](#decided), 11). (5) Tests follow, with a case for (4). The run-queue identifiers already follow the terms (`Ticket`, `nextTicket`, `insertCarryover`, `planBudgetCheck`, `DEFAULT_CEILING`, `worktreePath`, `makeWorktree`, `Deps.worktree`); still old: the role names, the queue file's `reviewer` setting, and `phase-exec`. `queues.md` names the setting `reviewer` as the code does; when the setting is renamed, the page changes with it. `runs.md` already gives the launcher's line as `conduct:`.
**May edit:** `scripts/phase-exec.ts` → `scripts/conduct.ts`, `scripts/phase-exec.test.ts` → `scripts/conduct.test.ts`, `package.json`, `docs/meta/procedures/queues.md`, `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-procs.ts`.

**R4 Hooks, brief names, token report.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
(1) The hooks under `scripts/hooks/` and their tests use the new agent names (`count-calls` counts `worker` and `checkpoint-writer`; `deny-generic-agent` names the new types). (2) `scripts/brief.ts` and its test name `worker` where they name `proposal-worker`, and the brief's `## Orchestrator notes` heading becomes `## Conductor notes` (the conductor then updates `conducting.md`, which quotes it). (3) `scripts/lib/brief-plan.ts` reads the new words beside the old ones ([findings](#findings), *brief parser words*): *units:* as it reads `Wave:`, *tail* in *then the tail X* as it reads `tail:`, and *\*conductor\** as it reads *\*orchestrator\**, and the `Units: A, B, C.` / `Tail: S.` phase bullet that `planning.md#the-plan-section` now describes; and the cite resolver resolves only a file `proposalFile` finds or the **Proposal:** line names (*cite collision*). Tests follow, in `scripts/brief.test.ts`. (4) `scripts/token-report.mjs` maps `phase-executor`, `proposal-worker`, `proposal-planner`, `plan-reviewer` and `run-reviewer` to the new names when it reads a transcript or `full-runs.jsonl`, so a report over old and new runs groups them together.
**May edit:** `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`, `scripts/hooks/deny-generic-agent.mjs`, `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-long-output.test.ts`, `scripts/hooks/guard-long-read.mjs`, `scripts/hooks/guard-long-read.test.ts`, `scripts/hooks/guard-wait-loop.mjs`, `scripts/hooks/guard-wait-loop.test.ts`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/guard-worktree-cd.test.ts`, `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/lib/brief-plan.ts`, `scripts/token-report.mjs`.

### Rule digest (pasted into every brief)

> Workflow terminology and the three documents.
>
> - Editor notes, agent files and tooling only. Never edit a page under `docs/grammar/`. No form or reading changes.
> - Use the new words: queue → ticket (names a proposal and a part) → idea → proposal (`docs/proposals/draft/` or `ready/`) → plan (`docs/plans/ready/`, then `active/`) → phase (its units, then an optional tail) → unit → item. Roles: runner, conductor, worker. A run; an audited proposal; phase and plan budget checks; window, ceiling, phase price; outcomes `DONE`, `PARTIAL`, `BLOCKED`; trim; carryover ticket; retro; plan checker; run worktree. *Gate* is not used. *Split*, *stage*, *review* keep their other meanings; change them only where they name the workflow.
> - Paths come from `scripts/lib/plan-paths.ts`; never write a folder path by hand in code.
> - Never edit `AGENTS.md` or anything under `.claude/`. Write what should change there into your run-state file, as your item says.
> - Never markdown-link to a file under `docs/proposals/` or `docs/plans/`; name it by filename in backticks. A plan cites its proposal as `` `name.md#id` ``.
> - Move or rename a tracked file with `git mv`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - Code units: `npm test -- FILE`, never a bare `tsx --test`; `npm run verify -- --changed` before the report; never the full `verify`. No prettier: match the surrounding formatting by hand. Source files: a 1500-line ceiling that warns; report a file that passes 800.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `scripts/lib/plan-paths.ts`, `AGENTS.md`, `.claude/`, `package.json` (except R3), `scripts/lib/test-doc-reads.json`, `docs/grammar/`, `docs/plans/active/workflow-terminology.md`, and every file another unit of the wave may edit.
>
> *Report* (about 150 words): done: one line | files: count | verify: the line | terms or paths changed, per file | decisions met (each with options and a recommendation) | for the conductor (module changes, `AGENTS.md` or `.claude/` text) | edited beyond the brief | **left:** | **read:** | inefficient:

### Gates
<a id="gates"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its items name (S units: the brief check).
- **P4:** after the merge, one `npm test`, then one full `npm run verify` against the phase's baseline. P4's full `verify`, which must pass against an empty baseline, is the final gate.
- **No style gate, recall gate or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree; the conductor's work before a wave in one commit; each tool's `--write` alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); the conductor's `AGENTS.md` and `.claude/` edits each in their own commit; then the consolidated plan. Expected: P4 about 10. Messages start `workflow-terminology <ID>:` and end `[skip-cd]`.

## Open decisions

**Where a blocked proposal's move to `draft/` lands** (blocking: process; met in P1, T1). The planner makes the `git mv` on the run branch `run/<id>`, and the queue's stop message names that branch, so on `main` the proposal still sits in `ready/` until someone merges or repeats the move. Options: (a) leave it on the run branch, the user moving it when they settle the decision; (b) the queue brings the move onto `main` (a commit there) before it stops. **Recommendation:** (medium) (b), so that the folder on `main` says the proposal waits on the user, as [three documents](#three-documents) intends; (a) is defensible since the user reads the stop message anyway. No later unit needs it: D3 describes the queue as the code stands and names this decision as open.

**Whether the finished `executable-grammar-tables.md` plan is deleted** (blocking: it goes against the user's word of 2026-12-03 to keep it as the pilot's record; met in P2, S1). The plan has no phase left, and a plan is now deleted when its run merges. Options: (a) delete the plan and keep its run-state folder while the ideas cite it; (b) keep the plan. **Recommendation:** (medium) (a): the proposal's Findings now hold what the ideas cite, and the run-state files stay as evidence. Until then it stays in `docs/plans/active/`. No later unit needs it.

**Unreviewed *Decided by agent* entries when a plan lands** (blocking: process; met in P3, D2). Those entries now sit on the plan's Status line, and the plan is deleted when it lands, so entries the user has not yet reviewed leave the tree with it (their commits stay). `conducting.md` does not say what happens to them. Options: (a) leave them there and list them to the user at landing; (b) at landing, move unreviewed entries to the proposal's Status line beside the *landed* clause. **Recommendation:** (medium) (b), so the user's review list survives the plan. No later unit needs it.

### Decided
<a id="decided"></a>

User, 2026-12-04; recorded only, nothing carried out.

1. **Three documents.** Ideas, proposals and plans are separate files; one proposal leads to one or more plans ([three documents](#three-documents)). Not chosen: one file with fixed design and plan sections, which gives a proposal only one plan.
2. **Draft and ready proposals.** A proposal is in `draft/` while a user decision is open and in `ready/` when none is. There is no folder for acceptance: the user accepts a proposal by having it built. Not chosen: an `accepted/` folder.
3. **The conductor.** The middle role's name, since it has no other use in the repo. Not chosen: *lead*, *foreman*.
4. **Agents and scripts renamed**, with `token-report` mapping the old names in old logs.
5. **Item stays**: it no longer collides once *entry* becomes *ticket*.
6. **Old outcome strings** in open plans' run state are rewritten in the same change, not accepted alongside the new ones for good.
7. **Existing files split** into a proposal and a plan in the same change, so the tools handle one shape.
8. **Procedure page names.** `proposals.md` → `conducting.md`, `proposal-plans.md` → `planning.md`, `full-execution.md` → `runs.md`, `run-queue.md` → `queues.md`; `ideas.md` keeps its name. The conductor renames them before P3's wave. Not chosen: keeping the names, which would leave `proposals.md` as the page about running plans.

Conductor, P1, 2026-12-04 (autonomous):

9. **`src/lint` names the folders by hand.** `hints.ts` and `prose-style.ts` match `docs/(meta|proposals|plans)/` in a regex instead of importing `plan-paths.ts`, since nothing in `src/` imports `scripts/` and the regex already covers both layouts. Not chosen: moving the root constants into `src/` for `plan-paths.ts` to re-export.
10. **A missing proposal on the Proposal line warns `cite`**, like a cite to a missing file.
11. **The queue refuses a ticket whose proposal is not ready**, since a ticket names a ready proposal; carried out by R3.

Conductor, P2, 2026-12-04 (autonomous):

12. **Run-written sections stay in the plan.** A section a run writes to (ageben-spec's pilot **Findings**, bounded-evaluator's U3 table, mind-map-view's Contracts) stays in the plan, since a proposal changes only by a user decision. Not chosen: copying them into the proposal.
13. **`lint-md-balance` skips `docs/plans/`**, as it skipped `docs/proposals/`: the move put run-state files with stale relative links under a linted folder.

Conductor, P3, 2026-12-04 (autonomous):

14. **Links fixed with the rename.** The rename commit also fixed the links and path comments to the four pages in files no unit owned (the other plans, `english-helper.md`, `restructure-sittings.md`, code comments, `agent-rulings.tsv` and its writer); `AGENTS.md` and `.claude/agents/` followed after the merge, path only.
15. **Old anchors kept.** `runs.md` keeps `#usage-gate` beside the new `#phase-budget-check`, and `conducting.md` keeps `#audited-runs` under *Audited proposals*, so links in old plans and logs still resolve.
16. **The brief's notes heading follows the terms.** R4 renames `## Orchestrator notes` to `## Conductor notes`; the conductor updates `conducting.md`'s quote of it.

## Background

### Problem

The words for planning and running work grew one page at a time, and several levels now share a word or use near-synonyms. Editors reading the procedures, and agents reading a brief, have to work out from context which level a word means:

- *Proposal*, *ready proposal* and *plan* name one file, and *the plan section* is one part of it. That file mixes a design the user approves with a breakdown of the work that the agent writes and keeps changing (cut down to fit the usage window, revised after review, updated at each phase end). Each change rewrites the file that holds the design, and the Background move at consolidation exists only to work around that.
- A queue entry's *brief* is a stripped-down proposal, and a *remainder* hands part of a design back to the queue as a short text field.
- *Phase* and *wave* are nearly the same. *Runner*, *orchestrator* and *phase executor* are three names for two roles. A queue entry's *stage* collides with grammar *stage pages*. *Audited run* is a decisions mode, not a kind of run.
- *Gate*, *split*, *stop* and *review* each have three to five meanings; *target*, *window*, *budget* and *phaseCost* are four words for one budget; *remainder* and *rest* are near-synonyms at different levels; *run checkout* and *unit worktree* are two nouns for the same git object.

### Goals

- One word per level and no word at two levels, in every procedure page, agent file, prompt, script message and queue key.
- Ideas, proposals and plans as separate documents, with the folders saying which stage each is at.
- A plan's units cite the proposal's design instead of copying it, and the brief command brings the cited sections into the brief.
- Every file now in `ready/` and `in-progress/` in the new shape, and every tool reading the new layout.

### Non-goals

- Any page under `docs/grammar/`, so no style gate, recall gate or checkpoint work.
- Splitting this plan itself: it runs in the old shape and is deleted when it ends.
- The user's memory files outside the repo. The final report lists the old terms they use.
- The run-state folder `checkable-section-rules/`, which has no plan: it moves with the rest and is otherwise left alone.
