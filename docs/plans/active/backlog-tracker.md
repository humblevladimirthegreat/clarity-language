# Backlog tracker: epics and stories in the one queue the runner picks from

**Status:** IN PROGRESS. P1 done 2026-12-05 (A1 to A4: `scripts/lib/backlog.ts`, the new names in `plan-paths.ts`, and `planning.md`, `ideas.md`, `optimizations.md`, `backlog.md`, `queues.md`, `conducting.md` and `runs.md` in the end state's terms; the `AGENTS.md` draft in the run-state folder). P2 done 2026-12-05 (B1 to B3: `plan-paths.ts` and every importer on the new names, `brief.ts` reading **Epic:** or **Story:**; the folder names in lints, comments and editor notes; `scripts/backlog-migrate.ts` moved `docs/proposals/` to `docs/backlog/` (10 epics, 54 ideas, 12 rejected, 146 links shifted) and relabelled 6 plans; no queue file was left, by the user's decision of 2026-12-05 to delete `grammar-tables.json` on this branch). Planned at the user's request. Revised the same day for the proposal's one queue: its top level holds epics, which nest their stories, and lone stories, and a missing priority means not ready yet.

**Epic:** `backlog-tracker.md` (all of it).

**Related:** [planning.md](../../meta/procedures/planning.md), [ideas.md](../../meta/procedures/ideas.md), [queues.md](../../meta/procedures/queues.md), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md), [optimizations.md](../../meta/procedures/optimizations.md), [agents-md.md](../../meta/agents-md.md), `AGENTS.md`, `.claude/agents/`, `scripts/lib/plan-paths.ts` and its 21 importers, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/brief.ts`, `scripts/lib/brief-plan.ts`, `scripts/hooks/deny-run-queue.mjs`, `scripts/lint-md-balance.mjs`, `src/lint/hints.ts`, `src/lint/prose-style.ts`.

**Depends on:** none.

**Order:** runs when no other plan and no queue is running: P2 moves the folders every run reads, and the runner cannot run between P2 and P3. The backlog starts with no story and no `queue.json`.

**Design authority:** *none*, as the proposal's.

## Findings
<a id="findings"></a>

Measured 2026-12-05.

- **Term counts** (workflow sense and other senses together): `queues.md` 33, `conducting.md` 30, `planning.md` 28, `runs.md` 14, `ideas.md` 14, `AGENTS.md` 7, `grammar-docs.md` 6, `grammar-tables.md` 5, 13 other editor notes 1 to 3 each, `TODO.md` 3; agent files `planner.md` 15, `conductor.md` 6, `retro.md` 4, `plan-checker.md` 3, `worker.md` 3, `optimization-applier.md` 2, `style-editor.md` 2, `checkpoint-writer.md` 1. *Unit* keeps its name everywhere.
- **The runner's state.** `Ticket` in `run-queue-state.ts` holds `id`, `proposal`, `part`, `status` and the execution fields (`phases`, `phase`, `rest`, `trimmed`, `costs`, `spent`, `sessions`, `stop`); the lock is `tmp/state/queues/<name>.lock`, the limits file `tmp/state/queues/<name>.limits.json`, the log `tmp/logs/queue/<name>.log`. `deny-run-queue.mjs` matches the script, not its arguments, so only its message names `<queue>`.

## Implementation plan

Three phases, P1 to P3 (P1 and P2 done), run with workers ([running with workers](../../meta/procedures/conducting.md#running-with-subagents)). **At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.**

Workers never edit `AGENTS.md` or files under `.claude/`: A3 and C2 write the new text into this plan's run-state folder, `docs/plans/run-state/backlog-tracker/`, and the conductor applies it after P3's merge.

### Phases

- **P3, the runner and the CLI.** Units: C1, C2, C3. C1 builds the CLI, C2 drafts the agent files, C3 rewires the runner; the conductor does C4 itself while they run. No file is on two lists. *After the merge*, in this order, each its own commit: copy each agent draft from the run-state folder over its file in `.claude/agents/`; apply A3's `AGENTS.md` edits; `git rm scripts/backlog-migrate.ts`; `npm run test-doc-reads -- --write` for C1's and C3's tests. Then the smoke checks, on the backlog as it stands with no story: `npm run backlog -- next --explain` says no story is open and exits 0; `npm run backlog -- refine` prints its report; `npm run run-queue -- --status` prints an empty product backlog. Then the full verify, the final check. Then the end of the plan: the proposal's Status line gets *plan `backlog-tracker.md` landed <date>*, and since nothing of it is left, the proposal, this plan and its run-state folder are deleted; tell the user which of their memory files use *proposal* or *ticket* in the workflow sense.

### Units

**C1 The `backlog` command.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md) (*Test hooks*).
(1) `scripts/backlog.ts`, run as `npm run backlog -- …` (a `package.json` script), on A1's library: `next [--explain]`, `ready [--epic E]`, `show <id>`, `graph [--epic E] [--mermaid]`, `new <id> [--epic E] [--priority N] [--after A,B] [--part TEXT]` (writes the canonical story file; with no `--epic`, a lone story whose body is the part; with no `--priority`, `null`; an epic with no **Priority:** line is fine), and `refine`, as `backlog-tracker.md#commands-and-checks`. Output is a summary on stdout; nothing long. (2) `scripts/lib/backlog-refine.ts`: the report of `backlog-tracker.md#refinement` (git dates through one `git log` call per file set, ideas older than 30 days, epics and lone stories with no priority, each epic's stories' and the lone stories' `size` beside the phases the done ones spent from their state files, and the optimization ledger's open opportunities from the same function `run-queue --status` uses). (3) Tests: `scripts/backlog.test.ts` and `scripts/lib/backlog-refine.test.ts` on temp backlogs, and `scripts/backlog-data.test.ts`, which runs `validate` on the repo's own backlog and fails on any message.
*From P1:* `scripts/lib/backlog.ts` exports `loadBacklog`, `readiness`, `next`, `explainNext` (the `--explain` log), `unblocks`, `validate`, `setStoryStatus`, `readStoryState` and `writeStoryState`; `loadBacklog` never throws and puts parse failures in `problems`, which `validate` reports.
**May edit:** `scripts/backlog.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/backlog-data.test.ts`, `package.json`.

