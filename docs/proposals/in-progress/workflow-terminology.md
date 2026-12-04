# Workflow terminology and the three documents

**Status:** IN PROGRESS, 2026-12-04: P1 under way (planned at the user's request). **Decided by the user 2026-12-04**, recorded in [decided](#decided): (1) ideas, proposals and plans are separate documents, and one proposal leads to one or more plans; (2) proposals sit in `draft/` while a user decision is open and in `ready/` when none is, with no folder for acceptance (the user accepts a proposal by having it built); (3) the middle role is the **conductor**; (4) the agents and scripts are renamed too, and `token-report` maps the old names when it reads old logs; (5) *item* stays; (6) the run state of open plans is rewritten to the new outcome strings in the same change; (7) every file now in `ready/` and `in-progress/` is split into a proposal and a plan in the same change; (8) four procedure pages are renamed for the new terms (`conducting.md`, `planning.md`, `runs.md`, `queues.md`), carried out by the conductor before P3's wave. No decision is open.

**Related:** [ideas.md](../../meta/procedures/ideas.md), [proposal-plans.md](../../meta/procedures/proposal-plans.md), [proposals.md](../../meta/procedures/proposals.md), [full-execution.md](../../meta/procedures/full-execution.md), [run-queue.md](../../meta/procedures/run-queue.md), [agents-md.md](../../meta/agents-md.md), `AGENTS.md`, `.claude/agents/`, `scripts/brief.ts`, `scripts/phase-exec.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/fold-run-state.ts`, `scripts/token-report.mjs`, `scripts/hooks/`, the lints that name `docs/proposals/` (`scripts/lint-md-balance.mjs`, `scripts/lint-anchors.ts`, `src/lint/prose-style.ts`, `src/lint/hints.ts`).

**Depends on:** none. The queue runner is on `main` (`91243942`).

**Order:** runs when no other plan and no queue is running, because it moves the folders and renames the agents every run uses. A plan readied while this one runs is written in the old one-file shape and is split by hand afterwards, as the S units do.

**Design authority:** *none*. Editor notes, agent files and tooling only; no page under `docs/grammar/` changes, and no form or reading changes.

## Problem

The words for planning and running work grew one page at a time, and several levels now share a word or use near-synonyms. Editors reading the procedures, and agents reading a brief, have to work out from context which level a word means:

- *Proposal*, *ready proposal* and *plan* name one file, and *the plan section* is one part of it. That file mixes a design the user approves with a breakdown of the work that the agent writes and keeps changing (cut down to fit the usage window, revised after review, updated at each phase end). Each change rewrites the file that holds the design, and the Background move at consolidation exists only to work around that.
- A queue entry's *brief* is a stripped-down proposal, and a *remainder* hands part of a design back to the queue as a short text field.
- *Phase* and *wave* are nearly the same. *Runner*, *orchestrator* and *phase executor* are three names for two roles. A queue entry's *stage* collides with grammar *stage pages*. *Audited run* is a decisions mode, not a kind of run.
- *Gate*, *split*, *stop* and *review* each have three to five meanings; *target*, *window*, *budget* and *phaseCost* are four words for one budget; *remainder* and *rest* are near-synonyms at different levels; *run checkout* and *unit worktree* are two nouns for the same git object.

## Goals

- One word per level and no word at two levels, in every procedure page, agent file, prompt, script message and queue key.
- Ideas, proposals and plans as separate documents, with the folders saying which stage each is at.
- A plan's units cite the proposal's design instead of copying it, and the brief command brings the cited sections into the brief.
- Every file now in `ready/` and `in-progress/` in the new shape, and every tool reading the new layout.

## Non-goals

- Any page under `docs/grammar/`, so no style gate, recall gate or checkpoint work.
- Splitting this plan itself: it runs in the old shape and is deleted when it ends.
- The user's memory files outside the repo. The final report lists the old terms they use.
- The run-state folder `checkable-section-rules/`, which has no plan: it moves with the rest and is otherwise left alone.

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
- **Proposal to plan.** A plan is written only from a ready proposal, or a part of one. A plan's header lines are **Status:**, **Proposal:** (the proposal's backtick filename and the part this plan builds), **Related:** (optional), **Depends on:** / **Order:**, and **Decisions:** *audited* copied from the proposal when the proposal has it. Its body is the implementation plan as [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section) describes it today, then **Open decisions** of the conductor's classes (autonomous and review later).
- **Cites.** A unit's item cites the proposal's design as a backtick file and anchor, `` `name.md#id` ``, never a link. The brief command finds `name.md` under `docs/proposals/ready/` or `draft/` and puts the section the anchor names (to the next heading of the same or a higher level) into the brief, as it does for a same-page link. A cite it cannot resolve gets the warning `cite`.
- **A blocking decision found during a run** goes into the proposal's **Open decisions**, the proposal moves back to `draft/`, and the run stops ([stop and alert](../../meta/procedures/proposals.md#stop-and-alert)). Cites still resolve, because they name the file and not the folder.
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

