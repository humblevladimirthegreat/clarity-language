# Backlog tracker: epics and stories in the one queue the runner picks from

**Status:** READY, 2026-12-05. User decisions 2026-12-05, in [decided](#decided): build the tracker in the repo on the model of Beads (`bd`), not adopt Beads or Linear; there is one queue, whose top level holds epics, which nest their stories, and lone stories outside any epic, each with a priority (revised the same day from several queues, each with a priority); a missing priority means not ready yet, never an error; an epic's priority is a header line in the epic; standing requests are a list; the runner has no selector and always asks for the next story; an item with open stories but none ready is passed over; a carryover story joins its parent's standing request; priority is a number, decimals allowed, lower first; the workflow takes Scrum's names where their meaning matches.

**Related:** [planning.md](../../../meta/procedures/planning.md), [ideas.md](../../../meta/procedures/ideas.md), [queues.md](../../../meta/procedures/queues.md), [conducting.md](../../../meta/procedures/conducting.md), [runs.md](../../../meta/procedures/runs.md), [optimizations.md](../../../meta/procedures/optimizations.md), [AGENTS.md](../../../../AGENTS.md), [agents-md.md](../../../meta/agents-md.md), `.claude/agents/` (`planner.md`, `plan-checker.md`, `conductor.md`, `worker.md`, `retro.md`, `run-merger.md`, `optimization-applier.md`, `style-editor.md`), `scripts/lib/plan-paths.ts` (names every folder below), `scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/brief.ts`, `scripts/lib/brief-plan.ts`, `scripts/conduct.ts`, `scripts/optimize.ts`, `scripts/verify.ts`, `scripts/hooks/deny-run-queue.mjs`, `docs/plans/queues/grammar-tables.json`.

**Depends on:** none.

**Design authority:** *none*. Editor notes, agent files, folder layout and tooling only; no grammar page, lexicon row or parser rule changes.

## Problem

- **A queue file does three jobs.** `docs/plans/queues/<queue>.json` is the backlog (each ticket's proposal and part), the priority (array order is the only signal), and the execution state (phases, costs, `spent`, sessions, stops, trial results). The script rewrites the whole file, so the user may edit it only while the queue is stopped.
- **No dependencies.** Order stands in for *lands after*. Seven proposals carry a **Depends on:** line, but nothing reads it; a ticket whose dependency has not landed is caught only when its planner trips on it.
- **No priority across queues.** Each queue runs by name, on its own, and the user picks the next one by hand each time one ends.
- **No refinement aid.** Stale tickets, tickets stuck behind a proposal moved to `draft/`, accepted proposals nobody ticketed, and ideas that have sat for weeks are found only by reading folders.
- **Home-grown names.** *Proposal*, *ticket*, *grooming* and *ready to implement* are this repo's words for things Scrum already names. Agents arrive knowing the Scrum words and what they imply; the home-grown ones they learn from each page.

## Goals

- One product backlog: one queue of epics and lone stories, ranked by priority, an epic's stories ranked within it.
- Machine-read dependencies, with `--explain` saying why a story is not ready.
- The user refines any story, epic priority or standing request while the runner runs.
- A refinement report that finds what needs the user.
- Scrum's names wherever they mean what the workflow means, and the old names where Scrum's would mislead.

## Non-goals

- **No outside tracker.** Beads and Linear were surveyed ([research](#research)) and turned down.
- **No sprints.** A run is one story, as long as it takes; nothing is time-boxed, and no word implies it.
- **No parallel runs.** The runner still runs one story at a time; there is no `touches:` field.
- **No change to what a plan holds** beyond its names: phases, units, tails, the digest and the checks stay as [planning.md](../../../meta/procedures/planning.md) sets them.

## Terms

| Now | Becomes | Why |
|-----|---------|-----|
| proposal | **epic** | A body of work with a settled design, split into stories. |
| ticket | **story** | One part of an epic, or a lone story outside any epic, planned and run as one plan. |
| carryover ticket | **carryover story** | |
| grooming | **refinement** | The Scrum Guide's word. |
| ready to implement | **Definition of Ready** | One gate each for an epic, a story and a plan ([readiness](#definition-of-ready)). |
| (unnamed) | **Definition of Done** | Written down for the first time ([done](#definition-of-done)). |
| the queues, one per batch of work | **product backlog** | The one queue: epics, each nesting its stories, and lone stories. What `next` ranks. |
| `draft/`, `accepted/` | **`refining/`, `ready/`** | The folder names the epic's state; Status keywords `REFINING` and `READY`. |
| the plan header line **Proposal:** | **Epic:**, or **Story:** for a lone story | The line names the file the plan's cites resolve in. |

**Kept:** *idea* (no Scrum word for a loose spec before refinement), *plan* (Scrum has no artifact for one story's phases and units), *run* (never *sprint*), *phase*, *unit* (never *task*, which is Claude Code's word for a background job: task notifications, `TaskStop`), *tail*, *queue* (the one queue, which is the product backlog), *standing request*, *retro* (already Scrum's), and the agent roles *planner*, *plan checker*, *conductor*, *worker*, *run merger*, *optimization applier*.

Unit IDs (`A`, `B1`), phase IDs and plan file names keep their shapes; only the words around them change.

## Folder layout

```
docs/backlog/ideas/                     ideas, IDEA (ideas/optimization/ as now)
docs/backlog/epics/refining/            epics with a user decision open, REFINING
docs/backlog/epics/ready/               epics with none open, READY
docs/backlog/rejected/                  ideas and epics turned down, REJECTED
docs/backlog/queue.json                 the queue's settings and standing requests
docs/backlog/stories/<id>.md            stories
docs/backlog/stories/<id>.state.json    a story's execution state
docs/plans/ready/  docs/plans/active/  docs/plans/run-state/<plan>/   as now
```

`docs/proposals/` and `docs/plans/queues/` go. Nothing may link into `docs/backlog/` or `docs/plans/`; a file there is named by filename in backticks, as now ([folder and links](../../../meta/procedures/conducting.md#folder-and-links)). `scripts/lib/plan-paths.ts` stays the one module that names these folders.

## Stories

A story is a file: a JSON frontmatter block, then its part as prose, then any refinement notes.

```
---
{ "status": "todo", "epic": "grammar-tables-later-batches.md", "priority": 2,
  "after": ["grammar-tables-pronouns"], "related": [], "size": 4, "defer_until": null }
---
The spans and causation families, per the batch template in grammar-tables.md.
```

- **`id`** is the file name. It is unique, since it also names the plan, the run branch `run/<id>` and the run worktree.
- **`status`**: `todo`, `planned`, `running`, `merging`, `done`. The script writes it; nothing else in the file is the script's.
- **`epic`**: the epic's file name, which nests the story in that epic, or `null` for a **lone story**, which sits at the queue's top level beside the epics. A story in an epic is a part of a ready epic. A lone story's body holds its whole spec, in words a planner with no other context can plan from, with a **Design authority:** line as an epic has; its plan cites it by its file name. Ideas never get stories.
- **`priority`**: a number, lower first, decimals allowed (`1.5` slots between `1` and `2` with no renumbering), or `null`. A story in an epic ranks by it among that epic's stories only; a lone story ranks by it among the epics and the other lone stories ([the top level](#the-queue-and-the-product-backlog)). A story with no priority is not ready yet.
- **Links.** `after` blocks, and may name a story of any epic. `related` and `supersedes` never block. `from` names the story a carryover came from. A story also inherits a block from each epic on its epic's **Depends on:** line, lifted when that epic is deleted (landed).
- **`size`**: the forecast in phases, which refinement compares with what was spent.
- **`defer_until`**: a date before which the story is not ready.
- **Execution state** (phases, the next phase and whether it is a rest, trims, costs, `spent`, sessions, a `stop`, trial results) goes in `<id>.state.json` beside the story, kept in git after the merge for refinement's size comparison. The script commits the story's status and its state file alone, one story per commit, so every other story, every epic and `queue.json` stay free to edit.

**A carryover story** is a new story file with the parent's epic (or none, for a lone parent) and priority, and `from` and `after` naming the parent. Among stories tied on priority it goes first, so it runs next, as now. The script adds its id to the parent's standing request when it writes it, since the user's word on the parent covers the rest of that part.

## The queue and the product backlog

There is one queue, the product backlog. `docs/backlog/queue.json` holds what a queue file's `settings` hold now (planner and checker, `phasePrice`, trial) and a list of standing requests. Each standing request (`date`, `text`, `stories`) is the user's word on the story ids it lists; a story no standing request lists is never ready, so a story added later needs the user's word before it runs unattended. The ceiling stays in the run's limits file, never here.

**The top level.** The queue's top level holds epics and lone stories, each with a priority: an epic's on a **Priority:** line in its header, a lone story's in its frontmatter. An epic nests its stories: while an epic is next, every story in it ranks above every item outside it, whatever their own priorities. A story's priority in an epic ranks it only among that epic's stories.

**No priority, not ready.** An epic with no **Priority:** line, or a story with `priority: null`, is not ready to run yet. It is never an error: stories can be written for such an epic, `npm test` passes, and refinement lists it; `next` passes it by until it has one.

**Next.** `npm run backlog -- next`:

1. Takes the highest-priority open item at the top level: a lone story not `done`, or an epic that holds one. Items tied on priority go oldest first (the file's first commit), then by name.
2. For an epic, returns its highest-priority ready story; ties go to a carryover, then the story that unblocks most, then the oldest. A lone story is returned when it is ready.
3. When that item has open stories but none ready, passes it over for the next item by priority and logs it with each story's block, so a block that waits on the user (the epic in `refining/`) shows in the log and in `--status`. With no ready story anywhere, the runner exits and says why.

```
$ npm run backlog -- next --explain
epic grammar-tables-feelings.md (p1): 1 open, passed over
  grammar-tables-feelings          blocked epic in refining/
story brief-cite-messages (p1.5): passed over
  brief-cite-messages              blocked after grammar-tables-numbers (todo)
epic grammar-tables-later-batches.md (p2): 3 open
  grammar-tables-spans-causation   ready   p2  unblocks 3   <- next
  grammar-tables-numbers           blocked after grammar-tables-spans-causation (todo)
  grammar-tables-pronouns          blocked after grammar-tables-spans-causation (todo)
epic glossary-cleanup.md (no priority): 2 open, not ready yet
```

**The runner** (`npm run run-queue`) takes no queue name. Before each story it asks `next`, and runs the story under the queue's settings; the loop's steps ([the loop](../../../meta/procedures/queues.md#the-loop)) are otherwise unchanged. `--resume` carries on the stopped story before it asks `next` again. `--status` prints the product backlog by top-level item, in priority order, with each story's status and block, any stop, the limits in force, the ledger's open opportunities, and whether the runner is running. A window stop still stops the runner; it never reaches for a smaller story. A planner that meets a user decision moves the epic to `refining/` on `main`, as it moves a proposal to `draft/` now; for a lone story it writes the decision into the story's body, which keeps the story from being ready until the user settles it.

## Definition of Ready
<a id="definition-of-ready"></a>

The section [ready to implement](../../../meta/procedures/planning.md#ready-to-implement) becomes *Definition of Ready*, with one list for each:

- **An epic** is ready, in `epics/ready/`, when no user decision is open and **Design authority:** is set (as now for a proposal).
- **A story** is ready when its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, and a standing request lists it; for a story in an epic, also when its epic is in `epics/ready/` with a **Priority:** line and every epic its epic depends on has landed; for a lone story, also when its body has a **Design authority:** line and no user decision open.
- **A plan** is ready as now, with **Epic:** (or **Story:**) for **Proposal:**.

## Definition of Done
<a id="definition-of-done"></a>

A new section beside it:

- **A story** is done when its plan's run has merged into `main` with `--no-ff` after a passing verify, the plan and its run state are deleted, and the retro has run (a retro or optimize failure is logged, as now, and does not hold the story back).
- **An epic** is done when every part is planned and its last story is done; it is then deleted, as a proposal is now, and a done story keeps naming it.

## Commands and checks

`scripts/backlog.ts`, run as `npm run backlog -- …`: `next [--explain]`, `ready [--epic E]`, `show <id>`, `graph [--epic E]` (a tree of the top level, or a Mermaid block), `new` (writes a story file from flags), `refine`.

`npm test` checks every story and the queue: the frontmatter parses, ids are unique and match file names, every link names a story, there is no cycle, every story not `done` names an epic that exists or none, `queue.json` parses, and every standing request names only stories that exist. A missing priority is not a check: it only keeps a story from being ready.

## Refinement

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (git dates), or whose epic is in `refining/` or `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- ready epics with no story, and ideas older than 30 days with no epic;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- each epic's stories, and the lone stories, with `size` beside what the done ones spent;
- the optimization ledger's open opportunities.

A **refinement** sitting with the user walks the report and records each decision in a story, `queue.json` or an epic. It replaces *writing the queue file is one sitting with the user*. A new procedure page, `docs/meta/procedures/backlog.md`, owns stories, the queue and its standing requests, epic and story priorities, `next`, the Definition of Done's story half, and refinement; `queues.md` keeps the runner, and `AGENTS.md` gains a row for the new page.

## Migration

- `git mv` every file under `docs/proposals/` to its new folder, then fix every link and path literal in the same change, as [moving files](../../../../AGENTS.md) requires.
- No queue file is migrated: `grammar-tables.json` finishes before the move, so its file is deleted and the backlog starts with no story and no `queue.json` until the first refinement writes one.
- Open plans' **Proposal:** lines are rewritten to **Epic:** in the same change, so the tools read one shape, as the earlier terminology change did with old outcome strings.
- The agent files, prompts and briefs speak the new terms; the planner's carryover becomes a story file, not a queue entry.

## Open decisions
<a id="open-decisions"></a>

None.

### Decided
<a id="decided"></a>

User, 2026-12-05.

1. **In-repo tracker**, on Beads' model (typed links, the ready rule, `--explain`, `defer_until`, priorities). Not chosen: Beads (Dolt storage outside git, undocumented worktree behavior, schema churn), Linear (ticket state outside git, network-dependent runner, 250-issue free cap).
2. **One queue, whose top level holds epics and lone stories, each with a priority; epics nest their stories.** While an epic is next, every story in it ranks above any item outside it. Not chosen: several queues, each holding related stories with a priority of its own (the first design, replaced 2026-12-05); labels with a per-run selector; every story in an epic.
3. **The runner has no selector**: it always asks `next`, which takes the highest-priority open item at the top level and, for an epic, its highest-priority ready story.
4. **An item with open stories but none ready is passed over** for the next item. Not chosen: stopping when a block waits on the user.
5. **Priority is a number, decimals allowed, lower first.** Not chosen: integers only.
6. **A story is a part of a ready epic, or a lone story** with its whole spec in its body; refinement reports on ideas. Not chosen: stories for ideas and refining epics; stories only as parts of epics.
7. **JSON frontmatter**, no new dependency. Not chosen: YAML; a JSON file per story with no prose body.
8. **A window stop still stops.** Not chosen: picking a smaller ready story.
9. **Each standing request lists the story ids it covers**, and a carryover joins its parent's on its own. Not chosen: covering every story the queue holds, including later ones.
10. **Execution state is kept in git** beside the story. Not chosen: `tmp/state/`.
11. **No `touches:` field.**
12. **Scrum names** per [terms](#terms). Not chosen: *task* for a plan's unit, which clashes with Claude Code's background tasks; *sprint* for a run; *initiative* or *theme* for a queue; Scrum role names for the agent roles.
13. **An epic's priority is a header line in the epic** (**Priority:**), beside **Depends on:**, and `queue.json` holds the settings and the list of standing requests. Not chosen: an ordered epic list in `queue.json`, which would put the ranking in the one file the script also writes; one standing request for the whole queue.
14. **A missing priority means not ready yet**, for an epic or a story; never a failed check, and `new` still writes stories for such an epic. Not chosen: failing `npm test`; refusing `new`.

## Research
<a id="research"></a>

Surveyed 2026-12-05.

- **Beads (`bd`, v1.0, April 2026).** `bd ready` lists open issues with no open blocking dependency (`--explain`, `--label`, `--parent`); typed links (`blocks`, `parent-child`, `waits-for` block; `related`, `discovered-from`, `supersedes` do not); epics with dotted child ids; `--json` and `bd batch`. Against it: storage is Dolt, synced to `refs/dolt/data`, not text in git, so ticket changes are not reviewable commits; its docs say issue state is decoupled from code state; worktree behavior is undocumented and embedded mode has one writer; frequent schema migrations; little grooming beyond `bd compact` and `bd doctor`.
- **Linear.** The best grooming UI (triage inbox, cycles, projects, estimates); official MCP server at `mcp.linear.app/mcp`; GraphQL API and `@linear/sdk` on the free plan. Against it: the free plan caps at 250 issues; no documented API filter for unblocked issues, so the client computes readiness anyway; no confirmed custom fields; ticket state outside git, so an unattended queue depends on the network and a reverted merge does not revert a ticket.
