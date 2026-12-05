# Backlog tracker: epics, stories, and queues the runner picks from

**Status:** READY, 2026-12-05. User decisions 2026-12-05, in [decided](#decided): build the tracker in the repo on the model of Beads (`bd`), not adopt Beads or Linear; queues hold related stories and carry a priority; the runner has no selector and always asks for the next story; a queue with open stories but none ready is passed over; a carryover story joins its parent's standing request; priority is a number, decimals allowed, lower first; the workflow takes Scrum's names where their meaning matches.

**Related:** [planning.md](../../meta/procedures/planning.md), [ideas.md](../../meta/procedures/ideas.md), [queues.md](../../meta/procedures/queues.md), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md), [optimizations.md](../../meta/procedures/optimizations.md), [AGENTS.md](../../../AGENTS.md), [agents-md.md](../../meta/agents-md.md), `.claude/agents/` (`planner.md`, `plan-checker.md`, `conductor.md`, `worker.md`, `retro.md`, `run-merger.md`, `optimization-applier.md`, `style-editor.md`), `scripts/lib/plan-paths.ts` (names every folder below), `scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/brief.ts`, `scripts/lib/brief-plan.ts`, `scripts/conduct.ts`, `scripts/optimize.ts`, `scripts/verify.ts`, `scripts/hooks/deny-run-queue.mjs`, `docs/plans/queues/grammar-tables.json`.

**Depends on:** none.

**Design authority:** *none*. Editor notes, agent files, folder layout and tooling only; no grammar page, lexicon row or parser rule changes.

## Problem