- **Path users.** Code that names `docs/proposals/` or its folders: `scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`, `run-queue-prompts.ts`, `run-queue-procs.ts`, `scripts/phase-exec.ts`, `scripts/fold-run-state.ts`, `scripts/lib/verify-reuse.ts`, `scripts/engine-diff.ts`, `scripts/retie-docs.ts`, `scripts/lib/link-rewrite.ts`, `scripts/lib/retarget-id.ts`, `scripts/token-report.mjs`, `scripts/brief.ts`, `scripts/lint-anchors.ts`, `scripts/lint-md-balance.mjs`, `src/lint/prose-style.ts`, `src/lint/hints.ts`, and their tests. Other `src/` hits cite ideas, which do not move.
- **Agent names** appear in `.claude/agents/` (8 files), the hooks (`count-calls`, `deny-generic-agent`, `guard-long-output`, `guard-long-read`, `guard-wait-loop`, `guard-worktree-cd`, and tests), `scripts/phase-exec.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/brief.test.ts`, `scripts/token-report.mjs` and `scripts/lib/test-doc-reads.json` (tool-written).
- **Old terms in editor notes** outside the five procedure pages: `grammar-tables.md`, `design-decisions.md`, `lexicon-review.md`, `realizer.md`, `procedures/lexicon.md`, `grammar-docs.md`, `doc-style.md`, `procedures/retie.md`, `syntax-test-results.md`, `syntax-test-corpus.md`, `agents-md.md`, and `TODO.md`. Repeat the grep at the unit; *split*, *stage* and *review* have many grammar meanings that stay.
- **The files to split**, by size: `in-progress/executable-grammar-tables.md` 396 lines, `in-progress/units.md` 41, `ready/ageben-spec.md` 340, `mind-map-view.md` 335, `shared-interpretation.md` 261, `grammar-tables-knowing-frames.md` 227, `bounded-evaluator.md` 225, `who-knows-what.md` 175. Three carry open decisions (`ageben-spec.md` 2, `shared-interpretation.md` 1, `grammar-tables-knowing-frames.md` 1).
- **No run-state file** uses `SPLIT` or `STOPPED` today. R4 repeats the grep.
- **Relative links survive the move.** `docs/plans/ready/x.md` sits at the same depth as `docs/proposals/ready/x.md`, so a plan's links out to `docs/meta/` and code need no change.

## Implementation plan

Four phases, P1 to P4, run with subagents ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents)). **At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/proposals.md#consolidate) before the session ends.** The run uses the old names until P4's merge: the conductor is the `phase-executor` agent, workers are `proposal-worker`, and a run is launched with `npm run phase-exec`. From P3 on this file is `docs/plans/active/workflow-terminology.md`, and its run state is under `docs/plans/run-state/workflow-terminology/`. After P4 the runner starts the retro as `retro`.