**C2 Agent drafts.**
Agent `worker`, `model: opus`, effort `high`. No procedure; the procedure pages as P1 and P2 left them (`planning.md`, `queues.md`, `backlog.md`, `conducting.md`).
Write the new text of each agent file that names the workflow (Findings, *term counts*: `planner.md`, `conductor.md`, `retro.md`, `plan-checker.md`, `worker.md`, `optimization-applier.md`, `style-editor.md`, `checkpoint-writer.md`, and `run-merger.md` if it does) to `docs/plans/run-state/backlog-tracker/agents/<name>.md`: the description and body in the terms of `backlog-tracker.md#terms` and the paths of `backlog-tracker.md#folder-layout`. The planner plans one story from its epic and part, reads `docs/backlog/epics/ready/<epic>`, writes a user decision into the epic and reports `blocked` (the runner moves it to `refining/`); a lone story it plans from the story's body, writes a decision there, and puts **Story:** in the plan header for **Epic:**. It hands back a carryover as now (`carryover: { id, part }`; the runner writes the story file). Its *Read first* names `backlog.md` beside `queues.md`. Change nothing else.
*From P1:* the `AGENTS.md` draft at `docs/plans/run-state/backlog-tracker/agents-md.md` lists the agent files that repeat the no-link rule; carry the same change into those drafts.
**May edit:** `docs/plans/run-state/backlog-tracker/agents/*.md`.