- **A queue file does three jobs.** `docs/plans/queues/<queue>.json` is the backlog (each ticket's proposal and part), the priority (array order is the only signal), and the execution state (phases, costs, `spent`, sessions, stops, trial results). The script rewrites the whole file, so the user may edit it only while the queue is stopped.
- **No dependencies.** Order stands in for *lands after*. Seven proposals carry a **Depends on:** line, but nothing reads it; a ticket whose dependency has not landed is caught only when its planner trips on it.
- **No priority across queues.** Each queue runs by name, on its own, and the user picks the next one by hand each time one ends.
- **No refinement aid.** Stale tickets, tickets stuck behind a proposal moved to `draft/`, accepted proposals nobody ticketed, and ideas that have sat for weeks are found only by reading folders.
- **Home-grown names.** *Proposal*, *ticket*, *grooming* and *ready to implement* are this repo's words for things Scrum already names. Agents arrive knowing the Scrum words and what they imply; the home-grown ones they learn from each page.

## Goals

- One product backlog: every story in every queue, ranked by queue priority, then story priority.
- Machine-read dependencies, with `--explain` saying why a story is not ready.
- The user refines any story or queue while the runner runs.
- A refinement report that finds what needs the user.
- Scrum's names wherever they mean what the workflow means, and the old names where Scrum's would mislead.

## Non-goals

- **No outside tracker.** Beads and Linear were surveyed ([research](#research)) and turned down.
- **No sprints.** A run is one story, as long as it takes; nothing is time-boxed, and no word implies it.
- **No parallel runs.** The runner still runs one story at a time; there is no `touches:` field.
- **No change to what a plan holds** beyond its names: phases, units, tails, the digest and the checks stay as [planning.md](../../meta/procedures/planning.md) sets them.

## Terms

| Now | Becomes | Why |
|-----|---------|-----|
| proposal | **epic** | A body of work with a settled design, split into stories. |
| ticket | **story** | One part of an epic, planned and run as one plan. |
| carryover ticket | **carryover story** | |
| grooming | **refinement** | The Scrum Guide's word. |
| ready to implement | **Definition of Ready** | One gate each for an epic, a story and a plan ([readiness](#definition-of-ready)). |
| (unnamed) | **Definition of Done** | Written down for the first time ([done](#definition-of-done)). |
| every queue together | **product backlog** | What `next` ranks. |
| `draft/`, `accepted/` | **`refining/`, `ready/`** | The folder names the epic's state; Status keywords `REFINING` and `READY`. |
| the plan header line **Proposal:** | **Epic:** | |

**Kept:** *idea* (no Scrum word for a loose spec before refinement), *plan* (Scrum has no artifact for one story's phases and units), *run* (never *sprint*), *phase*, *unit* (never *task*, which is Claude Code's word for a background job: task notifications, `TaskStop`), *tail*, *queue*, *standing request*, *retro* (already Scrum's), and the agent roles *planner*, *plan checker*, *conductor*, *worker*, *run merger*, *optimization applier*.

Unit IDs (`A`, `B1`), phase IDs and plan file names keep their shapes; only the words around them change.

## Folder layout

```
docs/backlog/ideas/                     ideas, IDEA (ideas/optimization/ as now)
docs/backlog/epics/refining/            epics with a user decision open, REFINING
docs/backlog/epics/ready/               epics with none open, READY
docs/backlog/rejected/                  ideas and epics turned down, REJECTED
docs/backlog/queues/<queue>/queue.json  a queue's settings
docs/backlog/queues/<queue>/<id>.md     its stories
docs/backlog/queues/<queue>/<id>.state.json  a story's execution state
docs/plans/ready/  docs/plans/active/  docs/plans/run-state/<plan>/   as now
```

`docs/proposals/` and `docs/plans/queues/` go. Nothing may link into `docs/backlog/` or `docs/plans/`; a file there is named by filename in backticks, as now ([folder and links](../../meta/procedures/conducting.md#folder-and-links)). `scripts/lib/plan-paths.ts` stays the one module that names these folders.

## Stories

A story is a file: a JSON frontmatter block, then its part as prose, then any refinement notes.

```
---
{ "status": "todo", "epic": "grammar-tables-later-batches.md", "priority": 2,
  "after": ["grammar-tables-pronouns"], "related": [], "size": 4, "defer_until": null }
---
The spans and causation families, per the batch template in grammar-tables.md.
```

- **`id`** is the file name. It is unique across every queue, since it also names the plan, the run branch `run/<id>` and the run worktree.
- **`status`**: `todo`, `planned`, `running`, `merging`, `done`. The script writes it; nothing else in the file is the script's.
- **`epic`**: the epic's file name. Only parts of ready epics get stories; ideas never do.
- **`priority`**: a number, lower first, decimals allowed (`1.5` slots between `1` and `2` with no renumbering).
- **Links.** `after` blocks, and may name a story in any queue. `related` and `supersedes` never block. `from` names the story a carryover came from. A story also inherits a block from each epic on its epic's **Depends on:** line, lifted when that epic is deleted (landed).
- **`size`**: the forecast in phases, which refinement compares with what was spent.
- **`defer_until`**: a date before which the story is not ready.
- **Execution state** (phases, the next phase and whether it is a rest, trims, costs, `spent`, sessions, a `stop`, trial results) goes in `<id>.state.json` beside the story, kept in git after the merge for refinement's size comparison. The script commits the story's status and its state file alone, one story per commit, so every other story and queue stays free to edit.

**A carryover story** is a new file in its parent's queue, with `from` and `after` naming the parent and the parent's priority. Among stories tied on priority it goes first, so it runs next, as now. The script adds its id to the queue's standing request when it writes it, since the user's word on the parent covers the rest of that part.

## Queues and the product backlog

`queue.json` holds what the queue file's `settings` hold now (standing request, planner and checker, `phasePrice`, trial) plus a `priority`, a number like a story's. Its standing request lists the story ids it covers; a story it does not list is never ready, so a story added later needs the user's word before it runs unattended. The ceiling stays in the run's limits file, never here.

**Next.** `npm run backlog -- next`:

1. Takes the highest-priority queue that is non-empty: it holds a story not `done`.
2. Returns that queue's highest-priority ready story; ties go to a carryover, then the story that unblocks most, then the oldest.
3. When that queue has open stories but none ready, passes it over for the next queue by priority and logs it with each story's block, so a block that waits on the user (an epic in `refining/`) shows in the log and in `--status`. With no ready story in any queue, the runner exits and says why.

```
$ npm run backlog -- next --explain
queue grammar-tables (p1): 3 open
  grammar-tables-spans-causation   ready   p2  unblocks 2   <- next
  grammar-tables-numbers           blocked after grammar-tables-spans-causation (todo)
  grammar-tables-feelings          blocked epic grammar-tables-feelings.md in refining/
```

**The runner** (`npm run run-queue`) takes no queue name. Before each story it asks `next`, and runs the story under its queue's settings; the loop's steps ([the loop](../../meta/procedures/queues.md#the-loop)) are otherwise unchanged. `--resume` carries on the stopped story before it asks `next` again. `--status` prints the product backlog by queue with each story's status and block, any stop, the limits in force, the ledger's open opportunities, and whether the runner is running. A window stop still stops the runner; it never reaches for a smaller story. A planner that meets a user decision moves the epic to `refining/` on `main`, as it moves a proposal to `draft/` now.

## Definition of Ready
<a id="definition-of-ready"></a>

The section [ready to implement](../../meta/procedures/planning.md#ready-to-implement) becomes *Definition of Ready*, with one list for each:

- **An epic** is ready, in `epics/ready/`, when no user decision is open and **Design authority:** is set (as now for a proposal).
- **A story** is ready when its status is `todo`, every `after` story is `done`, every epic its epic depends on has landed, its epic is in `epics/ready/`, `defer_until` has passed, and its queue's standing request lists it.
- **A plan** is ready as now, with **Epic:** for **Proposal:**.

## Definition of Done
<a id="definition-of-done"></a>

A new section beside it:

- **A story** is done when its plan's run has merged into `main` with `--no-ff` after a passing verify, the plan and its run state are deleted, and the retro has run (a retro or optimize failure is logged, as now, and does not hold the story back).
- **An epic** is done when every part is planned and its last story is done; it is then deleted, as a proposal is now, and a done story keeps naming it.

## Commands and checks

`scripts/backlog.ts`, run as `npm run backlog -- …`: `next [--explain]`, `ready [--queue Q]`, `show <id>`, `graph [--queue Q]` (a tree, or a Mermaid block), `new` (writes a story file from flags), `refine`.

`npm test` checks every story and queue: the frontmatter parses, ids are unique and match file names, every link names a story, there is no cycle, every story not `done` names an epic that exists, every queue folder has a `queue.json` with a `priority`, and every standing request names only stories in its queue.

## Refinement

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (git dates), or whose epic is in `refining/` or `rejected/`;
- ready epics with no story, and ideas older than 30 days with no epic;
- stories blocked on what will never land (a rejected epic, a cycle), and queues whose open stories are all blocked;
- each queue's stories with `size` beside what its done stories spent;
- the optimization ledger's open opportunities.

A **refinement** sitting with the user walks the report and records each decision in a story, a `queue.json` or an epic. It replaces *writing the queue file is one sitting with the user*. A new procedure page, `docs/meta/procedures/backlog.md`, owns stories, queues, priorities, `next`, the Definition of Done's story half, and refinement; `queues.md` keeps the runner, and `AGENTS.md` gains a row for the new page.

## Migration

- `git mv` every file under `docs/proposals/` and `docs/plans/queues/` to its new folder, then fix every link and path literal in the same change, as [moving files](../../../AGENTS.md) requires.
- A one-off script splits `grammar-tables.json` into `docs/backlog/queues/grammar-tables/`: one story per ticket (done ones included, for size history), each ticket's state into its `.state.json`, and `queue.json` from `settings` with `priority: 1`. The runner must be stopped (`--status`) while it runs.
- Open plans' **Proposal:** lines are rewritten to **Epic:** in the same change, so the tools read one shape, as the earlier terminology change did with old outcome strings.
- The agent files, prompts and briefs speak the new terms; the planner's carryover becomes a story file, not a queue entry.

## Open decisions
<a id="open-decisions"></a>

None.

### Decided
<a id="decided"></a>

User, 2026-12-05.

1. **In-repo tracker**, on Beads' model (typed links, the ready rule, `--explain`, `defer_until`, priorities). Not chosen: Beads (Dolt storage outside git, undocumented worktree behavior, schema churn), Linear (ticket state outside git, network-dependent runner, 250-issue free cap).
2. **Queues hold related stories and carry a priority.** Not chosen: labels with a per-run selector.
3. **The runner has no selector**: it always asks `next`, which takes the highest-priority non-empty queue and its highest-priority ready story.
4. **A non-empty queue with no ready story is passed over** for the next queue. Not chosen: stopping when a block waits on the user.
5. **Priority is a number, decimals allowed, lower first.** Not chosen: integers only.
6. **Only parts of ready epics get stories**; refinement reports on ideas. Not chosen: stories for ideas and refining epics.
7. **JSON frontmatter**, no new dependency. Not chosen: YAML; a JSON file per story with no prose body.
8. **A window stop still stops.** Not chosen: picking a smaller ready story.
9. **The standing request lists the story ids it covers**, and a carryover joins it on its own. Not chosen: covering every story a queue holds, including later ones.
10. **Execution state is kept in git** beside the story. Not chosen: `tmp/state/`.
11. **No `touches:` field.**
12. **Scrum names** per [terms](#terms). Not chosen: *task* for a plan's unit, which clashes with Claude Code's background tasks; *sprint* for a run; *initiative* or *theme* for a queue; Scrum role names for the agent roles.

## Research
<a id="research"></a>

Surveyed 2026-12-05.

- **Beads (`bd`, v1.0, April 2026).** `bd ready` lists open issues with no open blocking dependency (`--explain`, `--label`, `--parent`); typed links (`blocks`, `parent-child`, `waits-for` block; `related`, `discovered-from`, `supersedes` do not); epics with dotted child ids; `--json` and `bd batch`. Against it: storage is Dolt, synced to `refs/dolt/data`, not text in git, so ticket changes are not reviewable commits; its docs say issue state is decoupled from code state; worktree behavior is undocumented and embedded mode has one writer; frequent schema migrations; little grooming beyond `bd compact` and `bd doctor`.
- **Linear.** The best grooming UI (triage inbox, cycles, projects, estimates); official MCP server at `mcp.linear.app/mcp`; GraphQL API and `@linear/sdk` on the free plan. Against it: the free plan caps at 250 issues; no documented API filter for unblocked issues, so the client computes readiness anyway; no confirmed custom fields; ticket state outside git, so an unattended queue depends on the network and a reverted merge does not revert a ticket.