Workers never edit `AGENTS.md` or files under `.claude/`. A unit that changes one writes the new text into its run-state file, and the conductor applies it after the merge ([one session or several subagents](../../meta/procedures/proposal-plans.md#one-session-or-several-subagents)).

### Phases

- **P1, the tools (wave: T1, T2, T3, T4).** *Before the wave*, in one commit, the conductor writes `scripts/lib/plan-paths.ts`: the one module that names the layout, with the **current** values (plans in `docs/proposals/ready/` and `in-progress/`, run state in `docs/proposals/run-state/`, queues in `docs/proposals/queues/`, proposals in `docs/proposals/draft/` and `ready/`, ideas, rejected) and helpers `planFile(root, name)`, `proposalFile(root, name)`, `runStateDir(root, name)`, `queueFile(root, name)`, and `isEditorNote(rel)` (true under `docs/meta/`, `docs/proposals/` and `docs/plans/`). The units then route every path through it. T1 owns the run-queue files, T2 the launchers and rewrite tools, T3 the brief command, T4 the lints: no file is on two lists, and none needs another's output, since each reads only the module. Cut here because P2 flips the module's values, which only works once everything reads it.
- **P2, the move and the split (wave: S1, S2, S3, S4).** *Before the wave*, in one commit: the module's values flipped to the new layout ([three documents](#three-documents)); `git mv docs/proposals/ready docs/plans/ready`, `git mv docs/proposals/in-progress docs/plans/active`, `git mv docs/proposals/run-state docs/plans/run-state`; the Status keyword of the moved `in-progress` files left as it is. Then `npm test` and the build must pass before the wave starts; a failure there is fixed in the module or the test that names a path, in the same commit. The S units each split two files; they write only their own files under `docs/proposals/` and `docs/plans/`. Cut here because the procedure pages describe the layout the move made.
- **P3, the editor notes (wave: D1, D2, D3, D4).** *Before the wave*, in one commit, the conductor renames four procedure pages with `git mv` ([decision 8](#decided)): `proposals.md` → `conducting.md`, `proposal-plans.md` → `planning.md`, `full-execution.md` → `runs.md`, `run-queue.md` → `queues.md`; `ideas.md` keeps its name. The D units fix the links inside their own pages; this plan's links to the old names are fixed at consolidation. One page or group of pages per unit, so no file is on two lists. *After the merge* the conductor fixes the links into renamed pages that sit in `AGENTS.md` and `.claude/agents/` (`npm run page-refs -- PAGE`), path only, in one commit. Cut here because the agent files restate these pages and are drafted from them.
- **P4, the renames (wave: R1, R2, R3, R4).** R1 and R2 draft the agent files and `AGENTS.md` into the run-state folder; R3 renames the launcher and the queue's agent roles; R4 the hooks, the brief command's agent names and `token-report`. No file is on two lists. *After the merge*, in this order, each its own commit: `git mv` each renamed agent file in `.claude/agents/` and copy each draft over its file; apply the `AGENTS.md` edits from R2's run-state file; `npm run test-doc-reads -- --write` for the tests the renames touch; `git grep -n -E "SPLIT|STOPPED" -- docs/plans/run-state` and each hit in a phase report's outcome rewritten to `PARTIAL` or `BLOCKED` (none on 2026-12-04). Then the gate. Then the end of the plan: delete this plan and its run-state folder; tell the user the old terms in their memory files.

### Units

**T1 Run-queue files: layout, tickets, outcomes.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [run-queue.md](../../meta/procedures/run-queue.md) for what the queue does today, and this plan's [design](#design).
(1) Every path in the four run-queue files and its test comes from `scripts/lib/plan-paths.ts`, including `buildReads` and the Markdown test in `run-queue-state.ts` (use `isEditorNote`). (2) The queue file's shape becomes the ticket of [three documents](#three-documents): `entries` → `tickets`, each `{ id, proposal, part?, status }`; `settings.target` → `ceiling`, `phaseCost` → `phasePrice`; the planner's result `remainder` → `carryover` (`{ id, part }`, same proposal); `--target` → `--ceiling`. Types and identifiers follow (`QueueEntry` → `Ticket`, and so on). No queue file exists yet, so nothing is migrated. (3) The planner prompt names the proposal file and the part, and tells the planner to write a user decision into the proposal and `git mv` it to `draft/`, then report `blocked`. (4) The report parser accepts `PARTIAL` and `BLOCKED` as well as `SPLIT` and `STOPPED`; R3 drops the old pair. Log and stop messages use the [terms](#terms), except agent role names, which R3 changes. (5) Tests cover the ticket shape, `--ceiling`, a carryover ticket, and both outcome spellings.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-procs.ts`.

**T2 Launchers and rewrite tools: layout.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
(1) Every path to a plan, a proposal, an idea, run state or a queue in these files comes from `scripts/lib/plan-paths.ts`: `phase-exec.ts` (its plan lookup and its *no proposal* message), `fold-run-state.ts`, `verify-reuse.ts` (`REUSABLE_ROOTS` gains `docs/plans/`), `engine-diff.ts`, `retie-docs.ts` (it rewrites `docs/plans/` as it does `docs/proposals/`, and still skips `rejected/`), `link-rewrite.ts` and `retarget-id.ts` (plans are editor notes, like proposals), and `token-report.mjs` (a read under `docs/plans/` counts as *plan read*, a read under `docs/proposals/` as *proposal read*). (2) Each test that builds such a path builds it from the module.
**May edit:** `scripts/phase-exec.ts`, `scripts/phase-exec.test.ts`, `scripts/fold-run-state.ts`, `scripts/fold-run-state.test.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/verify-reuse.test.ts`, `scripts/engine-diff.ts`, `scripts/retie-docs.ts`, `scripts/lib/link-rewrite.ts`, `scripts/lib/retarget-id.ts`, `scripts/lib/retarget-id.test.ts`, `scripts/token-report.mjs`.

**T3 The brief command: proposal cites.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 2, for what a brief holds.
(1) Paths from `scripts/lib/plan-paths.ts`; `outsideProposals` becomes "outside the editor notes" (`isEditorNote`). (2) The plan's **Proposal:** header line is read. A unit paragraph's cites `` `name.md#id` `` are resolved with `proposalFile`, and each cited section (to the next heading of the same or a higher level) goes into the brief under `## Proposal sections`, after the same-page sections, as [three documents](#three-documents) says. An unresolved cite gets the warning `cite` on the summary line. (3) The header comment names the new section and warning. (4) Tests with a fixture plan and proposal: a cite brings its section, a bad anchor and a missing file both warn `cite`, and a plan with no **Proposal:** line briefs as before.
**May edit:** `scripts/brief.ts`, `scripts/brief.test.ts`.

**T4 Lints: the plans folder.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
(1) `lint-md-balance.mjs`: the no-link rule also refuses a link whose target is under `docs/plans/`, its message names both folders, and the em-dash rule skips `docs/plans/` as it skips `docs/proposals/`. (2) `lint-anchors.ts` skips `docs/plans/` as it skips `proposals`. (3) `src/lint/prose-style.ts`: the *editor-path* rule also catches `docs/plans/`. (4) `src/lint/hints.ts` reads `docs/plans/` anchors as it reads `docs/proposals/`. (5) `hints.test.ts` gains a `docs/plans/` case (the other three rules have no test file); `scripts/lib/doc-reads.test.ts` builds its proposal path from the module.
**May edit:** `scripts/lint-md-balance.mjs`, `scripts/lint-anchors.ts`, `src/lint/prose-style.ts`, `src/lint/hints.ts`, `src/lint/hints.test.ts`, `scripts/lib/doc-reads.test.ts`.

**S1 Split: `executable-grammar-tables.md` and `units.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [three documents](#three-documents).
For each of `docs/plans/active/executable-grammar-tables.md` and `docs/plans/active/units.md`: (1) Write the proposal, `docs/proposals/ready/<name>.md`, or `draft/` when a user decision is open: Status `READY` or `DRAFT` with the user decisions and their dates and the phases already landed as *landed* clauses; Related; Depends on / Order when they concern the design; Design authority; Decisions *audited* when present; then Problem, Goals, Non-goals (from the Background section when the plan was consolidated), the design or findings, the decided list, and the open decisions of the blocking class. (2) Cut the plan down to what [three documents](#three-documents) says a plan holds: its Status line (`IN PROGRESS`, the phases done, *Decided by agent* entries), a **Proposal:** line, its implementation plan, and the open decisions of the conductor's classes. Design text a unit copies is replaced by a cite to the proposal section that now holds it. (3) `npm run -s brief -- PLAN --phase ID --write <scratch>` for the plan's next phase: no `cite` warning, and each brief still carries what its unit needs. A plan with no phase left to run gets the check on its last-listed phase.
**May edit:** `docs/plans/active/executable-grammar-tables.md`, `docs/plans/active/units.md`, `docs/proposals/ready/executable-grammar-tables.md`, `docs/proposals/ready/units.md`, `docs/proposals/draft/executable-grammar-tables.md`, `docs/proposals/draft/units.md`.

**S2 Split: `ageben-spec.md` and `who-knows-what.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [three documents](#three-documents).
As S1, for `docs/plans/ready/ageben-spec.md` (2 open decisions: sort each into the proposal or the plan by its class) and `docs/plans/ready/who-knows-what.md`.
**May edit:** `docs/plans/ready/ageben-spec.md`, `docs/plans/ready/who-knows-what.md`, `docs/proposals/ready/ageben-spec.md`, `docs/proposals/ready/who-knows-what.md`, `docs/proposals/draft/ageben-spec.md`, `docs/proposals/draft/who-knows-what.md`.

**S3 Split: `mind-map-view.md` and `bounded-evaluator.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [three documents](#three-documents).
As S1, for `docs/plans/ready/mind-map-view.md` and `docs/plans/ready/bounded-evaluator.md`.
**May edit:** `docs/plans/ready/mind-map-view.md`, `docs/plans/ready/bounded-evaluator.md`, `docs/proposals/ready/mind-map-view.md`, `docs/proposals/ready/bounded-evaluator.md`, `docs/proposals/draft/mind-map-view.md`, `docs/proposals/draft/bounded-evaluator.md`.

**S4 Split: `shared-interpretation.md` and `grammar-tables-knowing-frames.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [three documents](#three-documents).
As S1, for `docs/plans/ready/shared-interpretation.md` (1 open decision) and `docs/plans/ready/grammar-tables-knowing-frames.md` (decision 5 is the conductor's, so it stays in the plan; its decided list goes to the proposal). The knowing-frames plan copies design text into its family items: cite it instead.
**May edit:** `docs/plans/ready/shared-interpretation.md`, `docs/plans/ready/grammar-tables-knowing-frames.md`, `docs/proposals/ready/shared-interpretation.md`, `docs/proposals/ready/grammar-tables-knowing-frames.md`, `docs/proposals/draft/shared-interpretation.md`, `docs/proposals/draft/grammar-tables-knowing-frames.md`.

**D1 Ideas and planning pages.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [design](#design).
(1) `ideas.md`: its folder table becomes the layout of [three documents](#three-documents); *becomes a plan* becomes *becomes a proposal*; the cut-down rule names the proposal. (2) `planning.md` (was `proposal-plans.md`): what a proposal holds and when it is draft or ready; what a plan holds, its header lines and the **Proposal:** line; cites and the `cite` warning; a plan with no proposal; *ready to implement* split into the proposal's rule (no open user decision) and the plan's (the plan section complete); the queue's standing request; and every term of [terms](#terms). The token arithmetic of *where the tokens go* keeps its numbers.
**May edit:** `docs/meta/procedures/ideas.md`, `docs/meta/procedures/planning.md`.

**D2 The conducting page.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [design](#design).
`conducting.md` (was `proposals.md`): the folder table and the no-link rule for both folders; *orchestrator* → *conductor* throughout, *wave* → the phase's units, *style gate* → *style tail*, *audited run* → *audited proposal*, *usage gate* → *phase budget check*, outcomes `PARTIAL` and `BLOCKED`; a blocking decision found during a run goes into the proposal, which moves to `draft/`; consolidation applies to the plan only (the Background move goes), and a landed plan adds its clause to the proposal's Status line and deletes the proposal when nothing is left; resuming reads the plan; agent names as in [terms](#terms). The rules the agent files restate keep their meaning; list in the run-state file `d2.md` each restated rule whose wording changed, for R1.
**May edit:** `docs/meta/procedures/conducting.md`, `docs/plans/run-state/workflow-terminology/d2.md`.

**D3 The run and queue pages.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; this plan's [design](#design).
`runs.md` (was `full-execution.md`) and `queues.md` (was `run-queue.md`): runner, conductor, worker; *run*; phase and plan budget checks; ceiling, phase price, `--ceiling`; `PARTIAL` and `BLOCKED`; trim; tickets with `proposal` and `part`, carryover tickets, ticket `status`, the planner's draft move; retro, plan checker, run worktree; `npm run conduct`; the new paths. The queue file example follows T1's shape (read `scripts/lib/run-queue-state.ts` for it). List in `d3.md` each restated rule whose wording changed, for R1 and R2.
**May edit:** `docs/meta/procedures/runs.md`, `docs/meta/procedures/queues.md`, `docs/plans/run-state/workflow-terminology/d3.md`.

**D4 The other editor notes.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
In the editor notes the [findings](#findings) name, and in `TODO.md`: each old term of [terms](#terms) and each path to a moved folder, where it names the workflow, becomes the new one (`git grep -n` each term; *split*, *stage*, *review* and *gate* mostly mean something else there and stay). `doc-style.md`'s rows for the *editor-path* rule and the unchecked folders name `docs/plans/` too, as T4 made the lints do. Links to renamed procedure pages are fixed. First repeat the grep over all of `docs/meta/` outside the five procedure pages; a hit in a file not on the list is reported for the conductor, not edited. Report the count per file.
**May edit:** `docs/meta/design-decisions.md`, `docs/meta/grammar-tables.md`, `docs/meta/lexicon-review.md`, `docs/meta/realizer.md`, `docs/meta/procedures/lexicon.md`, `docs/meta/procedures/retie.md`, `docs/meta/doc-style.md`, `docs/meta/grammar-docs.md`, `docs/meta/syntax-test-corpus.md`, `docs/meta/syntax-test-results.md`, `docs/meta/agents-md.md`, `TODO.md`.

**R1 Agent drafts: conductor and workers.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; the procedure pages as P3 left them, and `d2.md`, `d3.md` in the run-state folder.
Write the new text of `phase-executor.md` (as `conductor.md`), `proposal-worker.md` (as `worker.md`), `checkpoint-writer.md` and `style-editor.md` to `docs/plans/run-state/workflow-terminology/agents/<new name>.md`: the frontmatter `name` and the description in the new terms, every restated rule in step with the pages (`d2.md`, `d3.md`), agent names, paths and outcomes as in [terms](#terms). Change nothing else.
**May edit:** `docs/plans/run-state/workflow-terminology/agents/conductor.md`, `docs/plans/run-state/workflow-terminology/agents/worker.md`, `docs/plans/run-state/workflow-terminology/agents/checkpoint-writer.md`, `docs/plans/run-state/workflow-terminology/agents/style-editor.md`.

**R2 Agent drafts: queue agents, and `AGENTS.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [agents-md.md](../../meta/agents-md.md), and `d3.md`.
(1) As R1, for `proposal-planner.md` (as `planner.md`: it reads a proposal and a part, writes the plan, hands back a carryover, and moves a proposal to `draft/` on a user decision), `plan-reviewer.md` (as `plan-checker.md`: it also checks cites with the `cite` warning), `run-reviewer.md` (as `retro.md`) and `run-merger.md`. (2) `AGENTS.md`: the edits, as exact old and new text in `docs/plans/run-state/workflow-terminology/agents-md.md`: the procedure table rows and the sentence on plans, the tooling notes that name the folders, agents or `phase-exec`, and the links to renamed pages, within [agents-md.md](../../meta/agents-md.md)'s rules for what belongs there.
**May edit:** `docs/plans/run-state/workflow-terminology/agents/planner.md`, `docs/plans/run-state/workflow-terminology/agents/plan-checker.md`, `docs/plans/run-state/workflow-terminology/agents/retro.md`, `docs/plans/run-state/workflow-terminology/agents/run-merger.md`, `docs/plans/run-state/workflow-terminology/agents-md.md`.

**R3 The launcher and the queue's roles.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure.
(1) `git mv scripts/phase-exec.ts scripts/conduct.ts` and its test; the `package.json` script `phase-exec` becomes `conduct`; the launcher starts the `conductor` agent, its messages say `conduct:`, its header comment uses the [terms](#terms). (2) The run-queue files start `planner`, `plan-checker`, `retro` and `run-merger`, and their result roles and file names follow. (3) The report parsers accept only `DONE`, `PARTIAL` and `BLOCKED`. (4) Tests follow.
**May edit:** `scripts/phase-exec.ts` → `scripts/conduct.ts`, `scripts/phase-exec.test.ts` → `scripts/conduct.test.ts`, `package.json`, `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-procs.ts`.

**R4 Hooks, brief names, token report.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
(1) The hooks under `scripts/hooks/` and their tests use the new agent names (`count-calls` counts `worker` and `checkpoint-writer`; `deny-generic-agent` names the new types). (2) `scripts/brief.ts` and its test name `worker` where they name `proposal-worker`. (3) `scripts/token-report.mjs` maps `phase-executor`, `proposal-worker`, `proposal-planner`, `plan-reviewer` and `run-reviewer` to the new names when it reads a transcript or `full-runs.jsonl`, so a report over old and new runs groups them together.
**May edit:** `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`, `scripts/hooks/deny-generic-agent.mjs`, `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-long-output.test.ts`, `scripts/hooks/guard-long-read.mjs`, `scripts/hooks/guard-long-read.test.ts`, `scripts/hooks/guard-wait-loop.mjs`, `scripts/hooks/guard-wait-loop.test.ts`, `scripts/hooks/guard-worktree-cd.mjs`, `scripts/hooks/guard-worktree-cd.test.ts`, `scripts/brief.ts`, `scripts/brief.test.ts`, `scripts/token-report.mjs`.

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
- **P1, P2, P4:** after the merge, one `npm test`, then one full `npm run verify` against the phase's baseline. P2 also runs `npm run -s brief -- docs/plans/active/workflow-terminology.md --phase P3 --write <scratch>` and reads the summary lines only. P4's full `verify`, which must pass against an empty baseline, is the final gate.
- **P3:** Markdown only, so `npm run verify -- --since <the phase's first commit>~1`.
- **No style gate, recall gate or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree; the conductor's work before a wave in one commit; each tool's `--write` alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); the conductor's `AGENTS.md` and `.claude/` edits each in their own commit; then the consolidated plan. Expected: P1 about 6, P2 about 6, P3 about 7, P4 about 9. Messages start `workflow-terminology <ID>:` and end `[skip-cd]`.

## Open decisions

None.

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