**C3 The runner.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md) (size limits, *Splitting a file*).
`backlog-tracker.md#the-queue-and-the-product-backlog` and `queues.md` as A3 left it. (1) `scripts/lib/run-queue-state.ts`: `Ticket` becomes A1's `Story` plus its state file; `Queue` and `loadQueue` / `saveQueue` / `nextTicket` / `insertCarryover` go, replaced by A1's `loadBacklog` / `next` and a `writeCarryover` that writes the story file (parent's epic, or none for a lone parent, and priority; `from` and `after` the parent) and appends its id to the standing request that lists the parent; spent lines read state files; trial results go into `queue.json`, the script rewriting only its `trial`. (2) `scripts/run-queue.ts`: no queue name on any command; `next` before each story, logging each passed-over epic or lone story with its blocks; with open stories and none ready, exit 3 and print them, with none open exit 0; each status change commits the story file and its state file alone (the `index.lock` retries as now); a blocked planner moves the epic to `EPICS_REFINING_DIR` on `main` (for a lone story, it commits the story's body with the decision); `--resume` carries on the story with a stop first; `--status` prints the product backlog by top-level item, in priority order, with the no-priority items last as not ready yet. (3) `scripts/lib/run-queue-limits.ts`, `scripts/lib/run-queue-procs.ts`: the lock, limits file and log are `runner.lock`, `runner.limits.json`, `runner.log` (A3's page). (4) `scripts/lib/run-queue-prompts.ts`: story, epic, `docs/backlog/` paths. (5) `scripts/lib/plan-paths.ts`: remove `QUEUES_DIR` and `queueFile`. (6) `scripts/run-queue.test.ts` follows, with cases for `next` across two epics and a lone story, a passed-over epic, a lone story planned from its body, the carryover story and its standing request, and the per-story commit. `run-queue.ts` is 1121 lines: if it passes 1200, move the `--status` printing to `scripts/lib/run-queue-status.ts` with `npm run move-decl` and add that file to your report.
*From P1:* `backlog.ts` imports `PLAN_ID`, `DEFAULT_PLANNER`, `DEFAULT_CHECKER` and the types `AgentSetting`, `PhaseCost`, `StepCost`, `Trial` and `TrialResult` from `run-queue-state.ts`: keep those exports or move them. `queue.json` is one flat settings object (`standingRequests`, `planner`, `checker`, `phasePrice`, `trial`); a trial's per-story outcome goes in the story's state file (`StoryState.trial`), as the epic's *Stories* says, so `Trial` drops `results`; `queue.json` keeps the trial's settings and a done trial's outcome only (`queues.md`, *Queue settings*). A lone story has a user decision open when its body has an **Open decisions** section with anything other than *none*.
*From P2:* `plan-paths.ts` keeps `QUEUES_DIR` and `queueFile` for you to remove; `run-queue.ts`, `run-queue-prompts.ts` and `run-queue.test.ts` already use `EPICS_READY_DIR`, `EPICS_REFINING_DIR` and `epicFile` (only the names changed: a commit message still says *moved to draft*); `run-queue.ts` is 1204 lines, over the 800 limit, as before P2. `brief.ts` reads **Epic:** / **Story:** through `planSource` (`{kind, file}`) and `sourceCites`.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-limits.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`.

**C4 The hook's message.** *conductor*
`scripts/hooks/deny-run-queue.mjs`, lines 95 to 110: its message gives `npm run run-queue` with no `<queue>` and points to `queues.md`'s *Starting, stopping, resuming*; `scripts/hooks/deny-run-queue.test.ts` if it quotes the message. Checked with `npm test -- scripts/hooks/deny-run-queue.test.ts`.
**May edit:** `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/deny-run-queue.test.ts`.

### Rule digest (pasted into every brief)

> Backlog tracker: epics and stories in the one queue the runner picks from.
>
> - Editor notes, agent drafts and tooling only. Never edit a page under `docs/grammar/`. No form or reading changes.
> - Terms: idea → epic (`docs/backlog/epics/refining/` while a user decision is open, `docs/backlog/epics/ready/` when none is; Status `REFINING` / `READY`) → story (a part of an epic, nested in it, or a lone story outside any epic with its spec in its body, in `docs/backlog/stories/<id>.md`) → plan (`docs/plans/ready/`, then `active/`) → phase → unit. Carryover story; refinement; Definition of Ready; Definition of Done; product backlog (the one queue: settings and standing requests in `docs/backlog/queue.json`; its top level ranks epics, by their **Priority:** line, and lone stories together, and an epic's stories rank only within it; a missing priority means not ready yet, never an error). There is no queue name and no queue folder. *Unit*, *plan*, *run*, *phase*, *tail*, *queue*, *standing request*, *retro* and the agent roles keep their names. Never *task* for a unit, never *sprint* for a run. *Proposal* and *ticket* stay only in their ordinary senses.
> - Paths come from `scripts/lib/plan-paths.ts`; never write a folder path by hand in code.
> - Never edit `AGENTS.md` or anything under `.claude/`. Write what should change there into your run-state file, as your item says.
> - Never markdown-link to a file under `docs/backlog/`, `docs/proposals/` or `docs/plans/`; name it by filename in backticks. A plan cites its epic as `` `name.md#id` ``.
> - Move or rename a tracked file with `git mv`. Keep a renamed heading's old id as a second anchor; find links into a page with `npm run page-refs -- PAGE`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - Code units: `npm test -- FILE`, never a bare `tsx --test`; `npm run verify -- --changed` before the report; never the full `verify`. No prettier: match the surrounding formatting by hand. A test file registers `beforeEach` / `afterEach` inside a `describe`. Source files: about 800 lines soft, a 1500-line ceiling that warns; report a file that passes 800.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `scripts/lib/test-doc-reads.json`, `docs/grammar/`, `docs/plans/active/backlog-tracker.md`, `package.json` (except C1), `scripts/lib/plan-paths.ts` (except A1, B1, C3), and every file another unit of the phase may edit.
>
> *Report* (about 150 words): done: one line | files: count | verify: the line | names or paths changed, per file | decisions met (each with options and a recommendation) | for the conductor (`AGENTS.md` or `.claude/` text, a file over 800 lines) | edited beyond the brief | **left:** | **read:** | inefficient:

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus `npm test -- FILE` for each test it changed or added.
- **Each phase:** after the merge and the steps above, one full `npm run verify` against the phase's baseline. P3's full `verify`, which must pass against an empty baseline, is the final check, after the smoke checks.
- **No style tail, recall check or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree; each `test-doc-reads --write` alone; the conductor's own edits (this plan's header line, C4, the agent files, `AGENTS.md`, the script's removal) each in their own commit; then the consolidated plan. Expected: P3 about 11. Messages start `backlog-tracker <ID>:` and end `[skip-cd]`.

## Open decisions
<a id="open-decisions"></a>

None. Settled in planning, of the conductor's class: the runner's lock, limits file and log are named `runner.*`; with open stories and none ready the runner exits 3, with none open 0; a story file's canonical shape is two-space JSON; `unblocks` counts stories reached through others too; no queue is migrated, since `grammar-tables` finishes first.
